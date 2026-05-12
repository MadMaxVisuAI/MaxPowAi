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
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
              isActive
                ? 'bg-primary/[0.12] text-primary font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <Icon className={cn('h-4 w-4', isActive && 'text-primary')} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
