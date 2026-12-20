import { readFileSync } from 'node:fs'

const data = JSON.parse(readFileSync(new URL('../src/data/cards.json', import.meta.url), 'utf8'))
const difficulties = new Set(['konnyu', 'kozepes', 'nehez'])
const kinds = new Set(['name', 'perform'])
const layouts = new Set(['keyword', 'artist', 'prompt'])
const categoryIds = new Set(data.categories.map((category) => category.id))

function fold(value) {
  return value
    .toLowerCase()
    .replaceAll('„', ' ')
    .replaceAll('”', ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const ids = new Set()
const prompts = new Set()
const errors = []

if (!Array.isArray(data.cards) || data.cards.length < 300) {
  errors.push('A pakli túl kicsi.')
}

for (const card of data.cards) {
  if (ids.has(card.id)) errors.push(`Dupla azonosító: ${card.id}`)
  ids.add(card.id)
  const prompt = fold(card.prompt)
  if (prompts.has(prompt)) errors.push(`Átfedő kérdés: ${card.id} · ${card.prompt}`)
  prompts.add(prompt)
  if (!categoryIds.has(card.categoryId)) errors.push(`Ismeretlen kategória: ${card.id}`)
  if (!difficulties.has(card.difficulty)) errors.push(`Rossz nehézség: ${card.id}`)
  if (!kinds.has(card.kind)) errors.push(`Rossz típus: ${card.id}`)
  if (!layouts.has(card.layout)) errors.push(`Rossz elrendezés: ${card.id}`)
  if (!card.headline?.trim() || !card.kicker?.trim()) errors.push(`Üres szöveg: ${card.id}`)
  if (typeof card.needsTurnOrder !== 'boolean') errors.push(`Hiányzó needsTurnOrder: ${card.id}`)
  if (card.points < 1 || card.points > 3) errors.push(`Rossz pont: ${card.id}`)
}

const counts = Object.fromEntries(data.categories.map((category) => [category.id, 0]))
for (const card of data.cards) counts[card.categoryId] += 1
for (const category of data.categories) {
  if (category.count !== counts[category.id]) {
    errors.push(`Rossz darabszám: ${category.id}`)
  }
}

if (errors.length > 0) {
  console.error(errors.slice(0, 20).join('\n'))
  process.exit(1)
}

console.log(`Pakli rendben: ${data.cards.length} egyedi kártya.`)
