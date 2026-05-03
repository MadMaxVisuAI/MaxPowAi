import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export interface SpendResult {
  success: boolean
  balance: number
  error?: string
}

export async function getBalance(userId: string): Promise<number> {
  const supabase = createClient()
  const { data } = await supabase
    .from('profiles')
    .select('credits')
    .eq('id', userId)
    .single()
  return data?.credits ?? 0
}

export async function spend(
  userId: string,
  amount: number,
  reason: string,
  referenceId?: string
): Promise<SpendResult> {
  const supabase = createClient()
  const { data, error } = await supabase.rpc('spend_credits', {
    p_user_id: userId,
    p_amount: amount,
    p_reason: reason,
    p_reference_id: referenceId ?? null,
  })

  if (error) return { success: false, balance: 0, error: error.message }

  const result = data as { success: boolean; balance: number; error?: string }
  return {
    success: result.success,
    balance: result.balance,
    error: result.error,
  }
}

export async function refund(
  userId: string,
  amount: number,
  reason: string,
  referenceId?: string
): Promise<number> {
  const supabase = createClient()
  const { data, error } = await supabase.rpc('refund_credits', {
    p_user_id: userId,
    p_amount: amount,
    p_reason: reason,
    p_reference_id: referenceId ?? null,
  })

  if (error) throw new Error(error.message)
  return data as number
}

export async function grant(
  userId: string,
  amount: number,
  reason: string
): Promise<number> {
  // Usa service role key — solo llamar desde server-side (API routes, crons)
  const supabase = createAdminClient()
  const { data, error } = await supabase.rpc('grant_credits', {
    p_user_id: userId,
    p_amount: amount,
    p_reason: reason,
  })

  if (error) throw new Error(error.message)
  return data as number
}
