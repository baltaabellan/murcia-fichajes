'use client';

import { useRouter } from 'next/navigation';
import { Trophy } from 'lucide-react';
import { useDraft } from '@/lib/draft-context';
import { SISTEMAS_TACTICOS } from '@/lib/simulacion';
import { Card, Header, NOMBRES_POSICION, primaryButtonStyle } from '@/components/ui/primitives';

const ORDEN_POSICIONES = [1, 2, 3, 4];

export default function ResumenPage() {
  const router = useRouter();
  const { nombreJugador, plantilla, presupuesto, sistemaTactico, setResultado } = useDraft();

  if (!sistemaTactico) {
    router.push('/');
    return null;
  }

  async function simular() {
    router.push('/resultado?simulando=1');

    const res = await fetch('/api/simular', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plantilla, sistemaTactico, nombreJugador }),
    });
    const data = await res.json();
    setResultado(data.resultado);

    router.replace('/resultado');
  }

  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
      <Header />

      <Card>
        <h2 style={{ margin: 0 }}>Plantilla final · {plantilla.length} jugadores</h2>
        <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
          Sistema: <strong style={{ color: 'var(--color-text)' }}>{SISTEMAS_TACTICOS[sistemaTactico].nombre}</strong>{' '}
          · Presupuesto sobrante:{' '}
          <strong style={{ color: 'var(--color-success)' }}>
            {presupuesto.toLocaleString('es-ES')}€
          </strong>
        </div>

        {ORDEN_POSICIONES.map((pos) => {
          const jugadores = plantilla.filter((j) => j.posicion === pos);
          return (
            <div key={pos} style={{ marginTop: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                {NOMBRES_POSICION[pos].toUpperCase()} ({jugadores.length})
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: 8,
                }}
              >
                {jugadores.map((j, i) => (
                  <div
                    key={i}
                    style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '10px 12px' }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{j.nombre}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                      Calidad {j.ca}{j.ciudadNacimiento ? ` · ${j.ciudadNacimiento}` : ''}
                      {j.club ? ` · ${j.club}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <button style={primaryButtonStyle} onClick={simular}>
            <Trophy size={18} /> Simular Temporada 2026-27
          </button>
        </div>
      </Card>
    </main>
  );
}
