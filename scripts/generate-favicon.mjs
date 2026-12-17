import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';

// PNG-backed ICO entries cover standard browser tab sizes without another dependency.
const svg = await readFile('src/app/icon.svg');
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => sharp(svg).resize(size, size).png().toBuffer()));
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((bytes, index) => {
  const entry = 6 + index * 16;
  header[entry] = sizes[index]; header[entry + 1] = sizes[index];
  header.writeUInt16LE(1, entry + 4); header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(bytes.length, entry + 8); header.writeUInt32LE(offset, entry + 12);
  offset += bytes.length;
});
await writeFile('src/app/favicon.ico', Buffer.concat([header, ...images]));
console.log(`Created FD favicon: ${offset} bytes (16, 32 and 48 px).`);
