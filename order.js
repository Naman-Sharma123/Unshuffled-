import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2] ?? '/frames';

const files = readdirSync(dir)
  .filter(n => /\.(png|jpg|jpeg)$/i.test(n))
  .sort(); // deterministic input order

if (files.length === 0) process.exit(0);
if (files.length === 1) { console.log(files[0]); process.exit(0); }

// Thumbnail size cap — keeps memory and CPU bounded even on 4K source frames.
const MAX_DIM = 64;

async function loadGrey(path) {
  const img = sharp(path).greyscale();
  const meta = await img.metadata();
  const w = meta.width;
  const h = meta.height;
  const scale = Math.min(1, MAX_DIM / Math.max(w, h));
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));
  const { data } = await sharp(path)
    .greyscale()
    .resize(tw, th, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data; // Uint8Array of tw*th bytes
}

const buffers = await Promise.all(files.map(f => loadGrey(join(dir, f))));

// ──  Build N×N distance matrix (mean absolute pixel difference) ────────────
const N = files.length;
const dist = new Float32Array(N * N);

for (let i = 0; i < N; i++) {
  for (let j = i + 1; j < N; j++) {
    const a = buffers[i];
    const b = buffers[j];
    const len = Math.min(a.length, b.length);
    let sum = 0;
    for (let k = 0; k < len; k++) {
      sum += Math.abs(a[k] - b[k]);
    }
    const d = sum / len;
    dist[i * N + j] = d;
    dist[j * N + i] = d;
  }
}

// ── Greedy nearest-neighbour from every possible start, keep best path ────
function greedyPath(start) {
  const visited = new Uint8Array(N);
  const path = [start];
  visited[start] = 1;
  let totalCost = 0;

  for (let step = 1; step < N; step++) {
    const cur = path[path.length - 1];
    let bestJ = -1;
    let bestD = Infinity;
    for (let j = 0; j < N; j++) {
      if (!visited[j] && dist[cur * N + j] < bestD) {
        bestD = dist[cur * N + j];
        bestJ = j;
      }
    }
    visited[bestJ] = 1;
    path.push(bestJ);
    totalCost += bestD;
  }
  return { path, cost: totalCost };
}

// Try every frame as a start and keep the lowest-cost path.
// Also consider the reverse of each path (same edge cost, different direction).
// To break the direction tie we prefer the path whose first frame has the
// lower mean brightness — a weak but free signal (many videos begin darker).
function meanBrightness(idx) {
  const b = buffers[idx];
  let s = 0;
  for (let k = 0; k < b.length; k++) s += b[k];
  return s / b.length;
}

let best = null;
for (let start = 0; start < N; start++) {
  const result = greedyPath(start);
  // Compare forward vs reverse: same cost, choose by first-frame brightness.
  const fwd = result;
  const rev = { path: [...result.path].reverse(), cost: result.cost };
  const brightnessF = meanBrightness(fwd.path[0]);
  const brightnessR = meanBrightness(rev.path[0]);
  // Prefer whichever start is darker (lower brightness = more likely a beginning)
  const candidate = brightnessF <= brightnessR ? fwd : rev;

  if (!best || candidate.cost < best.cost ||
      (candidate.cost === best.cost &&
       meanBrightness(candidate.path[0]) < meanBrightness(best.path[0]))) {
    best = candidate;
  }
}

// ──  Output ────────────────────────────────────────────────────────────────
for (const idx of best.path) {
  console.log(files[idx]);
}
