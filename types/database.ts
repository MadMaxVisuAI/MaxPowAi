export type Plan = 'free' | 'pro' | 'enterprise'
export type VideoStatus = 'pending' | 'processing' | 'completed' | 'failed'
export type TransactionType = 'credit' | 'debit'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  plan: Plan
  credits: number
  created_at: string
  updated_at: string
}

export interface Video {
  id: string
  user_id: string
  title: string
  prompt: string
  model: string | null
  aspect_ratio: string | null
  status: VideoStatus
  video_url: string | null
  thumbnail_url: string | null
  duration: number | null
  fal_request_id: string | null
  credits_used: number
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface CreditTransaction {
  id: string
  user_id: string
  amount: number
  type: TransactionType
  reason: string
  created_at: string
}
