export type Posicion = 1 | 2 | 3 | 4; // 1=POR 2=DEF 3=MED 4=DEL

export interface Candidato {
  id?: number;
  nombre: string;
  club: string | null;
  liga: string | null;
  ciudad_nacimiento: string | null;
  posicion: Posicion;
  edad: number | null;
  ca: number;
  cp: number;
  sueldo: number;
  prob_exito: number;
  atributos: Record<string, number>;
}

export interface JugadorPlantilla {
  nombre: string;
  posicion: Posicion;
  ca: number;
  cp: number;
  sueldo: number;
  club?: string | null;
  ciudadNacimiento?: string | null;
  probExito?: number;
  goles?: number; // acumulado durante la simulación de temporada
}

export interface EquipoRival {
  equipo: string;
  elo: number;
  grupo: 1 | 2;
}

export type SistemaTactico = '4-3-3' | '4-4-2' | '4-5-1' | '5-3-2';

export interface Goleador {
  nombre: string;
  goles: number;
}

export interface JornadaResultado {
  jornada: number;
  rival: string;
  esLocal: boolean;
  golesMurcia: number;
  golesRival: number;
  goleadores: Goleador[]; // quién marcó por el Murcia en este partido
  puntosMurcia: number; // 0, 1 o 3 obtenidos en este partido
  eloMurciaTrasPartido: number;
  clasificacionGrupo2: { equipo: string; puntos: number }[]; // tras esta jornada
}

export interface ResultadoSimulacion {
  posicionMurcia: number;
  puntos: number;
  golesFavor: number;
  golesContra: number;
  eloInicial: number;
  eloFinal: number;
  ascenso: boolean;
  detalle: string;
  clasificacionGrupo2: { equipo: string; puntos: number }[];
  jornadas: JornadaResultado[];
  maximosGoleadores: Goleador[]; // ranking final de la plantilla
}
