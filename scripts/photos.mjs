import { mkdir, readdir } from "node:fs/promises";
import sharp from "sharp";
// Decode the originals during build so corrupt files stop publication.
const out = "public/optimized";
await mkdir(out, { recursive: true });
for (const file of await readdir("public")) {
  if (!file.endsWith(".webp")) continue;
  const path = `public/${file}`;
  const name = file.slice(0, -5);
  const image = sharp(path, { failOn: "warning" });
  await image
    .clone()
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(`${out}/${name}.webp`);
  await image
    .clone()
    .resize({ width: 960, withoutEnlargement: true })
    .jpeg({ quality: 83, mozjpeg: true })
    .toFile(`${out}/${name}.jpg`);
}
