import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Zap, CheckCircle2, Package } from 'lucide-react'
import CheckoutButton from '@/components/billing/checkout-button'
import { PLAN_METADATA, PACK_METADATA, type PlanKey } from '@/lib/plans'

const PLAN_BADGE: Record<PlanKey, string> = {
  free: 'bg-muted text-muted-foreground',
  pro:  'bg-primary/20 text-primary border-primary/30',
  max:  'bg-violet-500/20 text-violet-300 border-violet-500/30',
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: { success?: string }
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, credits')
    .eq('id', user.id)
    .single()

  const currentPlan = (profile?.plan ?? 'free') as PlanKey
  const credits      = profile?.credits ?? 0
  const planMeta     = PLAN_METADATA[currentPlan]
  const maxCredits   = planMeta.credits

  const showSuccess = searchParams.success === '1'

  return (
    <div className="max-w-2xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing y plan</h1>
        <p className="text-muted-foreground mt-1">
          Gestioná tu suscripción y créditos.
        </p>
      </div>

      {/* Success banner */}
      {showSuccess && (
        <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm">
          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
          <span>¡Pago exitoso! Tu plan y créditos fueron actualizados.</span>
        </div>
      )}

      {/* Current plan card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Plan actual</CardTitle>
            <Badge variant="outline" className={PLAN_BADGE[currentPlan]}>
              {planMeta.name}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Zap className="h-3.5 w-3.5" />
                Créditos disponibles
              </span>
              <span className="font-semibold tabular-nums">
                {credits.toLocaleString()}
                {currentPlan !== 'free' && (
                  <span className="text-muted-foreground font-normal"> / {maxCredits}</span>
                )}
              </span>
            </div>
            {currentPlan !== 'free' && (
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, (credits / maxCredits) * 100)}%` }}
                />
              </div>
            )}
          </div>

          <ul className="space-y-1.5">
            {planMeta.features.map(f => (
              <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Upgrade options */}
      {currentPlan !== 'max' && (
        <div className="space-y-3">
          <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Actualizar plan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentPlan === 'free' && <UpgradeCard plan="pro" />}
            <UpgradeCard plan="max" highlighted />
          </div>
        </div>
      )}

      {/* Credit pack */}
      <Card className="border-border/60">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-md border border-border/60 bg-muted/30 p-2 shrink-0">
                <Package className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold">{PACK_METADATA.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  +{PACK_METADATA.credits} créditos — {PACK_METADATA.description}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold">{PACK_METADATA.price}</p>
              <CheckoutButton
                plan="pack"
                label="Comprar"
                variant="outline"
                size="sm"
                className="mt-1.5"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function UpgradeCard({
  plan,
  highlighted = false,
}: {
  plan: 'pro' | 'max'
  highlighted?: boolean
}) {
  const meta = PLAN_METADATA[plan]

  return (
    <Card className={highlighted ? 'border-primary/40 bg-primary/5' : ''}>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-semibold">{meta.name}</p>
            <p className="text-muted-foreground text-sm">
              <span className="text-foreground font-bold text-xl">{meta.price}</span>
              {' '}/ {meta.interval}
            </p>
          </div>
          {highlighted && (
            <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30 text-[10px]">
              Recomendado
            </Badge>
          )}
        </div>
        <ul className="space-y-1.5">
          {meta.features.map(f => (
            <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3 w-3 text-primary shrink-0" />
              {f}
            </li>
          ))}
        </ul>
        <CheckoutButton
          plan={plan}
          label={`Upgrade a ${meta.name}`}
          className="w-full"
        />
      </CardContent>
    </Card>
  )
}
