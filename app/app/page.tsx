import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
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

  const stats = [
    {
      icon: Zap,
      label: 'Créditos disponibles',
      value: profile?.credits ?? 0,
      sub: '1 crédito = 1 video',
    },
    {
      icon: Crown,
      label: 'Plan actual',
      value: (profile?.plan ?? 'free').charAt(0).toUpperCase() + (profile?.plan ?? 'free').slice(1),
      sub: profile?.plan === 'free' ? 'Upgradea para más créditos' : 'Plan activo',
    },
    {
      icon: Video,
      label: 'Videos generados',
      value: videoCount ?? 0,
      sub: 'En total',
    },
  ]

  return (
    <div className="max-w-3xl space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.03em]">
          Hola, {firstName}
        </h1>
        <p className="text-[14px] text-muted-foreground mt-1">
          Resumen de tu cuenta
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ icon: Icon, label, value, sub }) => (
          <div
            key={label}
            className="flex flex-col gap-3 p-5 rounded-2xl border border-white/[0.06] bg-[hsl(0,0%,9%)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-[12px] text-muted-foreground font-medium">{label}</p>
              <div className="size-7 rounded-lg bg-primary/[0.08] border border-primary/15 flex items-center justify-center">
                <Icon className="size-3.5 text-primary" />
              </div>
            </div>
            <div>
              <p className="text-[32px] font-bold tracking-[-0.04em] leading-none">{value}</p>
              <p className="text-[12px] text-muted-foreground mt-1.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 p-6 rounded-2xl border border-primary/20 bg-primary/[0.04]">
        <div>
          <p className="text-[15px] font-semibold tracking-[-0.01em]">¿Listo para crear tu primer video?</p>
          <p className="text-[13px] text-muted-foreground mt-1">
            Describí lo que imaginás y la IA lo genera en segundos.
          </p>
        </div>
        <Link
          href="/app/generate"
          className={buttonVariants({ size: 'sm', className: 'shrink-0 h-9 px-5 text-[13px] rounded-xl gap-1.5 shadow-md shadow-primary/20' })}
        >
          Generar ahora
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  )
}
