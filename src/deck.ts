import raw from './data/cards.json'
import type { Card, CategoryInfo } from './types.ts'

export const categories = raw.categories as CategoryInfo[]
export const cards = raw.cards as Card[]

export function categoryById(id: string): CategoryInfo | undefined {
  return categories.find((category) => category.id === id)
}
