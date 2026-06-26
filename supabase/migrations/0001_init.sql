-- ============================================================
-- MURCIA FICHAJES - ESQUEMA INICIAL
-- ============================================================

-- Tabla de jugadores del mercado (candidatos para fichar)
create table if not exists candidatos (
  id bigint generated always as identity primary key,
  nombre text not null,
  club text,
  ciudad_nacimiento text,
  posicion smallint not null check (posicion between 1 and 4), -- 1=POR 2=DEF 3=MED 4=DEL
  edad smallint,
  ca smallint not null,              -- Calidad Actual (sobre 100)
  cp smallint not null,              -- Calidad Potencial (sobre 100)
  sueldo integer not null,           -- € anuales
  prob_exito numeric(5,4) not null,  -- 0-1, salida del modelo ML
  atributos jsonb,                   -- 5 atributos críticos de la posición
  cantera boolean default false,
  filial boolean default false,
  nivel_division smallint default 0, -- -1 abajo, 0 misma, 1 arriba
  proximidad_geografica boolean default false,
  created_at timestamptz default now()
);

create index if not exists idx_candidatos_posicion on candidatos(posicion);
create index if not exists idx_candidatos_sueldo on candidatos(sueldo);

-- Tabla de la plantilla base actual del Real Murcia (los 8 jugadores ya en el club)
create table if not exists plantilla_base (
  id bigint generated always as identity primary key,
  nombre text not null,
  posicion smallint not null check (posicion between 1 and 4),
  ca smallint not null,
  cp smallint not null,
  sueldo integer not null
);

-- Tabla de equipos rivales con su ELO (Primera RFEF, grupos 1 y 2)
create table if not exists elo_rivales (
  id bigint generated always as identity primary key,
  equipo text not null unique,
  elo numeric(6,1) not null,
  grupo smallint not null check (grupo in (1, 2))
);

-- Tabla de partidas guardadas (sesiones de draft + resultado de simulación)
create table if not exists partidas (
  id uuid default gen_random_uuid() primary key,
  sistema_tactico text,
  plantilla_final jsonb,         -- snapshot de los 23 jugadores elegidos
  presupuesto_restante integer,
  resultado jsonb,               -- resultado de la simulación (clasificación, ascenso, etc.)
  created_at timestamptz default now()
);

-- RLS: lectura pública de catálogos, sin escritura desde el cliente
alter table candidatos enable row level security;
alter table plantilla_base enable row level security;
alter table elo_rivales enable row level security;
alter table partidas enable row level security;

create policy "Lectura pública candidatos" on candidatos for select using (true);
create policy "Lectura pública plantilla_base" on plantilla_base for select using (true);
create policy "Lectura pública elo_rivales" on elo_rivales for select using (true);

create policy "Cualquiera puede crear partidas" on partidas for insert with check (true);
create policy "Lectura pública partidas" on partidas for select using (true);
