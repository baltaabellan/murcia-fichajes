import type {
  JugadorPlantilla,
  EquipoRival,
  SistemaTactico,
  ResultadoSimulacion,
  JornadaResultado,
  Goleador,
} from './types';

const ELO_BASE_MURCIA = 1450;
const K_FACTOR = 20;

export const SISTEMAS_TACTICOS: Record<
  SistemaTactico,
  { nombre: string; bonus: Record<number, number>; desc: string }
> = {
  '4-3-3': { nombre: '4-3-3', bonus: { 1: 1.0, 2: 1.0, 3: 1.02, 4: 1.08 }, desc: 'Potencia el ataque' },
  '4-4-2': { nombre: '4-4-2', bonus: { 1: 1.0, 2: 1.05, 3: 1.05, 4: 1.0 }, desc: 'Equilibrio total' },
  '4-5-1': { nombre: '4-5-1', bonus: { 1: 1.0, 2: 1.03, 3: 1.1, 4: 0.97 }, desc: 'Control del medio' },
  '5-3-2': { nombre: '5-3-2', bonus: { 1: 1.0, 2: 1.1, 3: 1.0, 4: 1.02 }, desc: 'Solidez defensiva' },
};

function poisson(lambda: number): number {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

/** ELO del Murcia: combina calidad de cada jugador, su prob. de éxito como
 *  fichaje (multiplicador determinista, no muestreo) y el bonus del sistema táctico. */
export function calcularEloMurcia(
  plantilla: JugadorPlantilla[],
  sistema: SistemaTactico
): number {
  let elo = ELO_BASE_MURCIA;
  const bonusPorPosicion = SISTEMAS_TACTICOS[sistema].bonus;

  for (const jugador of plantilla) {
    const ratingNorm = (jugador.ca + jugador.cp) / 2; // ya en escala 0-100
    const probExito = jugador.probExito ?? 0.5; // jugadores ya en plantilla = 0.5
    const multiplicadorExito = 0.92 + probExito * 0.13;
    const bonusTactico = bonusPorPosicion[jugador.posicion] ?? 1.0;

    const ratingReal = ratingNorm * multiplicadorExito * bonusTactico;
    elo += (ratingReal - 50) * 1.1;
  }

  return elo;
}

function simularGoles(eloPropio: number, eloRival: number) {
  const pVictoria = 1 / (1 + Math.pow(10, (eloRival - eloPropio) / 400));
  const lambdaPropio = Math.max(0.3, pVictoria * 2.3);
  const lambdaRival = Math.max(0.3, (1 - pVictoria) * 1.9);
  return { golesPropio: poisson(lambdaPropio), golesRival: poisson(lambdaRival) };
}

/** Reparte los goles del Murcia en un partido entre jugadores de campo
 *  (todos menos el portero), de forma proporcional a su (CA+CP)/2. */
function repartirGoleadores(plantilla: JugadorPlantilla[], goles: number): Goleador[] {
  if (goles === 0) return [];

  const elegibles = plantilla.filter((j) => j.posicion !== 1);
  if (elegibles.length === 0) return [];

  const pesos = elegibles.map((j) => Math.max(1, (j.ca + j.cp) / 2));
  const pesoTotal = pesos.reduce((a, b) => a + b, 0);

  const conteo: Record<string, number> = {};
  for (let i = 0; i < goles; i++) {
    let r = Math.random() * pesoTotal;
    let elegido = elegibles[elegibles.length - 1];
    for (let j = 0; j < elegibles.length; j++) {
      r -= pesos[j];
      if (r <= 0) {
        elegido = elegibles[j];
        break;
      }
    }
    conteo[elegido.nombre] = (conteo[elegido.nombre] ?? 0) + 1;
  }

  return Object.entries(conteo)
    .map(([nombre, goles]) => ({ nombre, goles }))
    .sort((a, b) => b.goles - a.goles);
}

interface EquipoSimulado {
  equipo: string;
  elo: number;
  puntos: number;
  esMurcia: boolean;
}

/** Genera un calendario round-robin ida y vuelta para N equipos.
 *  Devuelve un array de jornadas, cada una con sus pares [local, visitante]. */
function generarCalendarioRoundRobin(equiposNombres: string[]): [string, string][][] {
  const lista = [...equiposNombres];
  if (lista.length % 2 !== 0) lista.push('BYE');

  const n = lista.length;
  const jornadasIda: [string, string][][] = [];

  let rotacion = [...lista];
  for (let ronda = 0; ronda < n - 1; ronda++) {
    const partidos: [string, string][] = [];
    for (let i = 0; i < n / 2; i++) {
      const local = rotacion[i];
      const visitante = rotacion[n - 1 - i];
      if (local !== 'BYE' && visitante !== 'BYE') {
        partidos.push(ronda % 2 === 0 ? [local, visitante] : [visitante, local]);
      }
    }
    jornadasIda.push(partidos);

    const fijo = rotacion[0];
    const resto = rotacion.slice(1);
    resto.unshift(resto.pop()!);
    rotacion = [fijo, ...resto];
  }

  const jornadasVuelta = jornadasIda.map((jornada) =>
    jornada.map(([l, v]) => [v, l] as [string, string])
  );

  return [...jornadasIda, ...jornadasVuelta];
}

/**
 * Simula la liga completa del Grupo 2, partido a partido y jornada a jornada,
 * con un calendario round-robin real entre todos los equipos. Devuelve el
 * array de jornadas del Murcia (con goleadores y clasificación tras cada una)
 * para reproducirse en la UI con auto-avance, además del resumen final.
 */
export function simularLigaCompleta(
  eloMurciaInicial: number,
  eloRivales: EquipoRival[],
  plantillaMurcia: JugadorPlantilla[]
): ResultadoSimulacion {
  const grupo1 = eloRivales.filter((e) => e.grupo === 1);
  const grupo2 = eloRivales.filter((e) => e.grupo === 2);

  const equipos: EquipoSimulado[] = grupo2.map((e) => ({
    equipo: e.equipo,
    elo: e.equipo === 'Real Murcia' ? eloMurciaInicial : e.elo,
    puntos: 0,
    esMurcia: e.equipo === 'Real Murcia',
  }));

  const calendario = generarCalendarioRoundRobin(equipos.map((e) => e.equipo));

  const jornadas: JornadaResultado[] = [];
  const golesPorJugador: Record<string, number> = {};
  for (const j of plantillaMurcia) golesPorJugador[j.nombre] = 0;

  let golesFavorMurcia = 0;
  let golesContraMurcia = 0;

  calendario.forEach((partidosJornada, idxJornada) => {
    for (const [local, visitante] of partidosJornada) {
      const eqLocal = equipos.find((e) => e.equipo === local)!;
      const eqVisitante = equipos.find((e) => e.equipo === visitante)!;

      const { golesPropio: golesLocal, golesRival: golesVisitante } = simularGoles(
        eqLocal.elo,
        eqVisitante.elo
      );

      if (golesLocal > golesVisitante) {
        eqLocal.puntos += 3;
      } else if (golesLocal === golesVisitante) {
        eqLocal.puntos += 1;
        eqVisitante.puntos += 1;
      } else {
        eqVisitante.puntos += 3;
      }

      const pEsperadaLocal = 1 / (1 + Math.pow(10, (eqVisitante.elo - eqLocal.elo) / 400));
      const resultadoLocal = golesLocal > golesVisitante ? 1 : golesLocal === golesVisitante ? 0.5 : 0;
      eqLocal.elo += K_FACTOR * (resultadoLocal - pEsperadaLocal);
      eqVisitante.elo += K_FACTOR * ((1 - resultadoLocal) - (1 - pEsperadaLocal));

      if (eqLocal.esMurcia || eqVisitante.esMurcia) {
        const esLocal = eqLocal.esMurcia;
        const golesMurcia = esLocal ? golesLocal : golesVisitante;
        const golesRivalPartido = esLocal ? golesVisitante : golesLocal;
        const rival = esLocal ? visitante : local;
        const puntosMurcia =
          golesMurcia > golesRivalPartido ? 3 : golesMurcia === golesRivalPartido ? 1 : 0;

        const goleadores = repartirGoleadores(plantillaMurcia, golesMurcia);
        for (const g of goleadores) {
          golesPorJugador[g.nombre] = (golesPorJugador[g.nombre] ?? 0) + g.goles;
        }

        golesFavorMurcia += golesMurcia;
        golesContraMurcia += golesRivalPartido;

        const eloMurciaActual = equipos.find((e) => e.esMurcia)!.elo;
        const clasifTrasJornada = [...equipos]
          .sort((a, b) => b.puntos - a.puntos)
          .map((e) => ({ equipo: e.equipo, puntos: e.puntos }));

        jornadas.push({
          jornada: idxJornada + 1,
          rival,
          esLocal,
          golesMurcia,
          golesRival: golesRivalPartido,
          goleadores,
          puntosMurcia,
          eloMurciaTrasPartido: eloMurciaActual,
          clasificacionGrupo2: clasifTrasJornada,
        });
      }
    }
  });

  const clasifFinal = [...equipos]
    .sort((a, b) => b.puntos - a.puntos)
    .map((e) => ({ equipo: e.equipo, puntos: e.puntos }));

  const posicionMurcia = clasifFinal.findIndex((e) => e.equipo === 'Real Murcia') + 1;
  const eloFinalMurcia = equipos.find((e) => e.esMurcia)!.elo;
  const puntosMurciaFinal = equipos.find((e) => e.esMurcia)!.puntos;

  const clasifG1 = grupo1
    .map((e) => ({
      equipo: e.equipo,
      elo: e.elo,
      puntos: Math.round(45 + (e.elo - 1450) / 4 + (Math.random() * 20 - 10)),
    }))
    .sort((a, b) => b.puntos - a.puntos);

  let ascenso = false;
  let detalle = '';

  if (posicionMurcia === 1) {
    ascenso = true;
    detalle = '1º de Grupo 2 — ascenso directo';
  } else if (posicionMurcia >= 2 && posicionMurcia <= 5) {
    const idxRivalG1 = { 2: 4, 3: 3, 4: 2, 5: 1 }[posicionMurcia]!;
    const rival = clasifG1[idxRivalG1];
    const pVictoria = 1 / (1 + Math.pow(10, (rival.elo - eloFinalMurcia) / 400));
    const gana = Math.random() < pVictoria;
    ascenso = gana;
    detalle = `${posicionMurcia}º de Grupo 2 — playoff vs ${rival.equipo} (${gana ? 'ganado' : 'perdido'})`;
  } else {
    detalle = `${posicionMurcia}º de Grupo 2 — sin opción de ascenso`;
  }

  const maximosGoleadores = Object.entries(golesPorJugador)
    .map(([nombre, goles]) => ({ nombre, goles }))
    .filter((g) => g.goles > 0)
    .sort((a, b) => b.goles - a.goles);

  return {
    posicionMurcia,
    puntos: puntosMurciaFinal,
    golesFavor: golesFavorMurcia,
    golesContra: golesContraMurcia,
    eloInicial: eloMurciaInicial,
    eloFinal: eloFinalMurcia,
    ascenso,
    detalle,
    clasificacionGrupo2: clasifFinal,
    jornadas,
    maximosGoleadores,
  };
}
