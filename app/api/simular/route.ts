import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';
import { calcularEloMurcia, simularLigaCompleta } from '@/lib/simulacion';
import type { JugadorPlantilla, SistemaTactico } from '@/lib/types';

/**
 * POST /api/simular
 * body: { plantilla: JugadorPlantilla[], sistemaTactico: SistemaTactico }
 * Calcula el ELO del Murcia con la plantilla elegida, simula la liga
 * (Grupo 2, 38 jornadas) y resuelve el playoff cruzado si corresponde.
 * Guarda la partida en la tabla `partidas` para histórico.
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const plantilla: JugadorPlantilla[] = body.plantilla;
  const sistemaTactico: SistemaTactico = body.sistemaTactico;
  const nombreJugador: string = body.nombreJugador ?? 'Anónimo';

  if (!plantilla || !sistemaTactico) {
    return NextResponse.json(
      { error: 'plantilla y sistemaTactico son obligatorios' },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  const { data: eloRivales, error } = await supabase
    .from('elo_rivales')
    .select('equipo, elo, grupo');

  if (error || !eloRivales) {
    return NextResponse.json(
      { error: error?.message ?? 'No se pudo cargar ELO de rivales' },
      { status: 500 }
    );
  }

  const eloMurcia = calcularEloMurcia(plantilla, sistemaTactico);
  const resultado = simularLigaCompleta(
    eloMurcia,
    eloRivales as { equipo: string; elo: number; grupo: 1 | 2 }[],
    plantilla
  );

  // Histórico (no bloqueante: si falla el insert, igualmente devolvemos el resultado)
  const presupuestoRestante =
    3_500_000 - plantilla.reduce((sum, j) => sum + j.sueldo, 0);

  await supabase.from('partidas').insert({
    nombre_jugador: nombreJugador,
    sistema_tactico: sistemaTactico,
    plantilla_final: plantilla,
    presupuesto_restante: presupuestoRestante,
    resultado,
  });

  return NextResponse.json({ resultado });
}
