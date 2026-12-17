import fs from 'node:fs';
import path from 'node:path';
import type { Anomalia } from '../../shared/api';
import { ANOMALIE_DIR } from './job';

/** I PDF di `<output>\ANOMALIE` con il motivo scritto in LOG_ANOMALIE.txt (l'ultima riga di quel file vince). Cartella assente = nessuna. */
export function leggiAnomalie(output: string): Anomalia[] {
  const dir = path.join(output, ANOMALIE_DIR);
  let nomi: string[] = [];
  try {
    nomi = fs.readdirSync(dir).filter((n) => n.toLowerCase().endsWith('.pdf'));
  } catch {
    return [];
  }
  const motivi = new Map<string, string>();
  try {
    for (const riga of fs.readFileSync(path.join(output, 'LOG_ANOMALIE.txt'), 'utf8').split(/\r?\n/)) {
      const m = /^[^;]*;([^;]*);(.*)$/.exec(riga);
      if (m) motivi.set(m[1].toLowerCase(), m[2]);
    }
  } catch {
    /* senza log il motivo resta vuoto */
  }
  return nomi.sort().map((file) => {
    const percorso = path.join(dir, file);
    // la copia puo' chiamarsi `<nome>_1.pdf` se il nome c'era gia': il motivo e' quello del nome originale
    const originale = file.replace(/_\d+(\.pdf)$/i, '$1');
    let dimensione = 0;
    try {
      dimensione = fs.statSync(percorso).size;
    } catch {
      /* sparito fra l'elenco e la misura */
    }
    return { file, percorso, motivo: motivi.get(file.toLowerCase()) ?? motivi.get(originale.toLowerCase()) ?? '', dimensione };
  });
}

/** Un'anteprima si fa solo su un PDF dentro la cartella ANOMALIE di una delle cartelle di output note: la finestra non legge file a piacere. */
export function anteprimaPermessa(file: string, outputs: string[]): boolean {
  if (typeof file !== 'string' || !file.toLowerCase().endsWith('.pdf') || !path.isAbsolute(file)) return false;
  const f = path.resolve(file).toLowerCase();
  return outputs.some((o) => o && f.startsWith(path.resolve(o, ANOMALIE_DIR).toLowerCase() + path.sep));
}
