import type { Elaborazione, JobForm, LogLine } from './rules';

/** Canali IPC e forme dei messaggi fra il processo principale e l'interfaccia. Prefisso `rp:` (quello `teo:` e' del kit). */
export const CH = {
  state: 'rp:state',
  pickFolder: 'rp:pick-folder',
  start: 'rp:start',
  stop: 'rp:stop',
  clearHistory: 'rp:clear-history',
  openFolder: 'rp:open-folder',
  anomalie: 'rp:anomalie',
  anteprima: 'rp:anteprima',
  // eventi
  evHistory: 'rp:ev-history',
  evStarted: 'rp:ev-started',
  evProgress: 'rp:ev-progress',
  evLog: 'rp:ev-log',
  evFinished: 'rp:ev-finished'
} as const;

export interface Progress {
  done: number;
  total: number;
  ok: number;
  unread: number;
  /** PDF messi in ANOMALIE (fronte mancante) */
  anomalies: number;
  errors: number;
  /** cosa ha in mano ogni lavoratore: «worker-1» → nome del file */
  workers: { name: string; file: string }[];
  /** risorse del PC, per il registro */
  cpu: number;
  memoryUsedMb: number;
  memoryTotalMb: number;
  threads: number;
  aborting: boolean;
}

export interface AppState {
  history: Elaborazione[];
  readerVersion: string;
  controlDir: string;
  /** l'elaborazione in corso, se c'e' */
  running: { elaborazione: Elaborazione; progress: Progress; log: LogLine[] } | null;
}

/** Un PDF messo in `<output>\\ANOMALIE`: il nome, il percorso della copia e perche'. */
export interface Anomalia {
  file: string;
  percorso: string;
  motivo: string;
  dimensione: number;
}

export type StartResult = { ok: true } | { ok: false; error: string };
export type { JobForm };
