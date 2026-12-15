import type { Settings } from '../types.ts'

export function SettingsScreen({
  settings,
  bannedCount,
  onChange,
  onClearBanned,
  onShowBanned,
  onBack,
}: {
  settings: Settings
  bannedCount: number
  onChange: (settings: Settings) => void
  onClearBanned: () => void
  onShowBanned: () => void
  onBack: () => void
}) {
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
          className={settings.hideSinging ? 'setting-row' : 'setting-row is-on'}
          aria-pressed={!settings.hideSinging}
          onClick={() => onChange({ ...settings, hideSinging: !settings.hideSinging })}
        >
          <span>
            <strong>Éneklős feladatok</strong>
            <small>Az „Énekelj…” és a dúdolós kártyák. Kikapcsolva kimaradnak, a sima „mondj egy dalt” feladatok bent maradnak.</small>
          </span>
          <i>{settings.hideSinging ? 'Ki' : 'Be'}</i>
        </button>
      </section>
      <section className="panel">
        <button
          type="button"
          className={settings.allowSteal ? 'setting-row is-on' : 'setting-row'}
          aria-pressed={settings.allowSteal}
          onClick={() => onChange({ ...settings, allowSteal: !settings.allowSteal })}
        >
          <span>
            <strong>Rablás</strong>
            <small>Egyéni módban, ha valaki nem tudja, a többiek elvihetik a pontot. Kikapcsolva a kártya pont nélkül megy tovább.</small>
          </span>
          <i>{settings.allowSteal ? 'Be' : 'Ki'}</i>
        </button>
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
        <button className="btn btn-ghost" type="button" onClick={onClearBanned} disabled={bannedCount === 0}>
          Jelölések törlése
        </button>
      </section>
    </main>
  )
}
