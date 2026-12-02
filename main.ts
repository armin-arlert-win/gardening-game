// Golden Trowel — a make.fun gardening game entry (Node 22, stdlib only).
//
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, vanilla
// canvas, no library, no network). This program hands it in: it copies
// game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, using the vendored
// make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, or a
// path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path
  // with the cap it is over, and exit 1. The grader keeps a run's output
  // from you, so a local run is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

function refusalReport(root, dir, limits, firstError) {
  const lines = [];
  lines.push(`dossier refused: ${firstError.message}`);
  lines.push(...collectRefusals(root, dir, limits));
  return lines.join('\n');
}

function collectRefusals(root, dir, limits) {
  const found = [];
  const base = join(root, dir);
  if (!existsSync(base)) {
    found.push(`dossier: ${dir}/ is missing`);
    return found;
  }
  let count = 0;
  let bytes = 0;
  const stack = [base];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
        continue;
      }
      count += 1;
      const size = lstatSync(full).size;
      bytes += size;
      const rel = full.slice(base.length + 1);
      if (Buffer.byteLength(rel, 'utf8') > limits.game_path_max_bytes) {
        found.push(`dossier cap: game/${rel} path over ${limits.game_path_max_bytes} bytes`);
      }
    }
  }
  if (count > limits.game_max_files) {
    found.push(`dossier cap: game has ${count} files, over ${limits.game_max_files}`);
  }
  if (bytes > limits.game_max_bytes) {
    found.push(`dossier cap: game is ${bytes} bytes, over ${limits.game_max_bytes}`);
  }
  const indexPath = join(base, 'index.html');
  if (existsSync(indexPath) && lstatSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
    found.push(`dossier cap: game/index.html over ${INDEX_HTML_MAX_BYTES} bytes`);
  }
  const shotsDir = join(root, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length > limits.screenshots.max) {
      found.push(`dossier cap: ${shots.length} screenshots, over ${limits.screenshots.max}`);
    }
    if (shots.length > DOSSIER_MAX_IMAGES) {
      found.push(`dossier cap: ${shots.length} screenshots, over ${DOSSIER_MAX_IMAGES}`);
    }
    for (const name of shots) {
      const shotPath = join(shotsDir, name);
      const size = lstatSync(shotPath).size;
      if (size > limits.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${name} is ${size} bytes, over ${limits.screenshots.max_bytes}`);
      }
      const fd = openSync(shotPath, 'r');
      const head = Buffer.alloc(8);
      readSync(fd, head, 0, 8, 0);
      closeSync(fd);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      if (!isJpeg && !isPng) found.push(`dossier: screenshots/${name} is not a JPEG or PNG`);
    }
  }
  if (DOSSIER_MAX_BYTES < limits.text_max_bytes) {
    found.push('dossier cap: dossier byte budget below the text cap');
  }
  return found;
}
