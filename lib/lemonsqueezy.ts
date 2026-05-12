// Server-only — never import in client components.
// Wraps Lemon Squeezy REST API v1 via fetch (no SDK needed).

const LS_API = 'https://api.lemonsqueezy.com/v1'

function lsHeaders() {
  return {
    Authorization: `Bearer ${process.env.LEMONSQUEEZY_API_KEY}`,
    'Content-Type': 'application/vnd.api+json',
    Accept: 'application/vnd.api+json',
  }
}

// ── Plan → variant ID mapping ──────────────────────────────────────
export function variantIdForPlan(plan: 'pro' | 'max' | 'pack'): string {
  const map = {
    pro:  process.env.LEMONSQUEEZY_PRO_VARIANT_ID!,
    max:  process.env.LEMONSQUEEZY_MAX_VARIANT_ID!,
    pack: process.env.LEMONSQUEEZY_PACK_VARIANT_ID!,
  }
  return map[plan]
}

export function planForVariantId(variantId: string): 'pro' | 'max' | null {
  if (variantId === process.env.LEMONSQUEEZY_PRO_VARIANT_ID) return 'pro'
  if (variantId === process.env.LEMONSQUEEZY_MAX_VARIANT_ID) return 'max'
  return null
}

export function creditsForVariantId(variantId: string): number {
  if (variantId === process.env.LEMONSQUEEZY_PRO_VARIANT_ID)  return 200
  if (variantId === process.env.LEMONSQUEEZY_MAX_VARIANT_ID)  return 600
  if (variantId === process.env.LEMONSQUEEZY_PACK_VARIANT_ID) return 100
  return 0
}

// ── Create hosted checkout ─────────────────────────────────────────
export async function createCheckoutSession(params: {
  variantId: string
  userId: string
  userEmail: string
}): Promise<string> {
  const res = await fetch(`${LS_API}/checkouts`, {
    method: 'POST',
    headers: lsHeaders(),
    body: JSON.stringify({
      data: {
        type: 'checkouts',
        attributes: {
          checkout_data: {
            email: params.userEmail,
            custom: { user_id: params.userId },
          },
          product_options: {
            redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/app/billing?success=1`,
            receipt_button_text: 'Ir al dashboard',
            receipt_link_url: `${process.env.NEXT_PUBLIC_APP_URL}/app/billing`,
          },
        },
        relationships: {
          store: {
            data: { type: 'stores', id: process.env.LEMONSQUEEZY_STORE_ID },
          },
          variant: {
            data: { type: 'variants', id: params.variantId },
          },
        },
      },
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Lemon Squeezy ${res.status}: ${text}`)
  }

  const json = await res.json()
  const url: string | undefined = json?.data?.attributes?.url
  if (!url) throw new Error('No checkout URL in Lemon Squeezy response')
  return url
}

// ── Webhook signature verification ────────────────────────────────
import crypto from 'crypto'

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET
  if (!secret) return false
  const digest = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature))
  } catch {
    return false
  }
}
