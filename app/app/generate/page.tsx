'use client'

import { useState, useEffect, useRef } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Loader2, Zap, Download, Video, CheckCircle2, AlertCircle, ChevronDown,
} from 'lucide-react'

const KLING_STANDARD = 'fal-ai/kling-video/v1.6/standard/text-to-video'
const KLING_PRO = 'fal-ai/kling-video/v1.6/pro/text-to-video'

const CREDIT_TABLE = {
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

const STYLE_CATEGORIES = [
  {
    category: 'Redes Sociales',
    presets: [
      { label: 'Reels / TikTok',        suffix: ', vertical format, fast paced, vibrant colors, social media style, trending aesthetic' },
      { label: 'YouTube Intro',          suffix: ', dynamic cinematic opener, bold motion, high energy, widescreen 16:9, broadcast quality' },
      { label: 'Story Instagram',        suffix: ', vertical 9:16 format, lifestyle aesthetic, warm tones, instagram story style, visually engaging' },
      { label: 'LinkedIn Profesional',   suffix: ', professional corporate style, clean composition, neutral tones, business aesthetic, authoritative' },
    ],
  },
  {
    category: 'Marketing',
    presets: [
      { label: 'Publicidad Comercial',      suffix: ', commercial advertisement style, polished production, product focus, high contrast, brand forward' },
      { label: 'Lanzamiento de Producto',   suffix: ', product reveal style, dramatic lighting, sleek presentation, premium feel, launch event atmosphere' },
      { label: 'Testimonial',               suffix: ', testimonial style, natural lighting, authentic feel, talking head composition, trust-building aesthetic' },
      { label: 'Corporativo / Empresarial', suffix: ', corporate style, professional setting, business environment, clean modern aesthetic, executive tone' },
    ],
  },
  {
    category: 'Estilo Visual',
    presets: [
      { label: 'Cinematográfico',        suffix: ', cinematic style, dramatic lighting, film grain, anamorphic lens, movie quality' },
      { label: 'Minimalista',            suffix: ', minimalist aesthetic, clean composition, negative space, subtle motion, refined visual style' },
      { label: 'Energético / Dinámico',  suffix: ', high energy, fast motion, bold colors, kinetic movement, action packed, adrenaline rush' },
      { label: 'Luxury / Premium',       suffix: ', luxury aesthetic, premium quality, elegant motion, sophisticated palette, high-end brand feel' },
    ],
  },
] as const

type StyleLabel = typeof STYLE_CATEGORIES[number]['presets'][number]['label']

const PROMPT_EXAMPLES = [
  'Producto de skincare girando sobre mármol blanco, luz suave, estilo luxury',
  'Equipo de trabajo en oficina moderna, ambiente profesional, luz natural',
  'Logo animado con partículas doradas, fondo negro, estilo corporativo',
] as const

const PROMPT_TIPS = [
  { ok: true,  text: 'Sé específico: "Una mujer caminando en Nueva York de noche con lluvia" es mejor que "una persona caminando"' },
  { ok: true,  text: 'Describí el ambiente: luz, clima, hora del día, colores' },
  { ok: true,  text: 'Mencioná el movimiento: "cámara lenta", "zoom out", "vista aérea"' },
  { ok: true,  text: 'Agregá el tono: "profesional", "emotivo", "energético"' },
  { ok: false, text: 'Evitá: texto muy corto, palabras ofensivas, rostros de personas reales' },
] as const

export default function GeneratePage() {
  const [prompt,      setPrompt]      = useState('')
  const [hintOpen,    setHintOpen]    = useState(false)
  const [style,       setStyle]       = useState<StyleLabel | null>(null)
  const [tier,     setTier]     = useState<Tier>('standard')
  const [duration, setDuration] = useState<Duration>(5)
  const [aspect,   setAspect]   = useState<AspectRatio>('16:9')
  const [phase,    setPhase]    = useState<Phase>('idle')
  const [error,    setError]    = useState<string | null>(null)
  const [result,   setResult]   = useState<VideoResult | null>(null)

  const credits      = CREDIT_TABLE[tier][duration]
  const isLoading    = phase === 'submitting' || phase === 'polling'
  const pollingRef   = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeoutRef   = useRef<ReturnType<typeof setTimeout>  | null>(null)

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
    // Safety cutoff after 10 minutes
    timeoutRef.current = setTimeout(() => {
      stopPolling()
      setError('La generación tardó demasiado. Revisá tu galería en unos minutos.')
      setPhase('error')
    }, 600_000)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isLoading || !prompt.trim()) return
    setError(null)
    setResult(null)
    setPhase('submitting')
    try {
      const res  = await fetch('/api/generate-video', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt:       prompt.trim() + (STYLE_CATEGORIES.flatMap(c => c.presets as ReadonlyArray<{ label: string; suffix: string }>).find(p => p.label === style)?.suffix ?? ''),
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
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Generar video</h1>
        <p className="text-muted-foreground mt-1">
          Describí la escena y la IA lo convierte en video.
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Prompt tips accordion */}
            <div className="rounded-lg border border-border/60 bg-muted/20 overflow-hidden">
              <button
                type="button"
                onClick={() => setHintOpen(o => !o)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-muted/30"
              >
                <span className="text-sm font-medium text-muted-foreground">
                  💡 Cómo escribir un buen prompt
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground/60 transition-transform duration-200',
                    hintOpen && 'rotate-180'
                  )}
                />
              </button>

              {hintOpen && (
                <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border/40">
                  <ul className="space-y-1.5">
                    {PROMPT_TIPS.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <span className="shrink-0 mt-px">{tip.ok ? '✅' : '❌'}</span>
                        <span>{tip.text}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                      Ejemplos rápidos
                    </p>
                    <div className="space-y-1.5">
                      {PROMPT_EXAMPLES.map(example => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => setPrompt(example)}
                          className="w-full rounded-md border border-border/50 bg-card px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent/40 hover:text-foreground"
                        >
                          &ldquo;{example}&rdquo;
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Prompt */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Prompt</label>
              <Textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Ej: Un atardecer en la playa con olas suaves y gaviotas volando, estilo cinematográfico..."
                className="min-h-28 resize-none"
                disabled={isLoading}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground text-right">{prompt.length} / 500</p>
            </div>

            {/* Style presets */}
            <div className="space-y-3">
              <label className="text-sm font-medium">
                Estilo <span className="text-muted-foreground font-normal">(opcional)</span>
              </label>
              {STYLE_CATEGORIES.map(({ category, presets }) => (
                <div key={category} className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {presets.map(preset => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setStyle(style === preset.label ? null : preset.label)}
                        disabled={isLoading}
                        className={cn(
                          'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
                          style === preset.label
                            ? 'border-primary bg-accent text-accent-foreground'
                            : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Model */}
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
                        Video AI {m === 'standard' ? 'Standard' : 'Pro'}
                      </span>
                      {m === 'pro' && (
                        <Badge variant="default" className="text-[10px] px-1.5 h-4">PRO</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {m === 'standard'
                        ? 'Rápido, ideal para prototipos'
                        : 'Mayor detalle y calidad visual'}
                    </p>
                    <p className="text-xs font-semibold text-primary mt-2">
                      {CREDIT_TABLE[m][duration]} créditos / video
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration + Aspect in a row */}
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
              <Button type="submit" disabled={isLoading || !prompt.trim()} size="lg">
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

      {/* Generating loader */}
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
