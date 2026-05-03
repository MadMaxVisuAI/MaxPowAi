import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LogoutButton from '@/components/logout-button'

export default async function AppPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, credits')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">
          Hola, {user.email}
        </h1>
        {profile && (
          <p className="text-muted-foreground">
            Plan: <span className="capitalize font-medium text-foreground">{profile.plan}</span>
            {' · '}
            Créditos: <span className="font-medium text-foreground">{profile.credits}</span>
          </p>
        )}
      </div>
      <LogoutButton />
    </div>
  )
}
