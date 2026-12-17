// Run after adding photos. Originals are retained; page references use these derivatives.
import { readdir, mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const root = path.join(process.cwd(), "public/images");
const output = path.join(root, "optimized");
await mkdir(output, { recursive: true });
const files = (await readdir(root)).filter(file => /\.(jpe?g|png)$/i.test(file));
let before = 0, after = 0;
for (const file of files) {
  const source = path.join(root, file), target = path.join(output, file.replace(/\.[^.]+$/, ".webp"));
  before += (await stat(source)).size;
  await sharp(source).rotate().resize({ width: 1920, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toFile(target);
  after += (await stat(target)).size;
}
const assets = (await readdir(output)).filter(file => file.endsWith(".webp")).map(file => file.slice(0,-5)).sort();
await writeFile("src/data/image-assets.json", JSON.stringify(assets, null, 2) + "\n");
console.log(JSON.stringify({ images: files.length, beforeBytes: before, afterBytes: after, reductionPercent: Math.round((1-after/before)*100) }));
