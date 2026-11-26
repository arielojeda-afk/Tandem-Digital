// Tiempos de la partida: 80 minutos más 3,5 por persona (tabla «La partida paso a paso»).

export interface StepDef {
  index: number;       // 0 apertura … 7
  guide: string | null;
  title: string;
  short: string;
  base: number;        // minutos fijos
  perPerson: number;   // minutos por persona
  writesIn: string;    // dónde queda
}

export const STEPS: StepDef[] = [
  { index: 0, guide: null, title: 'Apertura', short: 'Apertura', base: 5, perPerson: 0, writesIn: '—' },
  { index: 1, guide: 'G1', title: 'Definir el objetivo', short: 'Objetivo', base: 15, perPerson: 0, writesIn: 'Ficha de juego' },
  { index: 2, guide: 'G2', title: 'Identificar el impacto', short: 'Impacto', base: 10, perPerson: 0, writesIn: 'Ficha de juego' },
  { index: 3, guide: 'G3', title: 'Expresar expectativas', short: 'Expectativas', base: 5, perPerson: 1, writesIn: 'Ficha individual' },
  { index: 4, guide: 'G4', title: 'Alinear expectativas', short: 'Mapa', base: 15, perPerson: 1, writesIn: 'Ficha de juego' },
  { index: 5, guide: 'G5', title: 'Definir funciones', short: 'Funciones', base: 10, perPerson: 1, writesIn: 'Las dos fichas' },
  { index: 6, guide: 'G6', title: 'Fijar no negociables', short: 'No negociables', base: 10, perPerson: 0, writesIn: 'Las dos fichas' },
  { index: 7, guide: 'G7', title: 'Registrar los acuerdos', short: 'Acuerdos', base: 10, perPerson: 0.5, writesIn: 'Las dos fichas' }
];

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const FINISHED_STEP = 8;
export const UNBLOCK_MAX_MS = 5 * 60_000;   // Cinco dedos: 5 minutos como máximo
export const OBJECTION_MS = 60_000;         // 1 minuto para la objeción

export const stepMinutes = (step: number, people: number) => {
  const s = STEPS[step];
  return s ? s.base + s.perPerson * people : 0;
};

export const stepMs = (step: number, people: number) => Math.round(stepMinutes(step, people) * 60_000);

/** Duración estimada exacta: 80 + 3,5 × personas. */
export const totalMinutesExact = (people: number) => STEPS.reduce((acc, s) => acc + s.base + s.perPerson * people, 0);

/** Duración redondeada como en la tabla del documento (91 min con 3, 115 con 10). */
export const totalMinutes = (people: number) => Math.round(totalMinutesExact(people));

export const formatClock = (ms: number) => {
  const neg = ms < 0;
  const t = Math.floor(Math.abs(ms) / 1000);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const core = h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return (neg ? '+' : '') + core;
};

export const formatMinutes = (min: number) => {
  const whole = Math.floor(min);
  const half = Math.abs(min - whole - 0.5) < 1e-9;
  if (half) return `${whole},5 min`;
  return `${Math.round(min)} min`;
};
