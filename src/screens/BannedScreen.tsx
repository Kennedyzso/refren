import { useState } from 'react'
import { cards } from '../deck.ts'
import { downloadBannedCards } from '../exportBanned.ts'
import { cardPoints } from '../logic.ts'
import type { Card, Difficulty, Settings } from '../types.ts'

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  konnyu: 'Könnyű',
  kozepes: 'Közepes',
  nehez: 'Nehéz',
}

function bannedCards(ids: readonly string[]): Array<Card | { id: string; missing: true }> {
  const byId = new Map(cards.map((card) => [card.id, card]))
  return [...ids]
    .map((id) => byId.get(id) ?? { id, missing: true as const })
    .sort((a, b) => {
      const left = 'missing' in a ? a.id : `${a.category} ${a.headline}`
      const right = 'missing' in b ? b.id : `${b.category} ${b.headline}`
      return left.localeCompare(right, 'hu')
    })
}

export function BannedScreen({
  bannedIds,
  settings,
  onRestore,
  onBack,
}: {
  bannedIds: readonly string[]
  settings: Settings
  onRestore: (cardId: string) => void
  onBack: () => void
}) {
  const items = bannedCards(bannedIds)
  const [exported, setExported] = useState(false)

  return (
    <main className="screen rules-screen">
      <header className="topbar">
        <button className="btn btn-ghost btn-small" type="button" onClick={onBack}>
          Vissza
        </button>
        <h1>Kiszűrt kártyák</h1>
      </header>
      {items.length === 0 ? (
        <section className="panel">
          <p>Még nincs kiszűrt kártya. Amit játék közben kiveszel, itt jelenik meg.</p>
        </section>
      ) : (
        <>
        <section className="panel settings-stack">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              downloadBannedCards(bannedIds)
              setExported(true)
            }}
          >
            {exported ? 'Fájl letöltve' : 'Exportálás fájlba'}
          </button>
          <p className="hint">
            A fájl a kiszűrt kártyák azonosítóját és szövegét tartalmazza, hogy később ki lehessen venni őket a
            pakliból.
          </p>
        </section>
        <ul className="banned-list">
          {items.map((item) =>
            'missing' in item ? (
              <li key={item.id} className="banned-row">
                <div>
                  <strong>Már nincs a pakliban</strong>
                  <small>A jelölés megmaradt, a kártya viszont nem.</small>
                </div>
                <button className="btn btn-ghost btn-small" type="button" onClick={() => onRestore(item.id)}>
                  Törlés
                </button>
              </li>
            ) : (
              <li key={item.id} className="banned-row">
                <div>
                  <strong>{item.headline}</strong>
                  <small>
                    {item.category} · {DIFFICULTY_LABEL[item.difficulty]} · {cardPoints(item, settings)} pont
                  </small>
                  {item.prompt !== item.headline && <small>{item.prompt}</small>}
                </div>
                <button className="btn btn-ghost btn-small" type="button" onClick={() => onRestore(item.id)}>
                  Vissza
                </button>
              </li>
            ),
          )}
        </ul>
        </>
      )}
    </main>
  )
}
