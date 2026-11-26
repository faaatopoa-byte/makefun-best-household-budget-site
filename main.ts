// DompetKeluarga — program penyerahan entri lomba make.fun
// best-household-budget-site-20261126-1457. Tugasnya satu: mengambil app/
// dan screenshots/ dari repo ini, menaruh salinannya di direktori keluaran,
// lalu menulis dossier.json di sana memakai buildDossier dari
// vendor/makefun-frontend.ts. File vendor tidak disentuh, karena gate
// menghitung ulang dossier dari salinan yang sama dan membandingkan isinya
// byte demi byte.
//
// Cara menjalankan dari root repo:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Kalau MAKEFUN_OUTPUT_DIR tidak diset (seperti di dalam grader), keluaran
// jatuh ke /output. Dua kali jalan harus menulis byte yang sama persis.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Angka batas ini mengikuti gate: text_max_bytes yang menentukan isi
// dossier, selebihnya hanya menolak entri yang memang sudah melanggar batas
// (screenshot lebih dari 4, satu file di atas 256 KiB, app/ di atas 993 file
// atau 16 MiB).
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216
  })
);
