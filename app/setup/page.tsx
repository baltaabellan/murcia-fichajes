'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Users, Wallet, Swords } from 'lucide-react';
import { useDraft } from '@/lib/draft-context';
import { SISTEMAS_TACTICOS } from '@/lib/simulacion';
import type { JugadorPlantilla, SistemaTactico } from '@/lib/types';
import { Card, Header, PosicionBadge } from '@/components/ui/primitives';

const NOMBRES_POSICION: Record<number, string> = {
  1: 'Portero',
  2: 'Defensa',
  3: 'Mediocentro',
  4: 'Delantero',
};

export default function SetupPage() {
  const router = useRouter();
  const { nombreJugador, plantilla, presupuesto, setPlantillaBase, setSistemaTactico } = useDraft();
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!nombreJugador) {
      router.push('/');
      return;
    }
    fetch('/api/plantilla')
      .then((r) => r.json())
      .then((data: { plantilla: JugadorPlantilla[] }) => {
        setPlantillaBase(data.plantilla);
        setCargando(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreJugador]);

  function elegirSistema(sistema: SistemaTactico) {
    setSistemaTactico(sistema);
    router.push('/draft');
  }

  if (cargando) {
    return (
      <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          Cargando plantilla...
        </p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
      <Header />

      <div style={{ textAlign: 'center', marginTop: -16, marginBottom: 20, fontSize: 14, color: 'var(--color-text-secondary)' }}>
        Jugando como <strong style={{ color: 'var(--color-text)' }}>{nombreJugador}</strong>
      </div>

      <Card>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px' }}>
          <Users size={20} /> Plantilla actual ({plantilla.length})
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 8,
          }}
        >
          {plantilla.map((p, i) => (
            <div
              key={i}
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 10,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600 }}>{p.nombre}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                <PosicionBadge posicion={p.posicion} /> · Calidad {p.ca}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 8px' }}>
          <Wallet size={20} /> Presupuesto de fichajes
        </h2>
        <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--color-success)' }}>
          {presupuesto.toLocaleString('es-ES')}€
        </div>
        <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
          Disponible para 15 nuevos fichajes (23 en plantilla final)
        </div>
      </Card>

      <Card>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px' }}>
          <Swords size={20} /> Elige tu sistema táctico
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
          }}
        >
          {Object.entries(SISTEMAS_TACTICOS).map(([key, sistema]) => (
            <button
              key={key}
              onClick={() => elegirSistema(key as SistemaTactico)}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 14,
                padding: 18,
                textAlign: 'left',
                color: 'var(--color-text)',
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
                {sistema.nombre}
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                {sistema.desc}
              </div>
            </button>
          ))}
        </div>
      </Card>
    </main>
  );
}
