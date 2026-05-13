'use client'

import { useState, useEffect, useRef } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Loader2, Zap, Download, Video, CheckCircle2, AlertCircle, ImageUp, X,
} from 'lucide-react'

const KLING_STANDARD = 'fal-ai/kling-video/v2.1/standard/text-to-video'
const KLING_PRO      = 'fal-ai/kling-video/v2.1/pro/text-to-video'

const TEXT_CREDIT_TABLE = {
  standard: { 5: 10, 10: 20 },
  pro:      { 5: 30, 10: 60 },
} as const

const IMAGE_CREDIT_TABLE = { 5: 15, 10: 30 } as const

type Mode        = 'text' | 'image'
type Tier        = 'standard' | 'pro'
type Duration    = 5 | 10
type AspectRatio = '16:9' | '9:16' | '1:1'
type Phase       = 'idle' | 'submitting' | 'polling' | 'done' | 'error'

interface VideoResult {
  id:           string
  status:       string
  video_url:    string | null
  aspect_ratio: AspectRatio | null
  credits_used: number
}

const ASPECT_CONTAINER: Record<AspectRatio, string> = {
  '16:9': 'aspect-video w-full',
  '9:16': 'aspect-[9/16] mx-auto max-w-xs',
  '1:1':  'aspect-square mx-auto max-w-md',
}

export default function GeneratePage() {
  const [mode,     setMode]     = useState<Mode>('text')
  const [prompt,   setPrompt]   = useState('')
  const [image,    setImage]    = useState<File | null>(null)
  const [preview,  setPreview]  = useState<string | null>(null)
  const [tier,     setTier]     = useState<Tier>('standard')
  const [duration, setDuration] = useState<Duration>(5)
  const [aspect,   setAspect]   = useState<AspectRatio>('16:9')
  const [phase,    setPhase]    = useState<Phase>('idle')
  const [error,    setError]    = useState<string | null>(null)
  const [result,   setResult]   = useState<VideoResult | null>(null)

  const fileRef = useRef<HTMLInputElement>(null)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>  | null>(null)

  const credits   = mode === 'image' ? IMAGE_CREDIT_TABLE[duration] : TEXT_CREDIT_TABLE[tier][duration]
  const isLoading = phase === 'submitting' || phase === 'polling'
  const canSubmit = !isLoading && (mode === 'text' ? prompt.trim().length > 0 : image !== null)

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  function handleModeChange(next: Mode) {
    if (next === mode || isLoading) return
    setMode(next)
    setPhase('idle')
    setError(null)
    setResult(null)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Solo se aceptan archivos JPG o PNG.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('La imagen supera los 10MB.')
      return
    }
    setError(null)
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  function clearImage() {
    setImage(null)
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  function stopPolling() {
    if (pollingRef.current) { clearInterval(pollingRef.current); pollingRef.current = null }
    if (timeoutRef.current) { clearTimeout(timeoutRef.current);  timeoutRef.current = null }
  }

  function startPolling(videoId: string) {
    stopPolling()
    pollingRef.current = setInterval(async () => {
      try {
        const res  = await fetch(`/api/videos/${videoId}/status`)
        if (!res.ok) return
        const data: VideoResult = await res.json()
        if (data.status === 'completed') {
          stopPolling()
          setResult(data)
          setPhase('done')
        } else if (data.status === 'failed') {
          stopPolling()
          setError('La generación falló. Tus créditos fueron reembolsados.')
          setPhase('error')
        }
      } catch { /* retry silently */ }
    }, 5000)
    timeoutRef.current = setTimeout(() => {
      stopPolling()
      setError('La generación tardó demasiado. Revisá tu galería en unos minutos.')
      setPhase('error')
    }, 600_000)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setError(null)
    setResult(null)
    setPhase('submitting')

    try {
      let res: Response

      if (mode === 'text') {
        res = await fetch('/api/generate-video', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt:       prompt.trim(),
            model:        tier === 'pro' ? KLING_PRO : KLING_STANDARD,
            duration_sec: duration,
            aspect_ratio: aspect,
          }),
        })
      } else {
        const fd = new FormData()
        fd.append('image', image!)
        fd.append('duration_sec', String(duration))
        fd.append('aspect_ratio', aspect)
        res = await fetch('/api/generate-image-video', { method: 'POST', body: fd })
      }

      const data = await res.json()
      if (!res.ok) {
        setError(
          res.status === 402
            ? `Créditos insuficientes. Necesitás ${data.required ?? credits}, tenés ${data.balance ?? 0}.`
            : (data.error ?? 'Error al iniciar la generación.')
        )
        setPhase('error')
        return
      }
      setPhase('polling')
      startPolling(data.video_id)
    } catch {
      setError('Error de conexión. Intentá de nuevo.')
      setPhase('error')
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Generar video</h1>
        <p className="text-muted-foreground mt-1">
          Convertí texto o imágenes en video con IA.
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Mode tabs */}
            <div className="flex gap-1 rounded-lg bg-muted p-1">
              {(['text', 'image'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleModeChange(m)}
                  disabled={isLoading}
                  className={cn(
                    'flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:pointer-events-none',
                    mode === m
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {m === 'text' ? 'Texto a Video' : 'Foto a Video'}
                </button>
              ))}
            </div>

            {/* Text prompt */}
            {mode === 'text' && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Prompt</label>
                <Textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Ej: Producto de skincare girando sobre mármol blanco, luz suave, cámara lenta, estilo luxury..."
                  className="min-h-28 resize-none"
                  disabled={isLoading}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">{prompt.length} / 500</p>
              </div>
            )}

            {/* Image upload */}
            {mode === 'image' && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Imagen</label>
                <div
                  role="button"
                  tabIndex={image ? -1 : 0}
                  onClick={() => !image && fileRef.current?.click()}
                  onKeyDown={e => { if (e.key === 'Enter' && !image) fileRef.current?.click() }}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed transition-colors min-h-44',
                    image
                      ? 'border-primary/30 cursor-default'
                      : 'border-border cursor-pointer hover:border-primary/40 hover:bg-muted/10'
                  )}
                >
                  {preview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element -- data URL from FileReader, next/image doesn't support data: URLs */}
                      <img
                        src={preview}
                        alt="Preview"
                        className="max-h-60 w-full object-contain rounded-md p-2"
                      />
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); clearImage() }}
                        disabled={isLoading}
                        className="absolute top-2 right-2 rounded-md bg-black/70 p-1.5 hover:bg-black transition-colors disabled:pointer-events-none"
                        aria-label="Quitar imagen"
                      >
                        <X className="h-3 w-3 text-white" />
                      </button>
                    </>
                  ) : (
                    <>
                      <ImageUp className="h-8 w-8 text-muted-foreground/40" />
                      <div className="text-center">
                        <p className="text-sm font-medium">Subí una imagen</p>
                        <p className="text-xs text-muted-foreground mt-0.5">JPG o PNG · Máx. 10MB</p>
                      </div>
                    </>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isLoading}
                />
              </div>
            )}

            {/* Model selector — text mode only */}
            {mode === 'text' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Modelo</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['standard', 'pro'] as const).map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTier(m)}
                      disabled={isLoading}
                      className={cn(
                        'rounded-lg border p-3 text-left transition-colors disabled:pointer-events-none disabled:opacity-50',
                        tier === m
                          ? 'border-primary bg-accent'
                          : 'border-border bg-card hover:bg-muted/40'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold">
                          {m === 'standard' ? 'v2.1 Standard' : 'v2.1 Pro'}
                        </span>
                        {m === 'pro' && (
                          <Badge variant="default" className="text-[10px] px-1.5 h-4">PRO</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {m === 'standard' ? 'Rápido, ideal para prototipos' : 'Mayor detalle y calidad visual'}
                      </p>
                      <p className="text-xs font-semibold text-primary mt-2">
                        {TEXT_CREDIT_TABLE[m][duration]} créditos / video
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Duration + Aspect ratio */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Duración</label>
                <div className="flex gap-2">
                  {([5, 10] as const).map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDuration(d)}
                      disabled={isLoading}
                      className={cn(
                        'flex-1 rounded-lg border py-2 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
                        duration === d
                          ? 'border-primary bg-accent text-accent-foreground'
                          : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                      )}
                    >
                      {d}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Aspecto</label>
                <div className="flex gap-1.5">
                  {(['16:9', '9:16', '1:1'] as const).map(ar => (
                    <button
                      key={ar}
                      type="button"
                      onClick={() => setAspect(ar)}
                      disabled={isLoading}
                      className={cn(
                        'flex-1 rounded-lg border py-2 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
                        aspect === ar
                          ? 'border-primary bg-accent text-accent-foreground'
                          : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                      )}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit row */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div className="flex items-center gap-1.5 text-sm">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Costo:</span>
                <strong className="tabular-nums">{credits} créditos</strong>
              </div>
              <Button type="submit" disabled={!canSubmit} size="lg">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Video className="h-4 w-4" />
                    Generar — {credits} créditos
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Generating indicator */}
      {isLoading && (
        <Card className="border-primary/20 bg-accent/20">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="relative size-10 shrink-0">
                <div className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                <Video className="absolute inset-0 m-auto h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Tu video se está generando</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {phase === 'submitting'
                    ? 'Enviando a la IA...'
                    : 'Esto toma 30–90 segundos. No cerrés esta página.'}
                </p>
              </div>
              {phase === 'polling' && (
                <div className="flex gap-1 shrink-0">
                  {[0, 1, 2].map(i => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {phase === 'error' && error && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {phase === 'done' && result?.video_url && (
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                ¡Video listo!
              </CardTitle>
              <a
                href={result.video_url}
                download
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
              >
                <Download className="h-4 w-4" />
                Descargar
              </a>
            </div>
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                'overflow-hidden rounded-lg bg-black',
                ASPECT_CONTAINER[result.aspect_ratio ?? '16:9']
              )}
            >
              <video
                src={result.video_url}
                controls
                autoPlay
                loop
                playsInline
                className="h-full w-full object-contain"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
