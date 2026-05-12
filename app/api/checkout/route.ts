import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createCheckoutSession, variantIdForPlan } from '@/lib/lemonsqueezy'

const bodySchema = z.object({
  plan: z.enum(['pro', 'max', 'pack']),
})

export async function POST(request: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Plan inválido' }, { status: 400 })
  }

  try {
    const variantId = variantIdForPlan(parsed.data.plan)
    const url = await createCheckoutSession({
      variantId,
      userId: user.id,
      userEmail: user.email!,
    })
    return NextResponse.json({ url })
  } catch (err) {
    console.error('[checkout]', err)
    return NextResponse.json({ error: 'Error al crear checkout' }, { status: 502 })
  }
}
