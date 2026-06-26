import { createClient } from '@supabase/supabase-js';

// Cliente para componentes/rutas de servidor: usa la service role key,
// solo debe importarse desde código que corre en el servidor (API routes, server components).
export function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno.');
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}

// Cliente para componentes de cliente ('use client'): usa la clave anónima pública.
export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, anonKey);
}
