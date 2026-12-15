import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const publicFile = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url))

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="108" fill="#f08ec8"/>
  <rect x="78" y="70" width="356" height="372" rx="46" fill="#fbf6ef"/>
  <path d="M250 78C318 130 236 190 304 250C372 310 250 360 310 430" fill="none" stroke="#f6bfd6" stroke-width="42" stroke-linecap="round"/>
  <path d="M300 70C368 128 286 196 352 262C418 328 292 378 348 448" fill="none" stroke="#f8d0e2" stroke-width="30" stroke-linecap="round"/>
  <text x="108" y="168" fill="#24398f" font-family="Outfit, Arial, sans-serif" font-size="34" font-weight="700">MONDJ EGY</text>
  <text x="108" y="206" fill="#24398f" font-family="Outfit, Arial, sans-serif" font-size="34" font-weight="700">DALT</text>
  <text x="108" y="390" fill="#24398f" font-family="Outfit, Arial, sans-serif" font-size="72" font-weight="800">Re</text>
</svg>`

const maskable = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#f08ec8"/>
  <rect x="104" y="96" width="304" height="320" rx="40" fill="#fbf6ef"/>
  <path d="M250 110C310 156 240 206 300 258C360 310 252 352 304 412" fill="none" stroke="#f6bfd6" stroke-width="36" stroke-linecap="round"/>
  <text x="132" y="360" fill="#24398f" font-family="Arial, sans-serif" font-size="78" font-weight="800">Re</text>
</svg>`

writeFileSync(publicFile('favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#f08ec8"/>
  <rect x="10" y="8" width="44" height="48" rx="8" fill="#fbf6ef"/>
  <path d="M34 10c8 8 2 16 10 24s-6 16 2 24" fill="none" stroke="#f6bfd6" stroke-width="6" stroke-linecap="round"/>
  <text x="16" y="46" fill="#24398f" font-family="Arial, sans-serif" font-size="18" font-weight="700">Re</text>
</svg>`)

const icon = Buffer.from(svg)
const mask = Buffer.from(maskable)
await sharp(icon).resize(192, 192).png().toFile(publicFile('pwa-192.png'))
await sharp(icon).resize(512, 512).png().toFile(publicFile('pwa-512.png'))
await sharp(mask).resize(512, 512).png().toFile(publicFile('pwa-maskable-512.png'))
await sharp(icon).resize(180, 180).png().toFile(publicFile('apple-touch-icon.png'))
console.log('icons ok')
