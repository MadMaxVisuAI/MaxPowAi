import Link from 'next/link'
import Image from 'next/image'
import { SidebarNav } from './sidebar-nav'
import LogoutButton from '@/components/logout-button'

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-border bg-black h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 p-5 border-b border-border">
        <Link href="/app" className="flex items-center gap-3">
          <Image
            src="/logo.jpg"
            alt="MAXPOW VISUAI"
            width={44}
            height={44}
            className="h-11 w-11 object-contain rounded-xl shrink-0"
            priority
          />
          <span className="font-bold text-sm tracking-tight leading-tight">MAXPOW VISUAI</span>
        </Link>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <SidebarNav />
      </div>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-border">
        <LogoutButton />
      </div>
    </aside>
  )
}
