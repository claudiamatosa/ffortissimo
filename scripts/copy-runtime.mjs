// The pitch model loads its weights by relative path, so it is served as plain files.
import { cpSync, mkdirSync } from 'node:fs';

cpSync('node_modules/@spotify/basic-pitch/model', 'public/runtime/basic-pitch', { recursive: true });

// Text recognition, for headings above the music in pictures: its worker, the cores for browsers with and without
// SIMD (only the LSTM ones, as the English data below is LSTM only), and that data, all from the pinned packages.
const TESSERACT = 'public/runtime/tesseract';
mkdirSync(TESSERACT, { recursive: true });
cpSync('node_modules/tesseract.js/dist/worker.min.js', `${TESSERACT}/worker.min.js`);
for (const core of ['tesseract-core-lstm', 'tesseract-core-simd-lstm', 'tesseract-core-relaxedsimd-lstm'])
  cpSync(`node_modules/tesseract.js-core/${core}.wasm.js`, `${TESSERACT}/${core}.wasm.js`);
cpSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', `${TESSERACT}/eng.traineddata.gz`);
