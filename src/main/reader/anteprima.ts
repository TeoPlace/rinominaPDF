import fs from 'node:fs';

/**
 * Le prime pagine di un PDF come immagini PNG (data URL) per l'anteprima nella finestra: pdf.js + @napi-rs/canvas, gli stessi
 * del fallback di lettura, ma a bassa risoluzione. Solo lettura.
 */
export async function anteprimaPdf(pdf: string, pagine = 2, larghezza = 760): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const { createCanvas } = await import('@napi-rs/canvas');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(pdf)), useSystemFonts: true, verbosity: 0 }).promise;
  const out: string[] = [];
  try {
    for (let i = 1; i <= Math.min(pagine, doc.numPages); i++) {
      const page = await doc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: larghezza / base.width });
      const canvas = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx as never, viewport: vp, canvas: canvas as never }).promise;
      out.push('data:image/png;base64,' + canvas.toBuffer('image/png').toString('base64'));
      page.cleanup();
    }
  } finally {
    await doc.destroy();
  }
  return out;
}
