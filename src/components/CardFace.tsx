import type { Card, CardLayout } from '../types.ts'

function sizeClass(layout: CardLayout, headline: string): string {
  if (layout === 'keyword') {
    if (headline.length <= 2) return 'xxl'
    if (headline.length <= 8) return 'xl'
    return 'l'
  }
  if (layout === 'artist') {
    if (headline.length > 26) return 's'
    if (headline.length > 16) return 'm'
    return 'l'
  }
  if (headline.length > 150) return 's'
  if (headline.length > 90) return 'm'
  return 'l'
}

export function CardFace({ card }: { card: Card }) {
  return (
    <article className={`card-face layout-${card.layout}`} aria-label={card.prompt}>
      <svg className="card-waves" viewBox="0 0 340 480" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M188 -20C262 40 168 110 246 186C324 262 196 318 262 400C304 452 214 470 250 510"
          fill="none"
          stroke="#f6bfd6"
          strokeWidth="46"
          strokeLinecap="round"
        />
        <path
          d="M236 -30C310 48 214 128 292 210C370 292 228 352 300 438C338 486 250 500 286 540"
          fill="none"
          stroke="#f8d0e2"
          strokeWidth="34"
          strokeLinecap="round"
        />
      </svg>
      <div className="card-copy">
        <p className="card-kicker">{card.kicker}</p>
        <h2 className={`card-headline ${sizeClass(card.layout, card.headline)}`}>{card.headline}</h2>
      </div>
    </article>
  )
}
