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
    <header className="h-14 shrink-0 border-b border-border flex items-center justify-between px-4 lg:px-6 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
      <MobileNav />

      <div className="ml-auto flex items-center gap-3">
        <span className="hidden sm:block text-sm text-muted-foreground truncate max-w-[200px]">
          {user?.email}
        </span>
        <CreditsBadge initialCredits={profile?.credits ?? 0} />
      </div>
    </header>
  )
}
