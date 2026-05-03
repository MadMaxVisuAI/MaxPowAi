import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  const { data: video, error } = await supabase
    .from('videos')
    .select('id, status, video_url, thumbnail_url, prompt, model, duration, aspect_ratio, credits_used, created_at')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (error || !video) {
    return NextResponse.json({ error: 'Video no encontrado' }, { status: 404 })
  }

  return NextResponse.json(video)
}
