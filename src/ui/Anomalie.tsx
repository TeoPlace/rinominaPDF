import { useCallback, useEffect, useState } from 'react';
import { getTeo } from '@teoplace/kit/ui';
import { IconEye, IconFolderOpen, IconRefresh } from '@tabler/icons-react';
import { CH, type Anomalia } from '../shared/api';

const invoke = <T,>(channel: string, ...args: unknown[]) => getTeo().invoke<T>(channel, ...args);
const kb = (n: number) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');

/**
 * I PDF messi in `<output>\ANOMALIE`: fronte mancante con un esito che prevede due barcode. L'elenco si rilegge dal disco (anche a
 * elaborazione in corso, quando `conteggio` cambia) e ogni voce ha l'anteprima delle prime due pagine.
 */
export function Anomalie({ output, conteggio }: { output: string; conteggio: number }) {
  const [lista, setLista] = useState<Anomalia[]>([]);
  const [anteprima, setAnteprima] = useState<{ file: string; motivo: string; pagine: string[] | null; errore: string } | null>(null);
  const carica = useCallback(() => {
    invoke<Anomalia[]>(CH.anomalie, output).then(setLista).catch(() => setLista([]));
  }, [output]);
  useEffect(carica, [carica, conteggio]);

  const apri = async (a: Anomalia) => {
    setAnteprima({ file: a.file, motivo: a.motivo, pagine: null, errore: '' });
    try {
      const pagine = await invoke<string[]>(CH.anteprima, a.percorso);
      setAnteprima({ file: a.file, motivo: a.motivo, pagine, errore: '' });
    } catch (e) {
      setAnteprima({ file: a.file, motivo: a.motivo, pagine: [], errore: String((e as Error)?.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '') });
    }
  };

  if (!lista.length) return null;
  return (
    <div className="rp-anomalie">
      <div className="rp-an-head">
        <b>Anomalie ({lista.length})</b>
        <span className="teo-muted">PDF senza il barcode del fronte: non rinominati, copiati nella cartella ANOMALIE dell'output.</span>
        <span className="rp-spacer" />
        <button className="teo-btn" onClick={carica} title="Rilegge la cartella"><IconRefresh size={14} /></button>
        <button className="teo-btn" onClick={() => invoke(CH.openFolder, output.replace(/[\\/]+$/, '') + '\\ANOMALIE')}><IconFolderOpen size={14} /> Apri cartella</button>
      </div>
      <ul className="rp-an-list">
        {lista.map((a) => (
          <li key={a.percorso}>
            <div className="rp-an-row">
              <span className="rp-an-name" title={a.percorso}>{a.file}</span>
              <span className="teo-muted">{kb(a.dimensione)}</span>
              <button className="teo-btn" onClick={() => apri(a)}><IconEye size={14} /> Anteprima</button>
            </div>
            {a.motivo && <div className="teo-muted rp-an-motivo">{a.motivo}</div>}
          </li>
        ))}
      </ul>
      {anteprima && (
        <div className="rp-veil" onClick={() => setAnteprima(null)}>
          <div className="rp-dialog rp-an-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>{anteprima.file}</h3>
            {anteprima.motivo && <div className="teo-muted">{anteprima.motivo}</div>}
            <div className="rp-an-pages">
              {anteprima.pagine === null && <div className="teo-muted">Preparo l'anteprima…</div>}
              {anteprima.errore && <div className="rp-error">{anteprima.errore}</div>}
              {anteprima.pagine?.map((src, i) => <img key={i} src={src} alt={`Pagina ${i + 1}`} />)}
            </div>
            <div className="rp-actions"><button className="teo-btn primary" onClick={() => setAnteprima(null)}>Chiudi</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
