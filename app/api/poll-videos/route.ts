import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getVideoTaskStatus, type VideoModel } from '@/lib/fal'
import { grant } from '@/lib/credits'

// Dev-only endpoint for manual polling of fal.ai video status.
// Accepts the same CRON_SECRET as the cron job, or a ?secret= query param
// for easy curl calls: GET /api/poll-videos?secret=<CRON_SECRET>
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const querySecret = searchParams.get('secret')
  const headerSecret = request.headers.get('authorization')?.replace('Bearer ', '')
  const provided = querySecret ?? headerSecret

  if (!process.env.CRON_SECRET || provided !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const admin = createAdminClient()

  const { data: videos, error } = await admin
    .from('videos')
    .select('id, user_id, model, fal_request_id, credits_used, status, created_at')
    .eq('status', 'processing')
    .not('fal_request_id', 'is', null)
    .order('created_at', { ascending: true })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!videos?.length) {
    return NextResponse.json({ message: 'No videos in processing', results: [] })
  }

  const results: Array<{ id: string; outcome: string; detail?: string }> = []

  await Promise.allSettled(
    videos.map(async (video) => {
      try {
        const taskStatus = await getVideoTaskStatus(
          video.fal_request_id,
          video.model as VideoModel
        )

        if (taskStatus.status === 'COMPLETED' && taskStatus.video_url) {
          await handleCompleted(admin, video, taskStatus.video_url)
          results.push({ id: video.id, outcome: 'completed' })
        } else if (taskStatus.status === 'FAILED') {
          await handleFailed(admin, video)
          results.push({ id: video.id, outcome: 'failed' })
        } else {
          results.push({ id: video.id, outcome: 'still_pending', detail: taskStatus.status })
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        results.push({ id: video.id, outcome: 'error', detail: message })
      }
    })
  )

  const summary = {
    total: videos.length,
    completed: results.filter(r => r.outcome === 'completed').length,
    failed: results.filter(r => r.outcome === 'failed').length,
    pending: results.filter(r => r.outcome === 'still_pending').length,
    errors: results.filter(r => r.outcome === 'error').length,
    results,
  }

  return NextResponse.json(summary)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleCompleted(admin: any, video: { id: string; user_id: string }, falVideoUrl: string) {
  const response = await fetch(falVideoUrl)
  if (!response.ok) throw new Error(`fal.ai fetch failed: ${response.status}`)

  const buffer = await response.arrayBuffer()
  const storagePath = `${video.user_id}/${video.id}.mp4`

  const { error: uploadError } = await admin.storage
    .from('videos')
    .upload(storagePath, buffer, { contentType: 'video/mp4', upsert: true })

  if (uploadError) throw uploadError

  const { data: urlData } = admin.storage.from('videos').getPublicUrl(storagePath)

  await admin
    .from('videos')
    .update({ status: 'completed', video_url: urlData.publicUrl })
    .eq('id', video.id)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleFailed(admin: any, video: { id: string; user_id: string; credits_used: number }) {
  await Promise.all([
    admin.from('videos').update({ status: 'failed' }).eq('id', video.id),
    grant(video.user_id, video.credits_used ?? 0, 'Reembolso automático — video fallido'),
  ])
}
