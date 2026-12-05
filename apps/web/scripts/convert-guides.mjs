// Converts guide screenshots (PNG or JPG) in public/guides to small WebP files.
// Usage: pnpm guides
import { readdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'guides')
const MAX_WIDTH = 720
const QUALITY = 80

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else yield full
  }
}

let converted = 0
for await (const file of walk(root)) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue
  const target = file.replace(/\.(png|jpe?g)$/i, '.webp')
  await sharp(file)
    .rotate() // respect the phone's orientation flag, then drop all metadata (GPS, device)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(target)
  await rm(file)
  const { size } = await stat(target)
  console.log(`${path.relative(root, target)}  ${(size / 1024).toFixed(0)} KB`)
  converted++
}
console.log(converted ? `Converted ${converted} file(s).` : 'No PNG or JPG files found in public/guides.')
