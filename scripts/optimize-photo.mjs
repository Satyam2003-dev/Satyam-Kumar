// Builds every optimized version of the portrait from source-images/avatar.jpg (736x1104).
// Usage: npm run photo   (after replacing source-images/avatar.jpg)
// If you swap in a different picture, adjust the crop boxes below so they frame the face.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src', 'assets', 'images', 'portrait');
const src = join(root, 'source-images', 'avatar.jpg');
mkdirSync(out, { recursive: true });

const jobs = [
  // full portrait (hero, contact)
  { name: 'satyam-hero-480', width: 480 },
  { name: 'satyam-hero-736', width: 736 },
  // head and shoulders, square (circles, orbit, stickers)
  { name: 'satyam-face', crop: { left: 96, top: 40, width: 460, height: 460 }, width: 440 },
  // upper body with the waving hand, landscape (about, projects, footer)
  { name: 'satyam-bust', crop: { left: 40, top: 60, width: 696, height: 560 }, width: 696 },
];

for (const job of jobs) {
  let img = sharp(src);
  if (job.crop) img = img.extract(job.crop);
  const info = await img
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: 82, effort: 6 })
    .toFile(join(out, `${job.name}.webp`));
  console.log(`${job.name}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`);
}
