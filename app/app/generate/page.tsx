'use client'

import { useState, useEffect, useRef } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  Loader2, Zap, Download, Video, CheckCircle2, AlertCircle,
} from 'lucide-react'

const KLING_STANDARD = 'fal-ai/kling-video/v2.1/standard/text-to-video'
const KLING_PRO      = 'fal-ai/kling-video/v2.1/pro/text-to-video'

const TEXT_CREDIT_TABLE = {
  standard: { 5: 10, 10: 20 },
  pro:      { 5: 30, 10: 60 },
} as const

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
  const [prompt,   setPrompt]   = useState('')
  const [tier,     setTier]     = useState<Tier>('standard')
  const [duration, setDuration] = useState<Duration>(5)
  const [aspect,   setAspect]   = useState<AspectRatio>('16:9')
  const [phase,    setPhase]    = useState<Phase>('idle')
  const [error,    setError]    = useState<string | null>(null)
  const [result,   setResult]   = useState<VideoResult | null>(null)

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>  | null>(null)

  const credits   = TEXT_CREDIT_TABLE[tier][duration]
  const isLoading = phase === 'submitting' || phase === 'polling'
  const canSubmit = !isLoading && prompt.trim().length > 0

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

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
      const res = await fetch('/api/generate-video', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt:       prompt.trim(),
          model:        tier === 'pro' ? KLING_PRO : KLING_STANDARD,
          duration_sec: duration,
          aspect_ratio: aspect,
        }),
      })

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
    <div className="max-w-xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.03em]">Generar video</h1>
        <p className="text-[14px] text-muted-foreground mt-1">
          Convertí texto en video con IA.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Prompt */}
        <div className="space-y-2">
          <label className="text-[13px] font-medium text-muted-foreground">Prompt</label>
          <Textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Producto de skincare girando sobre mármol blanco, luz suave, cámara lenta, estilo luxury..."
            className="min-h-[120px] resize-none bg-[hsl(0,0%,9%)] border-white/[0.07] rounded-2xl text-[14px] placeholder:text-muted-foreground/40 focus-visible:ring-primary/30 focus-visible:border-primary/30 transition-colors"
            disabled={isLoading}
            maxLength={500}
          />
          <p className="text-[11px] text-muted-foreground/40 text-right">{prompt.length} / 500</p>
        </div>

        {/* Model */}
        <div className="space-y-2">
          <label className="text-[13px] font-medium text-muted-foreground">Modelo</label>
          <div className="grid grid-cols-2 gap-2.5">
            {(['standard', 'pro'] as const).map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setTier(m)}
                disabled={isLoading}
                className={cn(
                  'rounded-2xl border p-4 text-left transition-all duration-150 disabled:pointer-events-none disabled:opacity-40',
                  tier === m
                    ? 'border-primary/40 bg-primary/[0.06]'
                    : 'border-white/[0.06] bg-[hsl(0,0%,9%)] hover:border-white/[0.10]'
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[13px] font-semibold tracking-[-0.01em]">
                    {m === 'standard' ? 'Standard' : 'Pro'}
                  </span>
                  {m === 'pro' && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-primary/[0.12] text-primary">PRO</span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {m === 'standard' ? 'Rápido, ideal para prototipos' : 'Mayor detalle y calidad visual'}
                </p>
                <p className="text-[12px] font-semibold text-primary mt-2.5">
                  {TEXT_CREDIT_TABLE[m][duration]} créditos
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Duration + Aspect */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[13px] font-medium text-muted-foreground">Duración</label>
            <div className="flex gap-2">
              {([5, 10] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  disabled={isLoading}
                  className={cn(
                    'flex-1 rounded-xl border py-2 text-[13px] font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-40',
                    duration === d
                      ? 'border-primary/40 bg-primary/[0.06] text-foreground'
                      : 'border-white/[0.06] bg-[hsl(0,0%,9%)] text-muted-foreground hover:border-white/[0.10]'
                  )}
                >
                  {d}s
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[13px] font-medium text-muted-foreground">Aspecto</label>
            <div className="flex gap-1.5">
              {(['16:9', '9:16', '1:1'] as const).map(ar => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspect(ar)}
                  disabled={isLoading}
                  className={cn(
                    'flex-1 rounded-xl border py-2 text-[11px] font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-40',
                    aspect === ar
                      ? 'border-primary/40 bg-primary/[0.06] text-foreground'
                      : 'border-white/[0.06] bg-[hsl(0,0%,9%)] text-muted-foreground hover:border-white/[0.10]'
                  )}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5 text-[13px]">
            <Zap className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground">Costo:</span>
            <strong className="tabular-nums">{credits} créditos</strong>
          </div>
          <Button
            type="submit"
            disabled={!canSubmit}
            className="h-10 px-6 text-[13px] font-semibold rounded-2xl shadow-lg shadow-primary/20 gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generando...
              </>
            ) : (
              <>
                <Video className="h-3.5 w-3.5" />
                Generar — {credits} créditos
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Generating indicator */}
      {isLoading && (
        <div className="flex items-center gap-4 p-5 rounded-2xl border border-primary/15 bg-primary/[0.04]">
          <div className="relative size-9 shrink-0">
            <div className="absolute inset-0 rounded-full border-2 border-primary/15 border-t-primary animate-spin" />
            <Video className="absolute inset-0 m-auto h-3.5 w-3.5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium">Tu video se está generando</p>
            <p className="text-[12px] text-muted-foreground mt-0.5">
              {phase === 'submitting'
                ? 'Enviando a la IA...'
                : 'Esto toma 10 segundos. No cerrés esta página.'}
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
      )}

      {/* Error */}
      {phase === 'error' && error && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-destructive/20 bg-destructive/[0.04]">
          <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
          <p className="text-[13px]">{error}</p>
        </div>
      )}

      {/* Result */}
      {phase === 'done' && result?.video_url && (
        <div className="rounded-2xl border border-white/[0.07] bg-[hsl(0,0%,9%)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.05]">
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              ¡Video listo!
            </div>
            <a
              href={result.video_url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 px-3 text-[12px] rounded-xl gap-1.5')}
            >
              <Download className="h-3.5 w-3.5" />
              Descargar
            </a>
          </div>
          <div className="p-4">
            <div
              className={cn(
                'overflow-hidden rounded-xl bg-black',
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
          </div>
        </div>
      )}
    </div>
  )
}
