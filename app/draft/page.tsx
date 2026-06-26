'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, ChevronRight } from 'lucide-react';
import { useDraft } from '@/lib/draft-context';
import { SISTEMAS_TACTICOS } from '@/lib/simulacion';
import type { Candidato } from '@/lib/types';
import { Card, Header, NOMBRES_POSICION, posicionColor, primaryButtonStyle } from '@/components/ui/primitives';

const ORDEN_POSICIONES = [1, 2, 3, 4];

export default function DraftPage() {
  const router = useRouter();
  const {
    sistemaTactico,
    plantilla,
    presupuesto,
    necesidades,
    ficharJugador,
  } = useDraft();

  const [posicionActual, setPosicionActual] = useState<number | null>(null);
  const [candidatosRonda, setCandidatosRonda] = useState<Candidato[]>([]);
  const [cargando, setCargando] = useState(false);

  const totalRestante = Object.values(necesidades).reduce((a, b) => a + b, 0);
  const fichados = plantilla.filter((p, i) => i >= 8); // los primeros 8 son la base

  async function elegirPosicion(pos: number) {
    if (necesidades[pos] <= 0) return;
    setCargando(true);

    const yaFichados = fichados.map((f) => f.nombre).join(',');
    const res = await fetch(
      `/api/candidatos?posicion=${pos}&presupuesto=${presupuesto}&excluir=${encodeURIComponent(yaFichados)}`
    );
    const data: { candidatos: Candidato[] } = await res.json();

    if (data.candidatos.length === 0) {
      alert('No hay candidatos disponibles dentro de tu presupuesto para esta posición.');
      setCargando(false);
      return;
    }

    setCandidatosRonda(data.candidatos);
    setPosicionActual(pos);
    setCargando(false);
  }

  function elegirJugador(c: Candidato) {
    ficharJugador(
      {
        nombre: c.nombre,
        posicion: c.posicion,
        ca: c.ca,
        cp: c.cp,
        sueldo: c.sueldo,
        club: c.club,
        ciudadNacimiento: c.ciudad_nacimiento,
        probExito: c.prob_exito,
      },
      c.posicion
    );
    setPosicionActual(null);
    setCandidatosRonda([]);
  }

  if (!sistemaTactico) {
    router.push('/');
    return null;
  }

  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
      <Header />

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Sistema táctico</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {SISTEMAS_TACTICOS[sistemaTactico].nombre}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Presupuesto restante</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-success)' }}>
              {presupuesto.toLocaleString('es-ES')}€
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Fichajes pendientes</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{totalRestante}</div>
          </div>
        </div>
      </Card>

      {totalRestante === 0 ? (
        <Card>
          <div style={{ textAlign: 'center', padding: 20 }}>
            <Trophy size={40} color="var(--color-success)" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>¡Plantilla completa!</div>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 18 }}>
              Has fichado a los 15 jugadores. Listo para simular.
            </div>
            <button style={primaryButtonStyle} onClick={() => router.push('/resumen')}>
              Ver resumen <ChevronRight size={16} />
            </button>
          </div>
        </Card>
      ) : !posicionActual ? (
        <Card>
          <h2 style={{ margin: '0 0 12px' }}>¿Qué posición quieres fichar?</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
            }}
          >
            {ORDEN_POSICIONES.map((pos) => {
              const restantes = necesidades[pos];
              const disabled = restantes <= 0 || cargando;
              return (
                <button
                  key={pos}
                  disabled={disabled}
                  onClick={() => elegirPosicion(pos)}
                  style={{
                    background: disabled ? 'rgba(255,255,255,0.02)' : `${posicionColor(pos)}18`,
                    border: `1px solid ${disabled ? 'rgba(255,255,255,0.06)' : posicionColor(pos)}`,
                    borderRadius: 14,
                    padding: 18,
                    opacity: disabled ? 0.4 : 1,
                    color: 'var(--color-text)',
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{NOMBRES_POSICION[pos]}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    {restantes > 0 ? `${restantes} por fichar` : 'Completo'}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      ) : (
        <Card>
          <h2 style={{ margin: '0 0 12px' }}>Elige tu {NOMBRES_POSICION[posicionActual].toLowerCase()}</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {candidatosRonda.map((c, i) => (
              <button
                key={i}
                onClick={() => elegirJugador(c)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '14px 16px',
                  color: 'var(--color-text)',
                  textAlign: 'left',
                  gap: 12,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{c.nombre}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                    {c.club ? `${c.club}${c.liga ? ` (${c.liga})` : ''}` : 'Libre'} · {c.edad} años · Calidad {c.ca} / Potencial {c.cp}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 1 }}>
                    Nacido en {c.ciudad_nacimiento ?? 'Desconocido'}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {Object.entries(c.atributos).map(([attr, val]) => (
                      <span
                        key={attr}
                        style={{
                          fontSize: 10,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: 'rgba(255,255,255,0.06)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {attr} <strong style={{ color: 'var(--color-text)' }}>{val}</strong>
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-success)' }}>
                  {c.sueldo.toLocaleString('es-ES')}€
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {fichados.length > 0 && (
        <Card>
          <h2 style={{ margin: '0 0 10px' }}>Fichajes realizados ({fichados.length})</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {fichados.map((f, i) => (
              <div
                key={i}
                style={{
                  fontSize: 12,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: `${posicionColor(f.posicion)}18`,
                  border: `1px solid ${posicionColor(f.posicion)}40`,
                }}
              >
                {f.nombre}
              </div>
            ))}
          </div>
        </Card>
      )}
    </main>
  );
}
