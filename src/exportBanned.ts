import { cards } from './deck.ts'

export function downloadBannedCards(ids: readonly string[]) {
  const byId = new Map(cards.map((card) => [card.id, card]))
  const listed = [...ids].map((id) => {
    const card = byId.get(id)
    if (!card) return { id, missing: true }
    return {
      id: card.id,
      categoryId: card.categoryId,
      category: card.category,
      headline: card.headline,
      prompt: card.prompt,
    }
  })
  const file = {
    name: 'Refrén kiszűrt kártyák',
    ids: listed.map((card) => card.id),
    cards: listed,
  }
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'refren-kiszurt-kartyak.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
