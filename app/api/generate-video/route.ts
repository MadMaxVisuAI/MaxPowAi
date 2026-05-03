import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { spend, refund } from '@/lib/credits'
import { createVideoTask, VIDEO_MODELS } from '@/lib/fal'

// ── Créditos por modelo y duración ────────────────────────────
const CREDIT_TABLE = {
  standard: { 5: 10, 10: 20 },
  pro:      { 5: 30, 10: 60 },
} as const

function creditsFor(model: string, duration_sec: 5 | 10): number {
  const tier = model.includes('/pro/') ? 'pro' : 'standard'
  return CREDIT_TABLE[tier][duration_sec]
}

// ── Validación de entrada ──────────────────────────────────────
const bodySchema = z.object({
  prompt:       z.string().min(3, 'El prompt necesita al menos 3 caracteres').max(500),
  model:        z.enum([VIDEO_MODELS.KLING_STANDARD, VIDEO_MODELS.KLING_PRO]),
  duration_sec: z.union([z.literal(5), z.literal(10)]),
  aspect_ratio: z.enum(['16:9', '9:16', '1:1']),
})

// ── POST /api/generate-video ───────────────────────────────────
export async function POST(request: NextRequest) {
  // 1. Autenticación
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  // 2. Validar body
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Datos inválidos', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    )
  }

  const { prompt, model, duration_sec, aspect_ratio } = parsed.data
  const credits = creditsFor(model, duration_sec)

  // 3. Descontar créditos (atómico — falla si no alcanza)
  const spendResult = await spend(
    user.id,
    credits,
    `Video ${model.includes('/pro/') ? 'Pro' : 'Standard'} ${duration_sec}s`
  )

  if (!spendResult.success) {
    return NextResponse.json(
      {
        error: spendResult.error ?? 'Créditos insuficientes',
        balance: spendResult.balance,
        required: credits,
      },
      { status: 402 }
    )
  }

  // 4. Crear fila en DB (status=processing) para tener el video_id
  const { data: video, error: insertError } = await supabase
    .from('videos')
    .insert({
      user_id:      user.id,
      prompt,
      model,
      aspect_ratio,
      duration:     duration_sec,
      credits_used: credits,
      status:       'processing',
    })
    .select('id')
    .single()

  if (insertError || !video) {
    // No pudimos guardar en DB → devolver créditos
    await refund(user.id, credits, 'Error interno al crear registro', undefined)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }

  // 5. Llamar a fal.ai
  try {
    const { request_id } = await createVideoTask({ prompt, model, duration_sec, aspect_ratio })

    await supabase
      .from('videos')
      .update({ fal_request_id: request_id })
      .eq('id', video.id)

    return NextResponse.json({ video_id: video.id }, { status: 202 })
  } catch (err) {
    // fal.ai falló → reembolsar y marcar como fallido
    console.error('[generate-video] fal.ai error:', err)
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
