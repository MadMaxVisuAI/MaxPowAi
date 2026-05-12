import Link from 'next/link'
import { Zap } from 'lucide-react'
import { SidebarNav } from './sidebar-nav'
import LogoutButton from '@/components/logout-button'

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-border bg-black h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2 p-6 border-b border-border">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-4 w-4 text-primary-foreground" />
        </div>
        <Link href="/app" className="text-base font-bold text-foreground tracking-tight">
          MateoVisuAI
        </Link>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto p-4">
        <SidebarNav />
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <LogoutButton />
      </div>
    </aside>
  )
}
