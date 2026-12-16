// Twin Tides — hand-in program (Node 22, standard library only).
//
// The game lives beside this file: game/ holds the static browser game
// (index.html plus ES modules, every scene painted in code, no network),
// screenshots/ holds the maker's renders. This program copies both into
// the output directory and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's: at most 4 screenshots of 256 KiB, a game tree
// of at most 993 entries / 48 MiB, paths under 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('Twin Tides: game/, screenshots/ and dossier.json written to', outputDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Twin Tides: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
