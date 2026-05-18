import Link from 'next/link'
import Image from 'next/image'
import { SidebarNav } from './sidebar-nav'
import LogoutButton from '@/components/logout-button'

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-border bg-black h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center p-5 border-b border-border">
        <Link href="/app">
          <Image
            src="/logo.jpg"
            alt="MateoVisuAI"
            width={140}
            height={40}
            className="h-9 w-auto object-contain"
            priority
          />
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
