// Builds every logo raster from design/gasha_icon.svg. Run: pnpm icons
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const svg = readFileSync(fileURLToPath(new URL('../../../design/gasha_icon.svg', import.meta.url)))
const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url))
const BG = { r: 253, g: 251, b: 251, alpha: 1 } // the logo's own background (#FDFBFB)

const base = (size) => sharp(svg, { density: 96 }).resize(size, size)

// UI logo (splash, login): small, cropped to a circle by CSS.
await base(384).webp({ quality: 88 }).toFile(out('logo.webp'))

// Standard PWA icons: the full logo.
await base(192).png({ compressionLevel: 9 }).toFile(out('pwa-192x192.png'))
await base(512).png({ compressionLevel: 9 }).toFile(out('pwa-512x512.png'))
await base(180).png({ compressionLevel: 9 }).toFile(out('apple-touch-icon.png'))
await base(32).png().toFile(out('favicon-32.png'))

// Maskable icon: logo shrunk into the safe zone on a solid background so OS masks never clip it.
const inner = await base(352).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: BG } })
  .composite([{ input: inner, gravity: 'centre' }])
  .png({ compressionLevel: 9 })
  .toFile(out('pwa-maskable-512x512.png'))

console.log('icons written to public/')
