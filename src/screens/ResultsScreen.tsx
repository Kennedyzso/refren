import { useState } from 'react'
import { formatClock, partyStats, rankedPlayers } from '../logic.ts'
import type { GameState } from '../types.ts'

export function ResultsScreen({
  game,
  onAgain,
  onHome,
  onUndo,
}: {
  game: GameState
  onAgain: () => void
  onHome: () => void
  onUndo?: () => void
}) {
  const ranking = rankedPlayers(game.players)
  const winners = ranking.filter((player) => player.place === 1)
  const [copied, setCopied] = useState(false)
  const [endedAt] = useState(() => Date.now())
  const elapsedMs = endedAt - game.startedAt
  const elapsed = formatClock(elapsedMs)
  const stats = partyStats(game, elapsedMs)
  const summary = [
    'Refrén eredmény',
    ...ranking.map((player) => `${player.place}. ${player.name} – ${player.score} pont`),
  ].join('\n')

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Refrén', text: summary })
        return
      } catch {
        return
      }
    }
    await navigator.clipboard.writeText(summary)
    setCopied(true)
  }

  return (
    <main className="screen results-screen">
      <p className="eyebrow">A parti vége</p>
      <h1>{winners.length > 1 ? 'Döntetlen' : `${winners[0]?.name ?? 'Valaki'} nyert`}</h1>
      <p className="lede">
        {game.roundsPlayed} kártya · {elapsed}
      </p>
      <ol className="podium">
        {ranking.map((player) => (
          <li key={player.id} className={player.place === 1 ? 'is-first' : ''}>
            <span className="place">{player.place}.</span>
            <span className="who">
              <i style={{ background: player.color }} />
              {player.name}
            </span>
            <strong>
              {player.score} <small>pont</small>
            </strong>
          </li>
        ))}
      </ol>
      <section className="party-stats" aria-label="Statisztika">
        <h2>Számok</h2>
        <ul>
          {stats.facts.map((line) => (
            <li key={line.title}>
              <strong>{line.title}</strong>
              <span>{line.detail}</span>
            </li>
          ))}
        </ul>
        {stats.jokes.length > 0 && (
          <>
            <h2>A partiról</h2>
            <ul>
              {stats.jokes.map((line) => (
                <li key={line.title}>
                  <strong>{line.title}</strong>
                  <span>{line.detail}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <div className="home-actions">
        {onUndo && (
          <button className="btn btn-ghost" type="button" onClick={onUndo}>
            Utolsó lépés visszavonása
          </button>
        )}
        <button className="btn btn-primary" type="button" onClick={onAgain}>
          Visszavágó
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => void share()}>
          {copied ? 'Vágólapra másolva' : 'Eredmény megosztása'}
        </button>
        <button className="btn btn-text" type="button" onClick={onHome}>
          Főmenü
        </button>
      </div>
    </main>
  )
}
