import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const publicFile = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url))

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="108" fill="#f2f2f0"/>
  <rect x="78" y="70" width="356" height="372" rx="46" fill="#ffffff"/>
  <g fill="#ce2939">
    <rect x="300" y="110" width="22" height="22" rx="3"/>
    <rect x="356" y="166" width="22" height="22" rx="3"/>
    <circle cx="311" cy="205" r="6"/>
  </g>
  <g fill="#477050">
    <rect x="356" y="110" width="22" height="22" rx="3"/>
    <rect x="300" y="166" width="22" height="22" rx="3"/>
    <circle cx="367" cy="205" r="6"/>
  </g>
  <text x="108" y="360" fill="#1a1a1a" font-family="Arial, sans-serif" font-size="92" font-weight="800">Re</text>
</svg>`

const maskable = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#ffffff"/>
  <g fill="#ce2939">
    <rect x="300" y="140" width="20" height="20" rx="3"/>
    <rect x="348" y="188" width="20" height="20" rx="3"/>
  </g>
  <g fill="#477050">
    <rect x="348" y="140" width="20" height="20" rx="3"/>
    <rect x="300" y="188" width="20" height="20" rx="3"/>
  </g>
  <text x="120" y="340" fill="#1a1a1a" font-family="Arial, sans-serif" font-size="78" font-weight="800">Re</text>
</svg>`

writeFileSync(publicFile('favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#f2f2f0"/>
  <rect x="10" y="8" width="44" height="48" rx="8" fill="#ffffff"/>
  <rect x="42" y="14" width="6" height="6" rx="1" fill="#ce2939"/>
  <rect x="42" y="22" width="6" height="6" rx="1" fill="#477050"/>
  <text x="16" y="46" fill="#1a1a1a" font-family="Arial, sans-serif" font-size="18" font-weight="700">Re</text>
</svg>`)

const icon = Buffer.from(svg)
const mask = Buffer.from(maskable)
await sharp(icon).resize(192, 192).png().toFile(publicFile('pwa-192.png'))
await sharp(icon).resize(512, 512).png().toFile(publicFile('pwa-512.png'))
await sharp(mask).resize(512, 512).png().toFile(publicFile('pwa-maskable-512.png'))
await sharp(icon).resize(180, 180).png().toFile(publicFile('apple-touch-icon.png'))
console.log('icons ok')
