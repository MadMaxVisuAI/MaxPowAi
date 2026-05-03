import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Zap, Crown, Video, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [{ data: profile }, { count: videoCount }] = await Promise.all([
    supabase.from('profiles').select('plan, credits').eq('id', user.id).single(),
    supabase.from('videos').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
  ])

  const firstName = user.email?.split('@')[0] ?? 'usuario'

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Bienvenido, {firstName}
        </h1>
        <p className="text-muted-foreground mt-1">
          Aquí está el resumen de tu cuenta.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Créditos disponibles
            </CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {profile?.credits ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              1 crédito = 1 video generado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Plan actual
            </CardTitle>
            <Crown className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold capitalize">
                {profile?.plan ?? 'free'}
              </div>
              <Badge variant="secondary" className="capitalize text-xs">
                {profile?.plan ?? 'free'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {profile?.plan === 'free'
                ? 'Upgradea para más créditos'
                : 'Plan activo'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Videos generados
            </CardTitle>
            <Video className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {videoCount ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">En total</p>
          </CardContent>
        </Card>
      </div>

      {/* CTA */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6">
          <div>
            <h3 className="font-semibold">¿Listo para crear tu primer video?</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Describí lo que querés y la IA lo genera en segundos.
            </p>
          </div>
          <Link
            href="/app/generate"
            className={buttonVariants({ className: 'shrink-0' })}
          >
            Generar ahora
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
