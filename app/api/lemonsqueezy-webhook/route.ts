import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyWebhookSignature, planForVariantId, creditsForVariantId } from '@/lib/lemonsqueezy'
import { grant } from '@/lib/credits'

// Lemon Squeezy sends raw body + X-Signature (HMAC-SHA256 hex)
export async function POST(request: NextRequest) {
  const signature = request.headers.get('x-signature') ?? ''
  const rawBody = await request.text()

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let event: Record<string, unknown>
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const meta = event.meta as Record<string, unknown> | undefined
  const eventName = meta?.event_name as string | undefined
  const customData = meta?.custom_data as Record<string, string> | undefined
  const userId = customData?.user_id

  if (!userId) {
    // Some test webhooks have no custom_data — ignore silently
    return NextResponse.json({ ok: true })
  }

  const admin = createAdminClient()
  const attrs = (event.data as Record<string, unknown>)?.attributes as Record<string, unknown> | undefined

  try {
    switch (eventName) {
      case 'subscription_created': {
        if (attrs?.status !== 'active') break
        const variantId = String(attrs.variant_id)
        const plan = planForVariantId(variantId)
        if (!plan) break

        await Promise.all([
          admin.from('profiles').update({ plan }).eq('id', userId),
          grant(userId, creditsForVariantId(variantId), `Suscripción ${plan} activada`),
        ])
        break
      }

      case 'subscription_updated': {
        const variantId = String(attrs?.variant_id)
        const status = attrs?.status as string | undefined
        const plan = planForVariantId(variantId)

        if (plan && status === 'active') {
          // Update plan but don't re-grant credits (avoid double-crediting on renewals).
          // Credits are granted only on subscription_created.
          await admin.from('profiles').update({ plan }).eq('id', userId)
        } else if (status === 'expired' || status === 'paused') {
          await admin.from('profiles').update({ plan: 'free' }).eq('id', userId)
        }
        break
      }

      case 'subscription_cancelled': {
        // Subscription will cancel at period end; downgrade now for simplicity.
        await admin.from('profiles').update({ plan: 'free' }).eq('id', userId)
        break
      }

      case 'order_created': {
        // One-time credit pack purchase.
        const item = (attrs?.first_order_item as Record<string, unknown> | undefined)
        const variantId = String(item?.variant_id)
        const credits = creditsForVariantId(variantId)
        if (credits > 0) {
          await grant(userId, credits, 'Pack de créditos comprado')
        }
        break
      }

      default:
        // Unknown event — ignore
        break
    }
  } catch (err) {
    console.error(`[webhook] ${eventName}:`, err)
    // Return 200 to avoid Lemon Squeezy retrying indefinitely on application errors
    return NextResponse.json({ ok: false, error: String(err) })
  }

  return NextResponse.json({ ok: true })
}
