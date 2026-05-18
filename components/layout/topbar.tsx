import { createClient } from '@/lib/supabase/server'
import { MobileNav } from './mobile-nav'
import { CreditsBadge } from '@/components/credits-badge'

export async function Topbar() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('credits')
    .eq('id', user!.id)
    .single()

  return (
    <header className="h-12 shrink-0 border-b border-white/[0.05] flex items-center justify-between px-4 lg:px-5 bg-[hsl(0,0%,5%)] sticky top-0 z-10">
      <MobileNav />

      <div className="ml-auto flex items-center gap-3">
        <span className="hidden sm:block text-[12px] text-muted-foreground truncate max-w-[180px]">
          {user?.email}
        </span>
        <CreditsBadge initialCredits={profile?.credits ?? 0} />
      </div>
    </header>
  )
}
