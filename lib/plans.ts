// Shared plan metadata — safe to import in both client and server components.
// Does NOT contain API keys or variant IDs (those live in lib/lemonsqueezy.ts).

export const PLAN_METADATA = {
  free: {
    name: 'Free',
    credits: 30,
    price: '$0',
    interval: null,
    features: [
      '30 créditos de bienvenida',
      'Videos de hasta 5 segundos',
      'Modelo Standard',
      'Galería de videos',
    ],
  },
  pro: {
    name: 'Pro',
    credits: 200,
    price: '$19',
    interval: 'mes',
    features: [
      '200 créditos / mes',
      'Videos de hasta 10 segundos',
      'Modelos Standard y Pro',
      'Descarga en alta calidad',
      'Soporte prioritario',
    ],
  },
  max: {
    name: 'Max',
    credits: 600,
    price: '$49',
    interval: 'mes',
    features: [
      '600 créditos / mes',
      'Videos de hasta 10 segundos',
      'Todos los modelos disponibles',
      'Procesamiento prioritario',
      'Soporte dedicado',
    ],
  },
} as const

export const PACK_METADATA = {
  name: 'Pack de créditos',
  credits: 100,
  price: '$9',
  interval: null,
  description: 'Un único pago, sin suscripción. Los créditos no vencen.',
} as const

export type PlanKey = keyof typeof PLAN_METADATA
export type CheckoutPlan = 'pro' | 'max' | 'pack'
