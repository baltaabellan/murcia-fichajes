'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import type { JugadorPlantilla, SistemaTactico, ResultadoSimulacion } from './types';

const PRESUPUESTO_TOTAL = 3_500_000;

interface DraftState {
  nombreJugador: string;
  sistemaTactico: SistemaTactico | null;
  plantilla: JugadorPlantilla[];
  presupuesto: number;
  necesidades: Record<number, number>;
  resultado: ResultadoSimulacion | null;
  setNombreJugador: (n: string) => void;
  setSistemaTactico: (s: SistemaTactico) => void;
  setPlantillaBase: (jugadores: JugadorPlantilla[]) => void;
  ficharJugador: (jugador: JugadorPlantilla, posicion: number) => void;
  setResultado: (r: ResultadoSimulacion) => void;
  reiniciar: () => void;
}

const OBJETIVO_PLANTILLA = { 1: 2, 2: 9, 3: 6, 4: 6 }; // 23 total: PORT/DEF/MED/DEL

function calcularNecesidades(jugadoresActuales: JugadorPlantilla[]): Record<number, number> {
  const conteoActual: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const j of jugadoresActuales) {
    conteoActual[j.posicion] = (conteoActual[j.posicion] ?? 0) + 1;
  }
  return {
    1: Math.max(0, OBJETIVO_PLANTILLA[1] - conteoActual[1]),
    2: Math.max(0, OBJETIVO_PLANTILLA[2] - conteoActual[2]),
    3: Math.max(0, OBJETIVO_PLANTILLA[3] - conteoActual[3]),
    4: Math.max(0, OBJETIVO_PLANTILLA[4] - conteoActual[4]),
  };
}

const DraftContext = createContext<DraftState | null>(null);

export function DraftProvider({ children }: { children: ReactNode }) {
  const [nombreJugador, setNombreJugador] = useState('');
  const [sistemaTactico, setSistemaTactico] = useState<SistemaTactico | null>(null);
  const [plantilla, setPlantilla] = useState<JugadorPlantilla[]>([]);
  const [presupuesto, setPresupuesto] = useState(PRESUPUESTO_TOTAL);
  const [necesidades, setNecesidades] = useState<Record<number, number>>({
    1: 2,
    2: 9,
    3: 6,
    4: 6,
  });
  const [resultado, setResultado] = useState<ResultadoSimulacion | null>(null);

  function setPlantillaBase(jugadores: JugadorPlantilla[]) {
    setPlantilla(jugadores);
    const gastado = jugadores.reduce((sum, j) => sum + j.sueldo, 0);
    setPresupuesto(PRESUPUESTO_TOTAL - gastado);
    setNecesidades(calcularNecesidades(jugadores));
  }

  function ficharJugador(jugador: JugadorPlantilla, posicion: number) {
    setPlantilla((prev) => [...prev, jugador]);
    setPresupuesto((prev) => prev - jugador.sueldo);
    setNecesidades((prev) => ({ ...prev, [posicion]: prev[posicion] - 1 }));
  }

  function reiniciar() {
    setNombreJugador('');
    setSistemaTactico(null);
    setPlantilla([]);
    setPresupuesto(PRESUPUESTO_TOTAL);
    setNecesidades({ 1: 2, 2: 9, 3: 6, 4: 6 });
    setResultado(null);
  }

  return (
    <DraftContext.Provider
      value={{
        nombreJugador,
        sistemaTactico,
        plantilla,
        presupuesto,
        necesidades,
        resultado,
        setNombreJugador,
        setSistemaTactico,
        setPlantillaBase,
        ficharJugador,
        setResultado,
        reiniciar,
      }}
    >
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft() {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error('useDraft debe usarse dentro de DraftProvider');
  return ctx;
}
