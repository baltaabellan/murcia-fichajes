'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, TrendingUp, ArrowLeft } from 'lucide-react';
import { Card, Header, secondaryButtonStyle } from '@/components/ui/primitives';

interface FilaClasificacion {
  nombre: string;
  sistemaTactico: string;
  puntos: number;
  posicion: number | null;
  ascenso: boolean;
  fecha: string;
}

export default function ClasificacionPage() {
  const router = useRouter();
  const [partidas, setPartidas] = useState<FilaClasificacion[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/clasificacion', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: { partidas: FilaClasificacion[] }) => {
        setPartidas(data.partidas ?? []);
        setCargando(false);
      });
  }, []);

  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
      <Header />

      <Card>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 4px' }}>
          <Trophy size={20} /> Clasificación General
        </h2>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: '0 0 16px' }}>
          Todas las partidas jugadas, ordenadas por puntos conseguidos en la temporada.
        </p>

        {cargando ? (
          <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>Cargando...</p>
        ) : partidas.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            Todavía no hay partidas jugadas.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {partidas.map((p, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: i < 3 ? 'rgba(232,72,85,0.08)' : 'rgba(255,255,255,0.03)',
                  borderRadius: 10,
                  padding: '10px 14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 13, color: 'var(--color-text-secondary)', width: 24 }}>
                    {i + 1}.
                  </span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{p.nombre}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
                      {p.sistemaTactico} · {p.posicion ? `${p.posicion}º` : '—'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {p.ascenso && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--color-success)',
                        background: 'rgba(74,222,128,0.12)',
                        padding: '3px 8px',
                        borderRadius: 999,
                      }}
                    >
                      <TrendingUp size={12} /> Ascendió
                    </span>
                  )}
                  <div style={{ fontSize: 16, fontWeight: 800 }}>{p.puntos} pts</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button style={secondaryButtonStyle} onClick={() => router.push('/')}>
            <ArrowLeft size={16} /> Volver al inicio
          </button>
        </div>
      </Card>
    </main>
  );
}
