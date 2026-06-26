import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** GET /api/plantilla — plantilla base actual del Murcia (8 jugadores) */
export async function GET() {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from('plantilla_base')
    .select('nombre, posicion, ca, cp, sueldo');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ plantilla: data });
}
