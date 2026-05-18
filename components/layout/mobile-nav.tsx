'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { SidebarNav } from './sidebar-nav'
import LogoutButton from '@/components/logout-button'

export function MobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Abrir menú"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex flex-col w-60 p-0 gap-0">
          <SheetHeader className="flex-row items-center gap-2 p-6 border-b border-border space-y-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            <SheetTitle className="text-base">
              <Link href="/app" onClick={() => setOpen(false)}>
                MAXPOW VISUAI
              </Link>
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4">
            <SidebarNav onNavigate={() => setOpen(false)} />
          </div>

          <div className="p-4 border-t border-border">
            <LogoutButton />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
