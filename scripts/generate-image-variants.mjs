// Smaller WebP copies of the site's photos, so a phone is not sent a 1,600 px
// file for a 170 px card. Runs from `prebuild` and `predev`.
//
// For every JPEG, PNG and WebP under public/images this writes
//   public/img-r/640/images/<path>.webp  and  public/img-r/1080/images/<path>.webp
// lib/responsive-image.ts builds the srcset from the photo's address alone, with
// the same rule as SAFE below, so there is no manifest to keep in step: a photo
// added or replaced under public/images gets its copies at the next build.
//
// Nothing is upscaled: a photo narrower than a width is re-encoded at its own
// size. The copies are build output (public/img-r is not in git). A copy is
// rewritten only when its photo is newer, so a second run costs a second.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { cpus } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export const WIDTHS = [640, 1080];
const QUALITY = 72;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "public/images");
const out = join(root, "public/img-r");

/** The addresses lib/responsive-image.ts gives a srcset. Keep the two in step. */
export const SAFE = /^\/images\/[A-Za-z0-9/_.-]+\.(?:jpe?g|png|webp)$/i;

function files(dir, found = []) {
  if (!existsSync(dir)) return found;
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, found);
    else found.push(path);
  }
  return found;
}

const started = Date.now();
const wanted = new Set();
const jobs = [];
for (const file of files(source)) {
  const src = "/" + relative(join(root, "public"), file).split("\\").join("/");
  if (!SAFE.test(src)) continue;
  const targets = WIDTHS.map((w) => join(out, String(w), src.slice(1) + ".webp"));
  for (const t of targets) wanted.add(t);
  const changed = statSync(file).mtimeMs;
  if (targets.some((t) => !existsSync(t) || statSync(t).mtimeMs < changed)) jobs.push({ file, targets });
}

// Copies of photos that were removed.
let removed = 0;
for (const file of files(out)) if (!wanted.has(file)) { rmSync(file); removed++; }

let next = 0, written = 0;
async function worker() {
  for (let job; (job = jobs[next++]); ) {
    const { width } = await sharp(job.file).metadata();
    let previous = null; // the copy at the narrower width, when it already is the whole photo
    for (const [i, w] of WIDTHS.entries()) {
      const target = job.targets[i];
      mkdirSync(dirname(target), { recursive: true });
      if (previous && width <= WIDTHS[i - 1]) copyFileSync(previous, target);
      else await sharp(job.file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(target);
      previous = target; written++;
    }
  }
}
await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, worker));
console.log(`image variants: ${wanted.size / WIDTHS.length} photos, ${written} copies written, ${removed} removed in ${((Date.now() - started) / 1000).toFixed(1)}s`);
