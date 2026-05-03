import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getVideoTaskStatus, type VideoModel } from '@/lib/fal'
import { grant } from '@/lib/credits'

// Vercel Cron y otros schedulers llaman este endpoint con:
// Authorization: Bearer <CRON_SECRET>
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const admin = createAdminClient()

  // Buscar videos en proceso con request_id válido
  // Timeout de seguridad: si llevan más de 30 min procesando → marcar failed
  const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString()

  const { data: videos, error } = await admin
    .from('videos')
    .select('id, user_id, model, fal_request_id, credits_used, updated_at')
    .eq('status', 'processing')
    .not('fal_request_id', 'is', null)
    .limit(50)

  if (error) {
    console.error('[cron] DB error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!videos?.length) {
    return NextResponse.json({ processed: 0, completed: 0, failed: 0 })
  }

  let completed = 0
  let failed = 0

  await Promise.allSettled(
    videos.map(async (video) => {
      // Timeout: si el video lleva más de 30 min → considerarlo fallido
      const isStuck = new Date(video.updated_at) < new Date(thirtyMinsAgo)

      if (isStuck) {
        await handleFailedVideo(admin, video)
        failed++
        return
      }

      try {
        const taskStatus = await getVideoTaskStatus(
          video.fal_request_id,
          video.model as VideoModel
        )

        if (taskStatus.status === 'COMPLETED' && taskStatus.video_url) {
          await handleCompletedVideo(admin, video, taskStatus.video_url)
          completed++
        } else if (taskStatus.status === 'FAILED') {
          await handleFailedVideo(admin, video)
          failed++
        }
        // IN_QUEUE / IN_PROGRESS: no hacer nada, el próximo cron revisará
      } catch (err) {
        console.error(`[cron] Error procesando video ${video.id}:`, err)
      }
    })
  )

  return NextResponse.json({
    processed: videos.length,
    completed,
    failed,
    skipped: videos.length - completed - failed,
  })
}

// ── Helpers ───────────────────────────────────────────────────

async function handleCompletedVideo(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  admin: any,
  video: { id: string; user_id: string },
  falVideoUrl: string
) {
  // Descargar video de fal.ai y subir a Supabase Storage
  const response = await fetch(falVideoUrl)
  if (!response.ok) throw new Error(`fal.ai fetch failed: ${response.status}`)

  const buffer = await response.arrayBuffer()
  const storagePath = `${video.user_id}/${video.id}.mp4`

  const { error: uploadError } = await admin.storage
    .from('videos')
    .upload(storagePath, buffer, { contentType: 'video/mp4', upsert: true })

  if (uploadError) throw uploadError

  const { data: urlData } = admin.storage
    .from('videos')
    .getPublicUrl(storagePath)

  await admin
    .from('videos')
    .update({ status: 'completed', video_url: urlData.publicUrl })
    .eq('id', video.id)
}

async function handleFailedVideo(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  admin: any,
  video: { id: string; user_id: string; credits_used: number }
) {
  await Promise.all([
    // Marcar video como fallido
    admin.from('videos').update({ status: 'failed' }).eq('id', video.id),
    // Reembolsar créditos usando función admin
    grant(video.user_id, video.credits_used ?? 0, 'Reembolso automático — video fallido'),
  ])
}
