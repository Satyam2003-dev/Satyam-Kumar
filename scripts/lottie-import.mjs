// Copies extracted dotLottie animations into public/lottie as minified JSON.
// Usage: node scripts/lottie-import.mjs <folder holding x-<name>/ extracted .lottie archives> [name ...]
// Image frames are de-duplicated by content hash so the browser downloads each one once.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) throw new Error('Pass the folder that holds the extracted x-<name> directories');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'lottie');
mkdirSync(out, { recursive: true });

const walk = (p) => (statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => walk(join(p, f))) : [p]);
const keep = process.argv.length > 3 ? process.argv.slice(3) : ['hello', 'rio', 'toggle', 'trophy', 'mail-sent', 'scroll-down', 'lock', 'security'];

for (const name of keep) {
  const dir = join(src, `x-${name}`);
  const files = walk(dir);
  const animFile = files.find((f) => f.endsWith('.json') && !f.endsWith('manifest.json') && !/[\\/]s[\\/]/.test(f));
  const anim = JSON.parse(readFileSync(animFile, 'utf8'));
  if (!Array.isArray(anim.layers)) throw new Error(`${name}: not a Lottie animation`);
  // the light player ignores expressions; flag files that depend on them
  if (/"x":\s*"/.test(readFileSync(animFile, 'utf8'))) console.warn(`${name}: uses expressions (they will not run)`);

  delete anim.meta; // tool/author metadata is not needed at runtime
  const images = (anim.assets || []).filter((a) => a.p);
  if (images.length) {
    const imgOut = join(out, name);
    mkdirSync(imgOut, { recursive: true });
    const byHash = new Map();
    for (const asset of images) {
      const file = files.find((f) => basename(f) === asset.p);
      const hash = createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 10);
      if (!byHash.has(hash)) {
        const target = `${hash}${asset.p.slice(asset.p.lastIndexOf('.'))}`;
        copyFileSync(file, join(imgOut, target));
        byHash.set(hash, target);
      }
      // lottie-web resolves this relative to the folder the JSON was loaded from
      asset.u = `${name}/`;
      asset.p = byHash.get(hash);
      asset.e = 0;
    }
    console.log(`${name}: ${images.length} frames -> ${byHash.size} unique images`);
  }
  writeFileSync(join(out, `${name}.json`), JSON.stringify(anim));
  console.log(`${name}.json ${anim.w}x${anim.h} ${(JSON.stringify(anim).length / 1024).toFixed(1)} KB`);
}
