import Link from 'next/link'
import Image from 'next/image'
import { SidebarNav } from './sidebar-nav'
import LogoutButton from '@/components/logout-button'

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-border bg-black h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Link href="/app" className="flex items-center gap-3">
          <Image
            src="/logo.jpg"
            alt="MateoVisuAI"
            width={44}
            height={44}
            className="h-11 w-11 object-contain rounded-xl shrink-0"
            priority
          />
          <span className="font-bold text-sm tracking-tight leading-tight">MATEO<br />VISUAI</span>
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
