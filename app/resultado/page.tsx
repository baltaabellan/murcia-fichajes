'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TrendingUp, TrendingDown, RotateCcw, FastForward, Trophy } from 'lucide-react';
import { useDraft } from '@/lib/draft-context';
import { Card, Header, secondaryButtonStyle } from '@/components/ui/primitives';
import type { JornadaResultado } from '@/lib/types';

const MS_POR_JORNADA = 900;

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 12, textAlign: 'center' }}>
      <div style={{ fontSize: 20, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2 }}>{label}</div>
    </div>
  );
}

function JornadaCard({ j }: { j: JornadaResultado }) {
  const marcador = j.esLocal ? `${j.golesMurcia} - ${j.golesRival}` : `${j.golesRival} - ${j.golesMurcia}`;
  const rivalLabel = j.esLocal ? `Real Murcia vs ${j.rival}` : `${j.rival} vs Real Murcia`;
  const colorResultado =
    j.puntosMurcia === 3 ? 'var(--color-success)' : j.puntosMurcia === 1 ? '#fbbf24' : 'var(--color-danger)';

  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.04)',
        borderRadius: 12,
        padding: '14px 16px',
        marginBottom: 8,
        borderLeft: `3px solid ${colorResultado}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>
          Jornada {j.jornada} · {rivalLabel}
        </div>
        <div style={{ fontSize: 16, fontWeight: 800 }}>{marcador}</div>
      </div>
      {j.goleadores.length > 0 && (
        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 6 }}>
          ⚽{' '}
          {j.goleadores.map((g) => `${g.nombre}${g.goles > 1 ? ` (${g.goles})` : ''}`).join(', ')}
        </div>
      )}
    </div>
  );
}

export default function ResultadoPage() {
  const router = useRouter();
  const { resultado, reiniciar } = useDraft();

  const [jornadaVisible, setJornadaVisible] = useState(0);
  const [reproduccionRapida, setReproduccionRapida] = useState(false);

  const jornadas = resultado?.jornadas ?? [];
  const reproductionTerminada = jornadaVisible >= jornadas.length;

  useEffect(() => {
    if (!resultado || reproductionTerminada) return;
    const delay = reproduccionRapida ? 80 : MS_POR_JORNADA;
    const timer = setTimeout(() => setJornadaVisible((v) => v + 1), delay);
    return () => clearTimeout(timer);
  }, [resultado, jornadaVisible, reproductionTerminada, reproduccionRapida]);

  if (!resultado) {
    return (
      <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
        <Header />
        <Card>
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div
              style={{
                width: 48,
                height: 48,
                border: '4px solid rgba(232,72,85,0.2)',
                borderTop: '4px solid #e84855',
                borderRadius: '50%',
                margin: '0 auto 20px',
                animation: 'spin 1s linear infinite',
              }}
            />
            <div style={{ fontSize: 16, fontWeight: 600 }}>Calculando la temporada...</div>
          </div>
        </Card>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </main>
    );
  }

  const jornadasMostradas = jornadas.slice(0, jornadaVisible);
  const ultimaJornada = jornadasMostradas[jornadasMostradas.length - 1];
  const clasifEnVivo = ultimaJornada?.clasificacionGrupo2 ?? [];

  function nuevaTemporada() {
    reiniciar();
    router.push('/');
  }

  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
      <Header />

      {!reproductionTerminada && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              Jornada {jornadaVisible} de {jornadas.length}
            </div>
            <button
              style={secondaryButtonStyle}
              onClick={() => setReproduccionRapida(true)}
              disabled={reproduccionRapida}
            >
              <FastForward size={14} /> Avanzar rápido
            </button>
          </div>
        </Card>
      )}

      {reproductionTerminada && (
        <div
          style={{
            background: resultado.ascenso
              ? 'linear-gradient(135deg, rgba(74,222,128,0.15), rgba(74,222,128,0.05))'
              : 'linear-gradient(135deg, rgba(232,72,85,0.15), rgba(232,72,85,0.05))',
            border: `1px solid ${resultado.ascenso ? 'rgba(74,222,128,0.4)' : 'rgba(232,72,85,0.4)'}`,
            borderRadius: 18,
            padding: 22,
            marginBottom: 18,
            textAlign: 'center',
          }}
        >
          {resultado.ascenso ? (
            <TrendingUp size={48} color="var(--color-success)" />
          ) : (
            <TrendingDown size={48} color="var(--color-danger)" />
          )}
          <div
            style={{
              fontSize: 26,
              fontWeight: 800,
              marginTop: 12,
              color: resultado.ascenso ? 'var(--color-success)' : 'var(--color-danger)',
            }}
          >
            {resultado.ascenso ? '¡ASCENSO LOGRADO!' : 'NO HAY ASCENSO'}
          </div>
          <div style={{ fontSize: 14, color: '#c5cdd8', marginTop: 6 }}>{resultado.detalle}</div>
        </div>
      )}

      <Card>
        <h2 style={{ margin: '0 0 12px' }}>
          {reproductionTerminada ? 'Resumen de Temporada' : 'En directo'}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
            gap: 12,
          }}
        >
          <StatBox
            label="Posición"
            value={
              clasifEnVivo.length
                ? `${clasifEnVivo.findIndex((e) => e.equipo === 'Real Murcia') + 1}º`
                : '—'
            }
          />
          <StatBox
            label="Puntos"
            value={clasifEnVivo.find((e) => e.equipo === 'Real Murcia')?.puntos ?? 0}
          />
          <StatBox
            label="Goles a favor"
            value={jornadasMostradas.reduce((s, j) => s + j.golesMurcia, 0)}
          />
          <StatBox
            label="Goles en contra"
            value={jornadasMostradas.reduce((s, j) => s + j.golesRival, 0)}
          />
          {reproductionTerminada && (
            <>
              <StatBox label="ELO inicial" value={Math.round(resultado.eloInicial)} />
              <StatBox label="ELO final" value={Math.round(resultado.eloFinal)} />
            </>
          )}
        </div>
      </Card>

      <Card>
        <h2 style={{ margin: '0 0 12px' }}>Partidos</h2>
        <div style={{ display: 'flex', flexDirection: 'column-reverse' }}>
          {jornadasMostradas.map((j) => (
            <JornadaCard key={j.jornada} j={j} />
          ))}
        </div>
      </Card>

      {clasifEnVivo.length > 0 && (
        <Card>
          <h2 style={{ margin: '0 0 12px' }}>Clasificación Grupo 2</h2>
          {clasifEnVivo.map((eq, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 8,
                marginBottom: 4,
                background: eq.equipo === 'Real Murcia' ? 'rgba(232,72,85,0.15)' : 'transparent',
                fontWeight: eq.equipo === 'Real Murcia' ? 700 : 400,
                fontSize: 13,
              }}
            >
              <span>
                {i + 1}. {eq.equipo}
              </span>
              <span>{eq.puntos} pts</span>
            </div>
          ))}
        </Card>
      )}

      {reproductionTerminada && resultado.maximosGoleadores.length > 0 && (
        <Card>
          <h2 style={{ margin: '0 0 12px' }}>Máximos Goleadores · Real Murcia</h2>
          {resultado.maximosGoleadores.map((g, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 8,
                marginBottom: 4,
                fontSize: 13,
              }}
            >
              <span>
                {i + 1}. {g.nombre}
              </span>
              <span style={{ fontWeight: 700 }}>{g.goles} goles</span>
            </div>
          ))}
        </Card>
      )}

      {reproductionTerminada && (
        <div style={{ textAlign: 'center', marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button style={secondaryButtonStyle} onClick={nuevaTemporada}>
            <RotateCcw size={16} /> Nueva Temporada
          </button>
          <button style={secondaryButtonStyle} onClick={() => router.push('/clasificacion')}>
            <Trophy size={16} /> Ver Clasificación
          </button>
        </div>
      )}
    </main>
  );
}
