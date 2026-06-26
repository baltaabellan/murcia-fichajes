import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** GET /api/clasificacion — todas las partidas, ordenadas por puntos descendente */
export async function GET() {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from('partidas')
    .select('nombre_jugador, sistema_tactico, resultado, created_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const filas = (data ?? []).map((p) => ({
    nombre: p.nombre_jugador ?? 'Anónimo',
    sistemaTactico: p.sistema_tactico,
    puntos: p.resultado?.puntos ?? 0,
    posicion: p.resultado?.posicionMurcia ?? null,
    ascenso: p.resultado?.ascenso ?? false,
    fecha: p.created_at,
  }));

  filas.sort((a, b) => b.puntos - a.puntos);

  return NextResponse.json({ partidas: filas });
}
