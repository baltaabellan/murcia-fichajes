/**
 * Script de seed: sube candidatos.json, plantilla_base.json y elo_rivales.json
 * a las tablas de Supabase. Ejecutar una sola vez tras crear el proyecto:
 *
 *   npm run seed
 *
 * Requiere las variables de entorno NEXT_PUBLIC_SUPABASE_URL y
 * SUPABASE_SERVICE_ROLE_KEY definidas en .env.local
 */
import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

// Carga .env.local desde la raíz del proyecto (donde se ejecuta `npm run seed`)
const envPath = path.resolve(process.cwd(), '.env.local');
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error(`No se pudo leer ${envPath}:`, result.error.message);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Buscando .env.local en:', envPath);
console.log('URL encontrada:', url ? 'sí' : 'no');
console.log('Service key encontrada:', serviceKey ? 'sí' : 'no');

if (!url || !serviceKey) {
  console.error('Faltan variables de entorno. Revisa .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

function readJson(filename: string) {
  const filePath = path.join(__dirname, filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

async function seedCandidatos() {
  const data = readJson('candidatos_completo.json');
  console.log(`Subiendo ${data.length} candidatos...`);

  // Insertar en lotes de 200 para no exceder límites de payload
  const BATCH = 200;
  for (let i = 0; i < data.length; i += BATCH) {
    const lote = data.slice(i, i + BATCH);
    const { error } = await supabase.from('candidatos').insert(lote);
    if (error) {
      console.error(`Error en lote ${i}-${i + BATCH}:`, error.message);
      process.exit(1);
    }
    console.log(`  Lote ${i}-${i + lote.length} insertado`);
  }
}

async function seedPlantillaBase() {
  const data = readJson('plantilla_base.json');
  console.log(`Subiendo ${data.length} jugadores de plantilla base...`);
  const { error } = await supabase.from('plantilla_base').insert(data);
  if (error) {
    console.error('Error subiendo plantilla_base:', error.message);
    process.exit(1);
  }
}

async function seedEloRivales() {
  const data = readJson('elo_rivales.json');
  console.log(`Subiendo ${data.length} equipos rivales...`);
  const { error } = await supabase.from('elo_rivales').insert(data);
  if (error) {
    console.error('Error subiendo elo_rivales:', error.message);
    process.exit(1);
  }
}

async function main() {
  console.log('Limpiando tablas existentes...');
  await supabase.from('candidatos').delete().neq('id', 0);
  await supabase.from('plantilla_base').delete().neq('id', 0);
  await supabase.from('elo_rivales').delete().neq('id', 0);

  await seedCandidatos();
  await seedPlantillaBase();
  await seedEloRivales();

  console.log('✓ Seed completado');
}

main();
