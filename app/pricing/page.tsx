import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CheckCircle2, Zap, Package } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import CheckoutButton from '@/components/billing/checkout-button'
import { PLAN_METADATA, PACK_METADATA } from '@/lib/plans'
import { cn } from '@/lib/utils'

export default async function PricingPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isLoggedIn = !!user

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6">

        {/* Header */}
        <div className="text-center space-y-4 mb-16">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Planes y precios
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Generá videos con IA para tus redes sociales y campañas de marketing. Pagá solo por lo que usás.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Free */}
          <Card>
            <CardContent className="p-6 flex flex-col gap-6 h-full">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {PLAN_METADATA.free.name}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{PLAN_METADATA.free.price}</span>
                  <span className="text-muted-foreground text-sm">para siempre</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {PLAN_METADATA.free.credits} créditos de bienvenida
                </p>
              </div>

              <ul className="space-y-2 flex-1">
                {PLAN_METADATA.free.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={isLoggedIn ? '/app' : '/signup'}
                className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
              >
                {isLoggedIn ? 'Tu plan actual' : 'Empezar gratis'}
              </Link>
            </CardContent>
          </Card>

          {/* Pro */}
          <Card>
            <CardContent className="p-6 flex flex-col gap-6 h-full">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {PLAN_METADATA.pro.name}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{PLAN_METADATA.pro.price}</span>
                  <span className="text-muted-foreground text-sm">/ mes</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {PLAN_METADATA.pro.credits} créditos cada mes
                </p>
              </div>

              <ul className="space-y-2 flex-1">
                {PLAN_METADATA.pro.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {isLoggedIn ? (
                <CheckoutButton plan="pro" label="Upgrade a Pro" className="w-full" />
              ) : (
                <Link
                  href="/signup?plan=pro"
                  className={cn(buttonVariants({ variant: 'default' }), 'w-full')}
                >
                  Empezar con Pro
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Max */}
          <Card className="border-primary/40 bg-primary/5 relative">
            <div className="absolute -top-3 left-0 right-0 flex justify-center">
              <Badge className="bg-primary text-primary-foreground text-xs px-3">
                Más popular
              </Badge>
            </div>
            <CardContent className="p-6 flex flex-col gap-6 h-full">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-primary uppercase tracking-wider">
                  {PLAN_METADATA.max.name}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{PLAN_METADATA.max.price}</span>
                  <span className="text-muted-foreground text-sm">/ mes</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {PLAN_METADATA.max.credits} créditos cada mes
                </p>
              </div>

              <ul className="space-y-2 flex-1">
                {PLAN_METADATA.max.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {isLoggedIn ? (
                <CheckoutButton plan="max" label="Upgrade a Max" className="w-full" />
              ) : (
                <Link
                  href="/signup?plan=max"
                  className={cn(buttonVariants({ variant: 'default' }), 'w-full')}
                >
                  Empezar con Max
                </Link>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Credit pack banner */}
        <Card className="border-border/60 bg-muted/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="rounded-lg border border-border bg-card p-3 shrink-0">
                  <Package className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{PACK_METADATA.name}</p>
                    <Badge variant="outline" className="text-[10px]">Sin suscripción</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {PACK_METADATA.description}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2 text-sm">
                    <Zap className="h-3.5 w-3.5 text-primary" />
                    <span className="font-semibold">+{PACK_METADATA.credits} créditos</span>
                    <span className="text-muted-foreground">por {PACK_METADATA.price}</span>
                  </div>
                </div>
              </div>
              {isLoggedIn ? (
                <CheckoutButton
                  plan="pack"
                  label="Comprar pack"
                  variant="outline"
                  className="shrink-0"
                />
              ) : (
                <Link
                  href="/signup"
                  className={cn(buttonVariants({ variant: 'outline' }), 'shrink-0')}
                >
                  Comprar pack
                </Link>
              )}
            </div>
          </CardContent>
        </Card>

        {/* FAQ note */}
        <p className="text-center text-xs text-muted-foreground mt-10">
          Los créditos se descuentan al generar un video. Los créditos del pack no vencen.
          Podés cancelar tu suscripción en cualquier momento.
        </p>
      </div>
    </div>
  )
}
