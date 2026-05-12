import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import GalleryClient from '@/components/gallery/GalleryClient'
import type { VideoItem } from '@/components/gallery/GalleryClient'

export default async function GalleryPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: videos } = await supabase
    .from('videos')
    .select('id, status, video_url, thumbnail_url, prompt, model, duration, aspect_ratio, credits_used, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Galería</h1>
        <p className="text-muted-foreground mt-1">
          Todos tus videos generados con IA.
        </p>
      </div>
      <GalleryClient initialVideos={(videos ?? []) as VideoItem[]} />
    </div>
  )
}
