// Senja Strikers — Liga Pantai Senja: hand-in program (Node 22, standard library only).
// Copies the static game/ and screenshots/ folders beside this file into the output
// directory and writes dossier.json there with the vendored make.fun library, exactly
// as the grader expects. Runs must be deterministic: the same repo bytes always
// produce the same output bytes.
// Local run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';
const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const dossierBytes = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
console.log('senja-strikers: wrote game/, screenshots/ and dossier.json to ' + outDir);
