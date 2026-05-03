'use client'

import { useEffect, useState } from 'react'
import { Zap } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'

interface CreditsBadgeProps {
  initialCredits: number
}

export function CreditsBadge({ initialCredits }: CreditsBadgeProps) {
  const [credits, setCredits] = useState(initialCredits)

  useEffect(() => {
    const supabase = createClient()

    async function refresh() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', user.id)
        .single()
      if (data) setCredits(data.credits)
    }

    const interval = setInterval(refresh, 10_000)
    return () => clearInterval(interval)
  }, [])

  return (
    <Badge variant="secondary" className="gap-1 font-medium tabular-nums">
      <Zap className="h-3 w-3 text-primary" />
      {credits}
    </Badge>
  )
}
