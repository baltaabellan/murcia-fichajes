'use client';

import { Shield } from 'lucide-react';
import type { ReactNode } from 'react';

const NOMBRES_POSICION: Record<number, string> = {
  1: 'Portero',
  2: 'Defensa',
  3: 'Mediocentro',
  4: 'Delantero',
};

const COLOR_POSICION: Record<number, string> = {
  1: '#fbbf24',
  2: '#60a5fa',
  3: '#4ade80',
  4: '#e84855',
};

export function Header() {
  return (
    <div style={{ textAlign: 'center', marginBottom: 28 }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 18px',
          borderRadius: 999,
          background: 'rgba(180, 30, 40, 0.15)',
          border: '1px solid rgba(180, 30, 40, 0.4)',
          marginBottom: 12,
        }}
      >
        <Shield size={18} color="#e84855" />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#e84855', letterSpacing: 0.5 }}>
          REAL MURCIA CF · TEMPORADA 2026-27
        </span>
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: -0.5 }}>
        Mercado de Fichajes
      </h1>
    </div>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 18,
        padding: 22,
        marginBottom: 18,
      }}
    >
      {children}
    </div>
  );
}

export function PosicionBadge({ posicion }: { posicion: number }) {
  return (
    <span style={{ color: COLOR_POSICION[posicion] }}>{NOMBRES_POSICION[posicion]}</span>
  );
}

export const primaryButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  background: '#e84855',
  color: 'white',
  border: 'none',
  borderRadius: 12,
  padding: '13px 24px',
  fontSize: 15,
  fontWeight: 700,
};

export const secondaryButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  background: 'rgba(255,255,255,0.08)',
  color: 'var(--color-text)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 12,
  padding: '11px 20px',
  fontSize: 14,
  fontWeight: 600,
};

export function posicionColor(pos: number) {
  return COLOR_POSICION[pos] ?? '#8b95a5';
}

export { NOMBRES_POSICION };
