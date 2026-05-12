import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  const { data: videos, error } = await supabase
    .from('videos')
    .select('id, status, video_url, thumbnail_url, prompt, model, duration, aspect_ratio, credits_used, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) {
    return NextResponse.json({ error: 'Error al cargar videos' }, { status: 500 })
  }

  return NextResponse.json(videos ?? [])
}
