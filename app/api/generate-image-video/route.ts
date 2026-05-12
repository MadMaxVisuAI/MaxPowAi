import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { spend, refund } from '@/lib/credits'
import { VIDEO_MODELS, createImageVideoTask, type AspectRatio, type VideoDuration } from '@/lib/fal'

const CREDIT_TABLE: Record<VideoDuration, number> = { 5: 15, 10: 30 }

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 10 * 1024 * 1024

const VALID_DURATIONS = new Set([5, 10])
const VALID_ASPECTS   = new Set(['16:9', '9:16', '1:1'])

export async function POST(request: NextRequest) {
  // 1. Auth
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  // 2. Parse FormData
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 })
  }

  const file        = formData.get('image')
  const durationRaw = Number(formData.get('duration_sec'))
  const aspectRaw   = String(formData.get('aspect_ratio'))

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Imagen requerida' }, { status: 400 })
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Formato inválido. Solo JPG, PNG o WebP.' }, { status: 400 })
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'La imagen supera los 10MB.' }, { status: 400 })
  }
  if (!VALID_DURATIONS.has(durationRaw)) {
    return NextResponse.json({ error: 'Duración inválida' }, { status: 400 })
  }
  if (!VALID_ASPECTS.has(aspectRaw)) {
    return NextResponse.json({ error: 'Aspecto inválido' }, { status: 400 })
  }

  const duration_sec = durationRaw as VideoDuration
  const aspect_ratio = aspectRaw as AspectRatio
  const credits      = CREDIT_TABLE[duration_sec]

  // 3. Upload image to Supabase Storage (bucket: 'images')
  const admin = createAdminClient()
  const ext   = file.type === 'image/png' ? 'png' : 'jpg'
  const path  = `${user.id}/${Date.now()}.${ext}`

  const { error: uploadError } = await admin.storage
    .from('images')
    .upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false })

  if (uploadError) {
    console.error('[generate-image-video] storage error:', uploadError)
    return NextResponse.json({ error: 'Error al subir la imagen.' }, { status: 500 })
  }

  // Use a 2-hour signed URL so fal.ai can access it without a public bucket
  const { data: signed, error: signError } = await admin.storage
    .from('images')
    .createSignedUrl(path, 7200)

  if (signError || !signed?.signedUrl) {
    await admin.storage.from('images').remove([path])
    return NextResponse.json({ error: 'Error al procesar la imagen.' }, { status: 500 })
  }

  const image_url = signed.signedUrl

  // 4. Spend credits
  const spendResult = await spend(user.id, credits, `Imagen a Video ${duration_sec}s`)
  if (!spendResult.success) {
    await admin.storage.from('images').remove([path])
    return NextResponse.json(
      { error: spendResult.error ?? 'Créditos insuficientes', balance: spendResult.balance, required: credits },
      { status: 402 }
    )
  }

  // 5. Create DB row
  const { data: video, error: insertError } = await supabase
    .from('videos')
    .insert({
      user_id:      user.id,
      prompt:       `[Foto a Video] ${file.name}`,
      model:        VIDEO_MODELS.KLING_IMAGE_TO_VIDEO,
      aspect_ratio,
      duration:     duration_sec,
      credits_used: credits,
      status:       'processing',
    })
    .select('id')
    .single()

  if (insertError || !video) {
    await Promise.all([
      refund(user.id, credits, 'Error interno al crear registro', undefined),
      admin.storage.from('images').remove([path]),
    ])
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }

  // 6. Submit to fal.ai
  try {
    const { request_id } = await createImageVideoTask({ image_url, duration_sec, aspect_ratio })

    await supabase
      .from('videos')
      .update({ fal_request_id: request_id })
      .eq('id', video.id)

    return NextResponse.json({ video_id: video.id }, { status: 202 })
  } catch (err) {
    console.error('[generate-image-video] fal.ai error:', err)
    await Promise.all([
      refund(user.id, credits, 'Reembolso automático — fal.ai no disponible', video.id),
      supabase.from('videos').update({ status: 'failed' }).eq('id', video.id),
    ])
    return NextResponse.json(
      { error: 'Error al contactar fal.ai. Tus créditos fueron reembolsados.' },
      { status: 502 }
    )
  }
}
