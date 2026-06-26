# Real Murcia CF · Mercado de Fichajes

Draft interactivo de fichajes y simulación de la temporada 2026-27 en Primera RFEF (Grupo 2),
con un modelo de Machine Learning entrenado sobre el histórico real de fichajes del club.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Supabase** (Postgres) para candidatos, plantilla base, ELO de rivales y partidas
- **Vercel** para despliegue

## Estructura del proyecto

```
murcia-fichajes/
├── app/
│   ├── page.tsx              # Setup: plantilla base + elegir sistema táctico
│   ├── draft/page.tsx        # Rondas de fichaje por posición
│   ├── resumen/page.tsx      # Plantilla final antes de simular
│   ├── resultado/page.tsx    # Resultado de la simulación + clasificación
│   ├── api/
│   │   ├── candidatos/route.ts   # GET candidatos filtrados por posición/presupuesto
│   │   ├── plantilla/route.ts    # GET plantilla base del Murcia
│   │   └── simular/route.ts      # POST ejecuta la simulación de liga
│   ├── layout.tsx
│   └── globals.css
├── components/ui/
│   └── primitives.tsx         # Header, Card, badges, botones compartidos
├── lib/
│   ├── simulacion.ts          # ELO, partidos, temporada, playoffs
│   ├── draft-context.tsx      # Estado del draft (cliente)
│   ├── supabase.ts            # Clientes Supabase (server/browser)
│   └── types.ts
├── scripts/
│   ├── seed.ts                 # Sube los JSON a Supabase
│   ├── candidatos_completo.json
│   ├── plantilla_base.json
│   └── elo_rivales.json
└── supabase/migrations/
    └── 0001_init.sql           # Esquema de tablas
```

## 1. Crear el proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) → "New project"
2. Una vez creado, ve a **SQL Editor** y pega el contenido de `supabase/migrations/0001_init.sql` → Run
3. Ve a **Project Settings → API** y copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (¡secreta, no la subas a git!)

## 2. Configurar variables de entorno

```bash
cp .env.local.example .env.local
# Edita .env.local con tus valores de Supabase
```

## 3. Instalar dependencias y cargar datos

```bash
npm install
npm run seed   # sube los 1195 candidatos + plantilla base + ELO rivales a Supabase
```

## 4. Desarrollo local

```bash
npm run dev
# abre http://localhost:3000
```

## 5. Subir a GitHub

```bash
git init
git add .
git commit -m "Initial commit: Murcia fichajes draft + simulación"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/murcia-fichajes.git
git push -u origin main
```

## 6. Desplegar en Vercel

1. Ve a [vercel.com](https://vercel.com) → "Add New Project" → importa el repo de GitHub
2. En **Environment Variables**, añade las mismas 3 variables de `.env.local`
3. Deploy

Vercel detecta Next.js automáticamente, no necesitas configuración adicional.

## Notas sobre el modelo

- Los candidatos llevan precalculada `prob_exito` (salida de un RandomForest entrenado
  sobre 108 fichajes históricos reales del Real Murcia 2021-22 y 2025-26).
- Esa probabilidad se usa como **multiplicador determinista** del ELO (0.92–1.05), no como
  un sorteo de éxito/fracaso — así la varianza entre partidas viene de qué jugadores eliges
  y de los resultados de los partidos (Poisson), no de ruido aleatorio que cancelaría la
  señal del modelo.
- El sistema táctico aplica un bonus multiplicativo por posición al ELO (ver `SISTEMAS_TACTICOS`
  en `lib/simulacion.ts`).
