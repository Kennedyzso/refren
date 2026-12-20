import { useState } from 'react'
import { downloadBannedCards } from '../exportBanned.ts'
import type { Settings } from '../types.ts'

export function SettingsScreen({
  settings,
  bannedCount,
  bannedIds,
  onChange,
  onClearBanned,
  onShowBanned,
  onBack,
}: {
  settings: Settings
  bannedCount: number
  bannedIds: readonly string[]
  onChange: (settings: Settings) => void
  onClearBanned: () => void
  onShowBanned: () => void
  onBack: () => void
}) {
  const [exported, setExported] = useState(false)
  return (
    <main className="screen rules-screen">
      <header className="topbar">
        <button className="btn btn-ghost btn-small" type="button" onClick={onBack}>
          Vissza
        </button>
        <h1>Beállítások</h1>
      </header>
      <section className="panel">
        <button
          type="button"
          className={settings.actionsUnderCard ? 'setting-row is-on' : 'setting-row'}
          aria-pressed={settings.actionsUnderCard}
          onClick={() => onChange({ ...settings, actionsUnderCard: !settings.actionsUnderCard })}
        >
          <span>
            <strong>Gombok a kártya alatt</strong>
            <small>
              Bekapcsolva a válaszgombok a lap alatt maradnak. Kikapcsolva a lap olvashatóbb, a gombok a kártyára
              koppintva nyílnak meg.
            </small>
          </span>
          <i>{settings.actionsUnderCard ? 'Be' : 'Ki'}</i>
        </button>
      </section>
      <section className="panel">
        <strong>Éneklős feladatok</strong>
        <div className="segmented" role="group" aria-label="Éneklős feladatok">
          <button
            type="button"
            className={settings.singing === 'sing' ? 'is-on' : ''}
            aria-pressed={settings.singing === 'sing'}
            onClick={() => onChange({ ...settings, singing: 'sing', hideSinging: false })}
          >
            Énekelni kell
          </button>
          <button
            type="button"
            className={settings.singing === 'name' ? 'is-on' : ''}
            aria-pressed={settings.singing === 'name'}
            onClick={() => onChange({ ...settings, singing: 'name', hideSinging: false })}
          >
            Elég kimondani
          </button>
          <button
            type="button"
            className={settings.singing === 'off' ? 'is-on' : ''}
            aria-pressed={settings.singing === 'off'}
            onClick={() => onChange({ ...settings, singing: 'off', hideSinging: true })}
          >
            Kimaradnak
          </button>
        </div>
        <p className="hint">
          {settings.singing === 'name'
            ? 'Elég megnevezni a dalt, énekelni nem kell. A színpados mutatvány ettől még feladat.'
            : settings.singing === 'off'
              ? 'Az „Énekelj…” és a dúdolós kártyák kimaradnak. A sima „mondj egy dalt” feladatok bent maradnak.'
              : 'A kártya szerint kell énekelni vagy dúdolni.'}
        </p>
      </section>
      <section className="panel">
        <button
          type="button"
          className={settings.askSong ? 'setting-row is-on' : 'setting-row'}
          aria-pressed={settings.askSong}
          onClick={() => onChange({ ...settings, askSong: !settings.askSong })}
        >
          <span>
            <strong>Melyik dal volt?</strong>
            <small>Pontadáskor rákérdez a dal címére, és jelzi, ha az már elhangzott.</small>
          </span>
          <i>{settings.askSong ? 'Be' : 'Ki'}</i>
        </button>
      </section>
      <section className="panel settings-stack">
        <button
          type="button"
          className={settings.showBanButton ? 'setting-row is-on' : 'setting-row'}
          aria-pressed={settings.showBanButton}
          onClick={() => onChange({ ...settings, showBanButton: !settings.showBanButton })}
        >
          <span>
            <strong>Kiszűrés játék közben</strong>
            <small>Megjelenik egy gomb, amivel a rosszul sikerült kártya kivehető a pakliból.</small>
          </span>
          <i>{settings.showBanButton ? 'Be' : 'Ki'}</i>
        </button>
        <button
          type="button"
          className={settings.showBanned ? 'setting-row is-on' : 'setting-row'}
          aria-pressed={settings.showBanned}
          onClick={() => onChange({ ...settings, showBanned: !settings.showBanned })}
        >
          <span>
            <strong>Kiszűrt kártyák a pakliban</strong>
            <small>
              {bannedCount === 0
                ? 'Még nincs megjelölt kártya.'
                : settings.showBanned
                  ? `${bannedCount} megjelölt kártya újra előjöhet. A jelölés megmarad.`
                  : `${bannedCount} megjelölt kártya kimarad a pakliból.`}
            </small>
          </span>
          <i>{settings.showBanned ? 'Be' : 'Ki'}</i>
        </button>
        <button className="btn btn-ghost" type="button" onClick={onShowBanned}>
          Kiszűrt kártyák megtekintése
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={bannedCount === 0}
          onClick={() => {
            downloadBannedCards(bannedIds)
            setExported(true)
          }}
        >
          {exported ? 'Fájl letöltve' : 'Kiszűrt kártyák exportálása'}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onClearBanned} disabled={bannedCount === 0}>
          Jelölések törlése
        </button>
      </section>
    </main>
  )
}
