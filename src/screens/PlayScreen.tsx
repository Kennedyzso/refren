import { useEffect, useRef, useState } from 'react'
import { beep } from '../audio.ts'
import { CardFace } from '../components/CardFace.tsx'
import { TimerRing } from '../components/TimerRing.tsx'
import { cardForPlay, cardPoints, difficultyLabel, formatClock, roundTarget, timerSeconds } from '../logic.ts'
import type { Action, GameState, Player } from '../types.ts'

function ActiveTimer({
  seconds,
  running,
  onDone,
}: {
  seconds: number
  running: boolean
  onDone: () => void
}) {
  const [left, setLeft] = useState(() => seconds * 1000)
  const [paused, setPaused] = useState(false)
  const onDoneRef = useRef(onDone)
  const leftRef = useRef(seconds * 1000)
  const active = running && !paused

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!active) return
    const end = Date.now() + leftRef.current
    const id = window.setInterval(() => {
      const remain = Math.max(0, end - Date.now())
      leftRef.current = remain
      setLeft(remain)
      if (remain <= 0) {
        window.clearInterval(id)
        onDoneRef.current()
      }
    }, 80)
    return () => {
      leftRef.current = Math.max(0, end - Date.now())
      window.clearInterval(id)
    }
  }, [active])

  const second = Math.ceil(left / 1000)
  const lastSecond = useRef(second)
  useEffect(() => {
    if (!active || second === lastSecond.current) return
    lastSecond.current = second
    if (second > 0 && second <= 3) {
      beep(true, 780)
      navigator.vibrate?.(30)
    }
    if (second === 0) {
      beep(true, 220, 0.18)
      navigator.vibrate?.(160)
    }
  }, [second, active])

  return (
    <div className="timer-row">
      <TimerRing leftMs={left} totalMs={seconds * 1000} danger={left <= 3000} />
      <button className="btn btn-ghost" type="button" onClick={() => setPaused((value) => !value)}>
        {paused ? 'Folytatás' : 'Szünet'}
      </button>
    </div>
  )
}

export function PlayScreen({
  game,
  dispatch,
  onQuit,
  onSettings,
  onBan,
}: {
  game: GameState
  dispatch: (action: Action) => void
  onQuit: () => void
  onSettings: () => void
  onBan: () => void
}) {
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [confirmSkip, setConfirmSkip] = useState(false)
  const [showSongs, setShowSongs] = useState(false)
  const [draft, setDraft] = useState({ cardId: game.current.id, title: '' })
  const [actionsFor, setActionsFor] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const title = draft.cardId === game.current.id ? draft.title : ''
  const seconds = timerSeconds(game.current, game.settings.timer)
  const points = cardPoints(game.current, game.settings)
  const currentPlayer = game.players[game.turn]
  const claimPlayer = game.players.find((player) => player.id === game.pendingPlayerId)
  const scorer = game.players.find((player) => player.id === game.lastScorerId)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (game.settings.endType !== 'minutes' || game.ending || game.phase === 'over') return
    if (now - game.startedAt >= game.settings.minutes * 60_000) dispatch({ type: 'flag-ending' })
  }, [now, game.settings, game.startedAt, game.ending, game.phase, dispatch])

  const others = game.players.filter((player) => player.id !== currentPlayer?.id)
  const canUndo = (game.history?.length ?? 0) > 0
  const actionsUnderCard = game.settings.actionsUnderCard !== false
  const actionsOpen = !actionsUnderCard && actionsFor === game.current.id
  const status = statusLabel(game, now)
  const doneLabel = game.current.kind === 'perform' ? 'Kész!' : 'Megvan!'

  return (
    <main className={actionsUnderCard ? 'screen play-screen is-actions-docked' : 'screen play-screen'}>
      <header className="play-top">
        <button className="btn btn-ghost btn-small" type="button" onClick={() => setConfirmQuit(true)}>
          Kilépés
        </button>
        <p className={game.ending ? 'status is-ending' : 'status'}>{game.ending ? `Utolsó kártya · ${status}` : status}</p>
        <button className="btn btn-ghost btn-small" type="button" onClick={onSettings}>
          Beállítások
        </button>
      </header>

      <div className="play-layout">
        <section className="player-rail" aria-label="Pontok">
          {game.players.map((player) => (
            <PlayerChip
              key={player.id}
              player={player}
              active={game.settings.mode === 'egyeni' && player.id === currentPlayer?.id && game.phase !== 'scored'}
            />
          ))}
        </section>

        <section className="card-column">
          {game.settings.mode === 'egyeni' && currentPlayer && game.phase !== 'scored' && game.phase !== 'discarded' && (
            <p className="turn-label">
              <i style={{ background: currentPlayer.color }} />
              {currentPlayer.name} következik
            </p>
          )}
          {game.settings.mode === 'gyors' && game.phase === 'live' && <p className="turn-label">Bárki szólhat</p>}
          <div className="card-stack">
            <CardFace key={game.current.id} card={cardForPlay(game.current, game.settings)} />
            {!actionsUnderCard && (
              <button
                className="card-open"
                type="button"
                aria-label="Gombok megnyitása"
                onClick={() => setActionsFor(game.current.id)}
              />
            )}
          </div>
          <p className="card-meta">
            {game.current.category} · {difficultyLabel(game.current.difficulty)} · {points} pont
          </p>
          {game.current.hint && <p className="hint">{game.current.hint}</p>}
          {game.notice && (
            <p className="toast" role="status">
              {game.notice}
            </p>
          )}
          {game.timedOut && game.phase === 'live' && <p className="toast">Lejárt az idő. Aki tudja, szóljon.</p>}
          {!actionsUnderCard && seconds !== null && (game.phase === 'live' || game.phase === 'steal' || game.phase === 'claim') && (
            <ActiveTimer
              key={game.current.id}
              seconds={seconds}
              running={game.phase === 'live' && !game.timedOut}
              onDone={() => dispatch({ type: 'timeout' })}
            />
          )}
          {!actionsUnderCard && <p className="hint">Koppints a kártyára a gombokért.</p>}
        </section>

        {!actionsUnderCard && actionsOpen && (
          <button className="modal-back action-sheet-back" type="button" aria-label="Gombok bezárása" onClick={() => setActionsFor(null)} />
        )}

        <section
          className={
            actionsUnderCard ? 'play-actions' : actionsOpen ? 'play-actions is-overlay' : 'play-actions is-dock-hidden'
          }
          aria-live="polite"
          role={!actionsUnderCard && actionsOpen ? 'dialog' : undefined}
          aria-modal={!actionsUnderCard && actionsOpen ? true : undefined}
          aria-label={!actionsUnderCard && actionsOpen ? 'Kártya gombjai' : undefined}
        >
          {!actionsUnderCard && (
            <button className="btn btn-text action-sheet-close" type="button" onClick={() => setActionsFor(null)}>
              Bezárás
            </button>
          )}
          {actionsUnderCard && seconds !== null && (game.phase === 'live' || game.phase === 'steal' || game.phase === 'claim') && (
            <ActiveTimer
              key={game.current.id}
              seconds={seconds}
              running={game.phase === 'live' && !game.timedOut}
              onDone={() => dispatch({ type: 'timeout' })}
            />
          )}

          {game.phase === 'live' && game.settings.mode === 'egyeni' && currentPlayer && (
            <div className="action-grid">
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => dispatch({ type: 'begin-claim', playerId: currentPlayer.id, stolen: false })}
              >
                {doneLabel}
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() =>
                  dispatch(
                    game.settings.allowSteal && game.players.length > 1 ? { type: 'open-steal' } : { type: 'nobody' },
                  )
                }
              >
                {game.settings.allowSteal && game.players.length > 1 ? 'Nem tudom, raboljatok' : 'Nem tudom'}
              </button>
            </div>
          )}

          {game.phase === 'live' && game.settings.mode === 'gyors' && (
            <div className="action-grid players">
              {game.players.map((player) => (
                <button
                  key={player.id}
                  className="btn btn-primary"
                  type="button"
                  onClick={() => dispatch({ type: 'begin-claim', playerId: player.id, stolen: false })}
                >
                  {player.name}
                </button>
              ))}
              <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'nobody' })}>
                Senki sem tudta
              </button>
            </div>
          )}

          {game.phase === 'steal' && (
            <div className="action-grid players">
              <p className="action-title">Ki rabolja el?</p>
              {others.map((player) => (
                <button
                  key={player.id}
                  className="btn btn-primary"
                  type="button"
                  onClick={() => dispatch({ type: 'begin-claim', playerId: player.id, stolen: true })}
                >
                  {player.name}
                </button>
              ))}
              <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'nobody' })}>
                Senki
              </button>
            </div>
          )}

          {game.phase === 'claim' && claimPlayer && (
            <form
              className="claim-box"
              onSubmit={(event) => {
                event.preventDefault()
                dispatch({ type: 'commit-claim', title })
              }}
            >
              <p className="action-title">
                {claimPlayer.name} kapja a {points} pontot{game.pendingStolen ? ' rablással' : ''}.
              </p>
              {game.settings.askSong && (
                <label>
                  Melyik dal volt?
                  <input
                    value={title}
                    onChange={(event) => setDraft({ cardId: game.current.id, title: event.target.value })}
                    placeholder="Előadó – cím"
                    aria-label="A dal címe"
                    autoFocus
                  />
                </label>
              )}
              <button className="btn btn-primary" type="submit">
                Pont jóváírása
              </button>
              {game.settings.askSong && (
                <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'commit-claim', title: '' })}>
                  Cím nélkül
                </button>
              )}
              {game.songClash && title.trim() && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => dispatch({ type: 'commit-claim', title, force: true })}
                >
                  A társaság mégis elfogadja
                </button>
              )}
              <button className="btn btn-text" type="button" onClick={() => dispatch({ type: 'cancel-claim' })}>
                Mégse
              </button>
            </form>
          )}

          {game.phase === 'scored' && scorer && (
            <div className="action-grid">
              <p className="action-title">{scorer.name} kapott {points} pontot{game.lastStolen ? ' rablással' : ''}.</p>
              <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'next' })}>
                {game.ending ? 'Eredmény' : 'Következő kártya'}
              </button>
              {canUndo && (
                <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'undo' })}>
                  Visszavonás
                </button>
              )}
            </div>
          )}

          {game.phase === 'discarded' && (
            <div className="action-grid">
              <p className="action-title">Erre a kártyára nem volt pont.</p>
              <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'next' })}>
                {game.ending ? 'Eredmény' : 'Következő kártya'}
              </button>
              {canUndo && (
                <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'undo' })}>
                  Visszavonás
                </button>
              )}
            </div>
          )}

          {(game.settings.endType === 'manual' ||
            game.phase === 'live' ||
            game.phase === 'steal' ||
            (canUndo && game.phase !== 'scored' && game.phase !== 'discarded')) && (
            <div className="side-actions">
              {canUndo && game.phase !== 'scored' && game.phase !== 'discarded' && (
                <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'undo' })}>
                  Visszavonás
                </button>
              )}
              {(game.phase === 'live' || game.phase === 'steal') && (
                <button className="btn btn-ghost" type="button" onClick={() => setConfirmSkip(true)}>
                  Kártya félretétele
                </button>
              )}
              {game.settings.endType === 'manual' && (
                <button className="btn btn-ghost" type="button" onClick={() => setConfirmFinish(true)}>
                  Befejezés
                </button>
              )}
            </div>
          )}

          {(game.phase === 'live' || game.phase === 'steal') && (game.settings.askSong || game.settings.showBanButton) && (
            <div className="quiet-actions">
              {game.settings.askSong && (
                <button className="btn btn-text" type="button" onClick={() => setShowSongs(true)}>
                  Elhangzott dalok ({game.usedSongs.length})
                </button>
              )}
              {game.settings.showBanButton && (
                <button className="btn btn-text" type="button" onClick={onBan}>
                  Többé ne jöjjön elő
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {confirmSkip && (
        <div className="modal-back" role="presentation" onClick={() => setConfirmSkip(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="skip-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="skip-title">Félreteszed ezt a kártyát?</h2>
            <p>Nem jár rá pont, és jön a következő.</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmSkip(false)}>
                Mégse
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => {
                  setConfirmSkip(false)
                  dispatch({ type: 'skip' })
                }}
              >
                Félreteszem
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmFinish && (
        <div className="modal-back" role="presentation" onClick={() => setConfirmFinish(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="finish-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="finish-title">Befejezed a partit?</h2>
            <p>Az eddigi pontok megmaradnak, és jön az eredmény.</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmFinish(false)}>
                Mégse
              </button>
              <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'finish' })}>
                Befejezem
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmQuit && (
        <div className="modal-back" role="presentation" onClick={() => setConfirmQuit(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="quit-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="quit-title">Kilépsz a partiból?</h2>
            <p>A pontok elvesznek, ha nem folytatod később ugyanerről a készülékről.</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" type="button" onClick={() => setConfirmQuit(false)}>
                Maradok
              </button>
              <button className="btn btn-primary" type="button" onClick={onQuit}>
                Kilépek
              </button>
            </div>
          </div>
        </div>
      )}

      {showSongs && (
        <div className="modal-back" role="presentation" onClick={() => setShowSongs(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="songs-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="songs-title">Már elhangzott</h2>
            {game.usedSongs.length === 0 ? (
              <p>Még nincs feljegyezve dal.</p>
            ) : (
              <ul className="song-list">
                {game.usedSongs.map((song) => (
                  <li key={song}>{song}</li>
                ))}
              </ul>
            )}
            <button className="btn btn-primary" type="button" onClick={() => setShowSongs(false)}>
              Bezárás
            </button>
          </div>
        </div>
      )}
    </main>
  )
}

function PlayerChip({ player, active }: { player: Player; active: boolean }) {
  return (
    <div className={active ? 'player-chip is-active' : 'player-chip'}>
      <i style={{ background: player.color }} />
      <span>{player.name}</span>
      <strong>{player.score}</strong>
    </div>
  )
}

function statusLabel(game: GameState, now: number): string {
  if (game.settings.endType === 'rounds') {
    return `${game.roundsPlayed} / ${roundTarget(game.settings, game.players.length)} kártya`
  }
  if (game.settings.endType === 'manual') return 'Amíg akarjuk'
  if (game.settings.endType === 'minutes') {
    const left = game.settings.minutes * 60_000 - (now - game.startedAt)
    return formatClock(left)
  }
  const remaining = game.drawPile.length + (game.phase === 'over' ? 0 : 1)
  return `${remaining} kártya van még`
}
