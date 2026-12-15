import { CardFace } from '../components/CardFace.tsx'
import { cards } from '../deck.ts'
import type { GameState } from '../types.ts'

const preview = cards.find((card) => card.headline === 'NYÁR') ?? cards[0]

export function HomeScreen({
  savedGame,
  onPlay,
  onResume,
  onRules,
  onSettings,
}: {
  savedGame: GameState | null
  onPlay: () => void
  onResume: () => void
  onRules: () => void
  onSettings: () => void
}) {
  return (
    <main className="screen home-screen">
      <div className="home-copy">
        <p className="eyebrow">Magyar zenei partijáték</p>
        <h1>Refrén</h1>
        <p className="lede">Egy telefon, egy társaság, és a magyar dalok. Internet sem kell hozzá.</p>
        <div className="home-actions">
          {savedGame && savedGame.phase !== 'over' && (
            <button className="btn btn-primary" type="button" onClick={onResume}>
              Parti folytatása
            </button>
          )}
          <button className="btn btn-primary" type="button" onClick={onPlay}>
            Új játék
          </button>
          <button className="btn btn-ghost" type="button" onClick={onRules}>
            Szabályok
          </button>
          <button className="btn btn-ghost" type="button" onClick={onSettings}>
            Beállítások
          </button>
        </div>
      </div>
      <div className="home-card">
        <div className="card-stack">
          <CardFace card={preview} />
        </div>
        <p className="home-count">{cards.length} kártya, átfedés nélkül</p>
      </div>
    </main>
  )
}
