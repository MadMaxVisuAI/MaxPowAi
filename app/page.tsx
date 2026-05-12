import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { PLAN_METADATA, PACK_METADATA } from '@/lib/plans'
import {
  Zap, Video, Download, Palette, Clock, Shield,
  CheckCircle2, ArrowRight, Sparkles, Play, Package,
} from 'lucide-react'

// ─── Data ───────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Sparkles,
    title: 'IA de última generación',
    description: 'Powered by Kling AI v1.6 — uno de los modelos de video más avanzados del mundo.',
  },
  {
    icon: Palette,
    title: 'Estilos y presets',
    description: 'Elegí entre docenas de estilos: cinematográfico, luxury, TikTok, corporativo y más.',
  },
  {
    icon: Clock,
    title: 'Listo en segundos',
    description: 'Tu video se genera en 30–90 segundos. Sin esperas largas, sin colas interminables.',
  },
  {
    icon: Video,
    title: 'Múltiples formatos',
    description: 'Generá en 16:9, 9:16 o 1:1. Perfecto para YouTube, Reels, TikTok y más.',
  },
  {
    icon: Download,
    title: 'Descarga en alta calidad',
    description: 'Descargá tus videos en alta definición listos para publicar en cualquier plataforma.',
  },
  {
    icon: Shield,
    title: 'Créditos sin vencimiento',
    description: 'Los créditos que comprás nunca vencen. Usálos cuando quieras, sin presiones.',
  },
] as const

const USE_CASES = [
  { label: 'Reels / TikTok', description: 'Contenido viral para redes sociales' },
  { label: 'Publicidad', description: 'Spots y campañas de marketing' },
  { label: 'Lanzamientos', description: 'Presentaciones de producto impactantes' },
  { label: 'Corporativo', description: 'Contenido profesional y empresarial' },
  { label: 'YouTube', description: 'Intros y banners animados' },
  { label: 'E-commerce', description: 'Videos de producto para tiendas online' },
]

const STEPS = [
  { step: '01', title: 'Escribí tu prompt', description: 'Describí la escena en texto, elegí el estilo y el formato que necesitás.' },
  { step: '02', title: 'La IA genera el video', description: 'Nuestro motor de IA convierte tu descripción en un video en 30–90 segundos.' },
  { step: '03', title: 'Descargá y publicá', description: 'Descargá en alta calidad y publicá directamente en tus redes sociales.' },
]

// ─── Sections ────────────────────────────────────────────────────────────────

function Navbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.06] bg-background/80 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg bg-primary flex items-center justify-center">
              <Video className="size-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-sm tracking-tight">MateoVisuAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">Cómo funciona</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Precios</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
            >
              Iniciar sesión
            </Link>
            <Link
              href="/signup"
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
            >
              Empezar gratis
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="relative flex flex-col items-center justify-center min-h-screen px-4 pt-14 text-center overflow-hidden">
      {/* ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="size-[600px] rounded-full bg-primary/20 blur-[120px] opacity-50" />
      </div>

      {/* grid overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        <Badge variant="outline" className="border-primary/40 text-primary bg-primary/10 gap-1.5 px-3 py-1">
          <Sparkles className="size-3" />
          Powered by Kling AI v1.6
        </Badge>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.05] text-balance">
          Videos de IA para{' '}
          <span
            className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent"
          >
            tus redes sociales
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto text-balance leading-relaxed">
          Convertí cualquier idea en un video impresionante en segundos.
          Sin experiencia en edición. Sin software. Solo escribí, generá y publicá.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-12 px-8 text-base gap-2 rounded-xl shadow-lg shadow-primary/30'
            )}
          >
            Empezar gratis
            <ArrowRight className="size-4" />
          </Link>
          <a
            href="#how-it-works"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'h-12 px-8 text-base gap-2 rounded-xl'
            )}
          >
            <Play className="size-4" />
            Cómo funciona
          </a>
        </div>

        <p className="text-xs text-muted-foreground">
          30 créditos gratis al registrarte · Sin tarjeta de crédito
        </p>
      </div>

      {/* fake video preview card */}
      <div className="relative z-10 mt-16 mx-auto w-full max-w-3xl">
        <div className="rounded-2xl border border-white/[0.08] bg-card/60 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-black/20">
            <div className="flex gap-1.5">
              <div className="size-2.5 rounded-full bg-red-500/70" />
              <div className="size-2.5 rounded-full bg-yellow-500/70" />
              <div className="size-2.5 rounded-full bg-green-500/70" />
            </div>
            <div className="flex-1 mx-4 h-5 rounded-md bg-white/[0.05] flex items-center px-3">
              <span className="text-[10px] text-muted-foreground/50">mateovisu.ai/app/generate</span>
            </div>
          </div>
          <div className="aspect-video bg-gradient-to-br from-violet-950/60 via-purple-950/40 to-background flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="size-16 rounded-2xl border border-primary/30 bg-primary/10 flex items-center justify-center mx-auto">
                <Video className="size-8 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">Preview del generador de video</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function UseCases() {
  return (
    <section className="py-16 border-y border-white/[0.04] bg-white/[0.01]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground/50 mb-8">
          Para todo tipo de contenido
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {USE_CASES.map(({ label, description }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center gap-1.5 p-4 rounded-xl border border-white/[0.06] bg-card/30 hover:bg-card/60 transition-colors"
            >
              <span className="text-sm font-semibold">{label}</span>
              <span className="text-[11px] text-muted-foreground leading-tight">{description}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Todo lo que necesitás para crear
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Una plataforma completa para generar videos profesionales con IA, sin fricción.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group p-6 rounded-2xl border border-white/[0.07] bg-card/40 hover:bg-card/80 hover:border-primary/20 transition-all duration-300"
            >
              <div className="size-10 rounded-xl border border-primary/20 bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Icon className="size-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4 sm:px-6 bg-white/[0.01] border-y border-white/[0.04]">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Cómo funciona
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Tres pasos simples para pasar de una idea a un video publicable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map(({ step, title, description }, i) => (
            <div key={step} className="relative flex flex-col items-start">
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-5 left-[calc(50%+20px)] right-0 h-px bg-gradient-to-r from-primary/30 to-transparent" />
              )}
              <div className="size-10 rounded-xl border border-primary/30 bg-primary/10 flex items-center justify-center mb-4 shrink-0">
                <span className="text-xs font-bold text-primary">{step}</span>
              </div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Precios simples y transparentes
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Pagá solo por lo que usás. Sin sorpresas ni compromisos anuales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* Free */}
          <div className="flex flex-col p-6 rounded-2xl border border-white/[0.07] bg-card/40">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                {PLAN_METADATA.free.name}
              </p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-extrabold">{PLAN_METADATA.free.price}</span>
                <span className="text-muted-foreground text-sm">para siempre</span>
              </div>
              <p className="text-xs text-muted-foreground">{PLAN_METADATA.free.credits} créditos de bienvenida</p>
            </div>
            <ul className="space-y-2.5 flex-1 mb-6">
              {PLAN_METADATA.free.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="size-3.5 text-muted-foreground/40 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className={cn(buttonVariants({ variant: 'outline' }), 'w-full rounded-xl')}
            >
              Empezar gratis
            </Link>
          </div>

          {/* Pro */}
          <div className="flex flex-col p-6 rounded-2xl border border-white/[0.07] bg-card/40">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                {PLAN_METADATA.pro.name}
              </p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-extrabold">{PLAN_METADATA.pro.price}</span>
                <span className="text-muted-foreground text-sm">/ mes</span>
              </div>
              <p className="text-xs text-muted-foreground">{PLAN_METADATA.pro.credits} créditos cada mes</p>
            </div>
            <ul className="space-y-2.5 flex-1 mb-6">
              {PLAN_METADATA.pro.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="size-3.5 text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup?plan=pro"
              className={cn(buttonVariants({ variant: 'default' }), 'w-full rounded-xl')}
            >
              Empezar con Pro
            </Link>
          </div>

          {/* Max — highlighted */}
          <div className="relative flex flex-col p-6 rounded-2xl border border-primary/40 bg-primary/5">
            <div className="absolute -top-3 inset-x-0 flex justify-center">
              <Badge className="bg-primary text-primary-foreground text-[11px] px-3 shadow-lg shadow-primary/30">
                Más popular
              </Badge>
            </div>
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                {PLAN_METADATA.max.name}
              </p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-extrabold">{PLAN_METADATA.max.price}</span>
                <span className="text-muted-foreground text-sm">/ mes</span>
              </div>
              <p className="text-xs text-muted-foreground">{PLAN_METADATA.max.credits} créditos cada mes</p>
            </div>
            <ul className="space-y-2.5 flex-1 mb-6">
              {PLAN_METADATA.max.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="size-3.5 text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup?plan=max"
              className={cn(
                buttonVariants({ variant: 'default' }),
                'w-full rounded-xl shadow-lg shadow-primary/25'
              )}
            >
              Empezar con Max
            </Link>
          </div>
        </div>

        {/* Credit pack */}
        <div className="rounded-2xl border border-white/[0.07] bg-card/30 p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="size-10 rounded-xl border border-white/[0.08] bg-card flex items-center justify-center shrink-0">
                <Package className="size-5 text-muted-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-semibold text-sm">{PACK_METADATA.name}</p>
                  <Badge variant="outline" className="text-[10px] px-2 py-0">Sin suscripción</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{PACK_METADATA.description}</p>
                <div className="flex items-center gap-1.5 mt-1.5 text-sm">
                  <Zap className="size-3.5 text-primary" />
                  <span className="font-semibold">+{PACK_METADATA.credits} créditos</span>
                  <span className="text-muted-foreground">por {PACK_METADATA.price}</span>
                </div>
              </div>
            </div>
            <Link
              href="/signup"
              className={cn(buttonVariants({ variant: 'outline' }), 'shrink-0 rounded-xl')}
            >
              Comprar pack
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="py-24 px-4 sm:px-6 relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="size-[500px] rounded-full bg-primary/15 blur-[100px] opacity-60" />
      </div>
      <div className="relative z-10 mx-auto max-w-2xl text-center space-y-6">
        <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          Empezá a crear videos{' '}
          <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            hoy mismo
          </span>
        </h2>
        <p className="text-muted-foreground text-lg max-w-lg mx-auto">
          Registrate gratis y recibí 30 créditos para generar tus primeros videos con IA.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-12 px-8 text-base rounded-xl gap-2 shadow-lg shadow-primary/30'
            )}
          >
            Empezar gratis — es gratis
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <p className="text-xs text-muted-foreground">
          Sin tarjeta de crédito · 30 créditos incluidos · Cancela cuando quieras
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-primary flex items-center justify-center">
            <Video className="size-3 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold">MateoVisuAI</span>
        </div>
        <div className="flex items-center gap-6 text-xs text-muted-foreground">
          <Link href="/pricing" className="hover:text-foreground transition-colors">Precios</Link>
          <Link href="/login" className="hover:text-foreground transition-colors">Iniciar sesión</Link>
          <Link href="/signup" className="hover:text-foreground transition-colors">Registrarse</Link>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} MateoVisuAI. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <UseCases />
        <Features />
        <HowItWorks />
        <Pricing />
        <CTA />
      </main>
      <Footer />
    </>
  )
}
