# MAXPOW VISUAI

SaaS de generación de video con IA. Genera videos increíbles en segundos.

## Requisitos

- [Node.js](https://nodejs.org/) versión 18 o superior

## Cómo correr el proyecto

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local

# 3. Correr en modo desarrollo
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

## Estructura del proyecto

```
videoforge/
├── app/              # Páginas y layouts (Next.js App Router)
├── components/       # Componentes React reutilizables
│   ├── ui/           # Componentes base (shadcn/ui)
│   └── layout/       # Header, Footer, Sidebar
├── hooks/            # Custom hooks de React
├── lib/              # Utilidades y configuraciones
└── types/            # Tipos TypeScript compartidos
```

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 14 (App Router) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS |
| Componentes UI | shadcn/ui |
| Autenticación | Clerk *(próximamente)* |
| Base de datos | PostgreSQL + Prisma *(próximamente)* |
| Pagos | Stripe *(próximamente)* |

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo en localhost:3000 |
| `npm run build` | Compilar para producción |
| `npm run lint` | Revisar errores de código |
