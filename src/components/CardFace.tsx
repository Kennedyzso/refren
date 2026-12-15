import { useLayoutEffect, useRef } from 'react'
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
  const copyRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const copy = copyRef.current
    const headline = headlineRef.current
    if (!copy || !headline) return

    const fit = () => {
      headline.style.fontSize = ''
      let size = parseFloat(getComputedStyle(headline).fontSize)
      while (copy.scrollHeight > copy.clientHeight + 1 && size > 14) {
        size -= 1
        headline.style.fontSize = `${size}px`
      }
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(copy)
    return () => observer.disconnect()
  }, [card.headline, card.kicker])

  return (
    <article className={`card-face layout-${card.layout}`} aria-label={card.prompt}>
      <div className="card-copy" ref={copyRef}>
        <p className="card-kicker">{card.kicker}</p>
        <h2 ref={headlineRef} className={`card-headline ${sizeClass(card.layout, card.headline)}`}>
          {card.headline}
        </h2>
      </div>
    </article>
  )
}
