'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Video, Images, CreditCard } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/app',          label: 'Dashboard',      icon: LayoutDashboard },
  { href: '/app/generate', label: 'Generar video',  icon: Video },
  { href: '/app/gallery',  label: 'Galería',         icon: Images },
  { href: '/app/billing',  label: 'Billing',         icon: CreditCard },
]

interface SidebarNavProps {
  onNavigate?: () => void
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname()

  return (
    <nav className="space-y-1">
      {links.map(({ href, label, icon: Icon }) => {
        const isActive = href === '/app'
          ? pathname === '/app'
          : pathname.startsWith(href)

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors duration-150',
              isActive
                ? 'bg-primary/[0.10] text-primary font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
            )}
          >
            <Icon className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground')} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
