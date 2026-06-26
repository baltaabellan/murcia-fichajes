import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * GET /api/candidatos?posicion=2&presupuesto=300000&excluir=Nombre1,Nombre2
 * Devuelve 4 candidatos aleatorios de esa posición dentro del presupuesto,
 * excluyendo nombres ya fichados en la partida.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const posicion = Number(searchParams.get('posicion'));
  const presupuesto = Number(searchParams.get('presupuesto'));
  const excluir = (searchParams.get('excluir') ?? '')
    .split(',')
    .filter(Boolean);

  if (!posicion || !presupuesto) {
    return NextResponse.json(
      { error: 'Parámetros posicion y presupuesto son obligatorios' },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();

  let query = supabase
    .from('candidatos')
    .select('nombre, club, liga, ciudad_nacimiento, posicion, edad, ca, cp, sueldo, prob_exito, atributos')
    .eq('posicion', posicion)
    .lte('sueldo', presupuesto);

  if (excluir.length > 0) {
    query = query.not('nombre', 'in', `(${excluir.map((n) => `"${n}"`).join(',')})`);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ candidatos: [] });
  }

  // Muestreo ponderado por (Calidad + Potencial): los jugadores con mejor
  // nota tienen más probabilidad de salir, pero sigue siendo azar — no es
  // determinista, así que candidatos modestos también pueden aparecer.
  const elegidos = muestreoPonderado(data, 4, (c) => Math.pow(c.ca + c.cp, 2.5));

  return NextResponse.json({ candidatos: elegidos });
}

/** Selecciona `n` elementos sin reemplazo de `items`, con probabilidad
 *  proporcional al peso que devuelve `pesoFn` para cada uno. */
function muestreoPonderado<T>(items: T[], n: number, pesoFn: (item: T) => number): T[] {
  const pool = [...items];
  const elegidos: T[] = [];

  for (let i = 0; i < n && pool.length > 0; i++) {
    const pesos = pool.map((item) => Math.max(1, pesoFn(item)));
    const pesoTotal = pesos.reduce((a, b) => a + b, 0);

    let r = Math.random() * pesoTotal;
    let idxElegido = pool.length - 1;
    for (let j = 0; j < pool.length; j++) {
      r -= pesos[j];
      if (r <= 0) {
        idxElegido = j;
        break;
      }
    }

    elegidos.push(pool[idxElegido]);
    pool.splice(idxElegido, 1);
  }

  return elegidos;
}
