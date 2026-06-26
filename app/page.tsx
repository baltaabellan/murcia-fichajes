'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Trophy } from 'lucide-react';
import { useDraft } from '@/lib/draft-context';
import { Card, Header, primaryButtonStyle, secondaryButtonStyle } from '@/components/ui/primitives';

export default function NombreJugadorPage() {
  const router = useRouter();
  const { setNombreJugador } = useDraft();
  const [nombre, setNombre] = useState('');

  function empezar() {
    const limpio = nombre.trim();
    if (!limpio) return;
    setNombreJugador(limpio);
    router.push('/setup');
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: '24px 16px' }}>
      <Header />

      <Card>
        <h2 style={{ margin: '0 0 12px' }}>¿Cómo te llamas?</h2>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: '0 0 16px' }}>
          Usa siempre el mismo nombre para que tus partidas se acumulen en la clasificación.
        </p>
        <input
          autoFocus
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && empezar()}
          placeholder="Tu nombre"
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.15)',
            background: 'rgba(255,255,255,0.05)',
            color: 'var(--color-text)',
            fontSize: 15,
            marginBottom: 16,
            boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button style={primaryButtonStyle} onClick={empezar} disabled={!nombre.trim()}>
            Empezar <ChevronRight size={16} />
          </button>
          <button style={secondaryButtonStyle} onClick={() => router.push('/clasificacion')}>
            <Trophy size={16} /> Ver clasificación
          </button>
        </div>
      </Card>
    </main>
  );
}
