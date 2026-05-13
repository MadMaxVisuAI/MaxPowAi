'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import {
  Download, Loader2, Video, AlertCircle, CheckCircle2, Clock,
} from 'lucide-react'

export interface VideoItem {
  id:           string
  status:       'pending' | 'processing' | 'completed' | 'failed'
  video_url:    string | null
  thumbnail_url: string | null
  prompt:       string
  model:        string
  duration:     number
  aspect_ratio: string
  credits_used: number
  created_at:   string
}

type Filter = 'all' | 'completed' | 'failed'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(iso))
}

function StatusBadge({ status }: { status: VideoItem['status'] }) {
  if (status === 'completed') {
    return (
      <Badge
        variant="secondary"
        className="shrink-0 gap-1 border-primary/20 bg-primary/10 text-primary text-[11px]"
      >
        <CheckCircle2 className="h-3 w-3" />
        Listo
      </Badge>
    )
  }
  if (status === 'failed') {
    return (
      <Badge variant="destructive" className="shrink-0 gap-1 text-[11px]">
        <AlertCircle className="h-3 w-3" />
        Fallido
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="shrink-0 gap-1 text-[11px]">
      <Loader2 className="h-3 w-3 animate-spin" />
      Procesando
    </Badge>
  )
}

function VideoThumbnail({ video }: { video: VideoItem }) {
  if (video.thumbnail_url) {
    return (
      <Image
        src={video.thumbnail_url}
        alt={video.prompt}
        fill
        className="object-cover"
      />
    )
  }
  if (video.status === 'failed') {
    return (
      <div className="h-full w-full bg-gradient-to-br from-destructive/10 to-destructive/5 flex items-center justify-center">
        <AlertCircle className="h-8 w-8 text-destructive/40" />
      </div>
    )
  }
  if (video.status === 'processing' || video.status === 'pending') {
    return (
      <div className="h-full w-full bg-gradient-to-br from-primary/20 to-accent/40 flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary/50 animate-spin" />
      </div>
    )
  }
  return (
    <div className="h-full w-full bg-gradient-to-br from-primary/15 to-accent/30 flex items-center justify-center">
      <Video className="h-8 w-8 text-primary/40" />
    </div>
  )
}

export default function GalleryClient({ initialVideos }: { initialVideos: VideoItem[] }) {
  const [videos,   setVideos]   = useState<VideoItem[]>(initialVideos)
  const [filter,   setFilter]   = useState<Filter>('all')
  const [selected, setSelected] = useState<VideoItem | null>(null)
  const lastSelectedRef         = useRef<VideoItem | null>(null)
  if (selected) lastSelectedRef.current = selected

  const hasProcessing = videos.some(
    v => v.status === 'processing' || v.status === 'pending'
  )

  const fetchVideos = useCallback(async () => {
    try {
      const res = await fetch('/api/videos')
      if (res.ok) setVideos(await res.json())
    } catch { /* ignore network errors */ }
  }, [])

  useEffect(() => {
    if (!hasProcessing) return
    const interval = setInterval(fetchVideos, 5000)
    return () => clearInterval(interval)
  }, [hasProcessing, fetchVideos])

  // Sync selected video on every poll update (catches status + url changes).
  // Guard `updated !== selected` stops the loop: after setSelected(updated),
  // the next run finds the same object reference and skips the update.
  useEffect(() => {
    if (!selected) return
    const updated = videos.find(v => v.id === selected.id)
    if (updated && updated !== selected) setSelected(updated)
  }, [videos, selected])

  const completedCount  = videos.filter(v => v.status === 'completed').length
  const failedCount     = videos.filter(v => v.status === 'failed').length
  const processingCount = videos.filter(
    v => v.status === 'processing' || v.status === 'pending'
  ).length

  const filtered = videos.filter(v => {
    if (filter === 'completed') return v.status === 'completed'
    if (filter === 'failed')    return v.status === 'failed'
    return true
  })

  const filterOptions: { value: Filter; label: string }[] = [
    { value: 'all',       label: `Todos (${videos.length})` },
    { value: 'completed', label: `Completados (${completedCount})` },
    { value: 'failed',    label: `Fallados (${failedCount})` },
  ]

  // Empty state
  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
          <Video className="h-7 w-7 text-muted-foreground" />
        </div>
        <div>
          <h3 className="font-semibold text-base">Todavía no tenés videos</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Generá tu primer video con IA y aparecerá aquí.
          </p>
        </div>
        <Link href="/app/generate" className={buttonVariants()}>
          Generar video
        </Link>
      </div>
    )
  }

  const displayVideo = selected ?? lastSelectedRef.current

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {filterOptions.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
              filter === value
                ? 'border-primary bg-accent text-accent-foreground'
                : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
            )}
          >
            {label}
          </button>
        ))}
        {processingCount > 0 && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin text-primary" />
            {processingCount} en proceso
          </span>
        )}
      </div>

      {/* Empty filtered state */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <p className="text-sm text-muted-foreground">
            No hay videos en esta categoría.
          </p>
          <button
            onClick={() => setFilter('all')}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            Ver todos
          </button>
        </div>
      )}

      {/* Grid */}
      {filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(video => (
            <button
              key={video.id}
              onClick={() => setSelected(video)}
              className="group text-left rounded-xl border border-border bg-card ring-1 ring-foreground/5 overflow-hidden hover:ring-primary/30 hover:border-primary/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-muted">
                <VideoThumbnail video={video} />
              </div>
              <div className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug line-clamp-2 flex-1">
                    {video.prompt}
                  </p>
                  <StatusBadge status={video.status} />
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span>{formatDate(video.created_at)}</span>
                  <span className="ml-auto font-medium">{video.aspect_ratio}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Video modal */}
      <Dialog
        open={selected !== null}
        onOpenChange={open => { if (!open) setSelected(null) }}
      >
        <DialogContent className="p-0 sm:max-w-2xl overflow-hidden">
          {displayVideo && (
            <>
              {/* Player area */}
              <div className="aspect-video w-full bg-black overflow-hidden">
                {displayVideo.video_url ? (
                  <video
                    key={displayVideo.id}
                    src={displayVideo.video_url}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-primary/20 to-accent/30 flex flex-col items-center justify-center gap-3">
                    {displayVideo.status === 'failed' ? (
                      <>
                        <AlertCircle className="h-10 w-10 text-destructive/50" />
                        <p className="text-sm text-muted-foreground">La generación falló</p>
                      </>
                    ) : (
                      <>
                        <Loader2 className="h-10 w-10 text-primary/60 animate-spin" />
                        <p className="text-sm text-muted-foreground">
                          Generando video…
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Info panel */}
              <div className="p-5 space-y-3">
                <DialogHeader>
                  <div className="flex items-start justify-between gap-3 pr-6">
                    <DialogTitle className="text-base font-medium leading-snug flex-1">
                      {displayVideo.prompt}
                    </DialogTitle>
                    <StatusBadge status={displayVideo.status} />
                  </div>
                </DialogHeader>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>{displayVideo.duration}s · {displayVideo.aspect_ratio}</span>
                  <span>{displayVideo.credits_used} créditos</span>
                  <span>{formatDate(displayVideo.created_at)}</span>
                </div>

                {displayVideo.video_url && (
                  <a
                    href={displayVideo.video_url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                  >
                    <Download className="h-4 w-4" />
                    Descargar video
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
