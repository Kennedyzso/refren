import { useMemo, useState } from 'react'
import { categories } from '../deck.ts'
import { filterCards } from '../logic.ts'
import type { Difficulty, EndType, GameMode, ScoringMode, Settings, TimerMode } from '../types.ts'

const ROUND_OPTIONS = [10, 15, 20, 30]
const MINUTE_OPTIONS = [10, 15, 20, 30, 45]

export function SetupScreen({
  settings,
  names,
  bannedIds,
  onChange,
  onNames,
  onBack,
  onStart,
  onCategoryHelp,
}: {
  settings: Settings
  names: string[]
  bannedIds: readonly string[]
  onChange: (settings: Settings) => void
  onNames: (names: string[]) => void
  onBack: () => void
  onStart: () => void
  onCategoryHelp: () => void
}) {
  const [draft, setDraft] = useState('')
  const available = useMemo(() => filterCards(settings, bannedIds).length, [settings, bannedIds])
  const canStart = names.length >= (settings.mode === 'gyors' ? 2 : 1) && available > 0 && names.length <= 12

  function addName(value: string) {
    const name = value.trim()
    if (!name || names.length >= 12) return
    onNames([...names, name])
    setDraft('')
  }

  function toggleCategory(id: string) {
    const has = settings.categories.includes(id)
    const next = has ? settings.categories.filter((item) => item !== id) : [...settings.categories, id]
    onChange({ ...settings, categories: next })
  }

  function toggleDifficulty(difficulty: Difficulty) {
    const has = settings.difficulties.includes(difficulty)
    const next = has ? settings.difficulties.filter((item) => item !== difficulty) : [...settings.difficulties, difficulty]
    onChange({ ...settings, difficulties: next })
  }

  return (
    <main className="screen setup-screen">
      <header className="topbar">
        <button className="btn btn-ghost btn-small" type="button" onClick={onBack}>
          Vissza
        </button>
        <h1>Új parti</h1>
      </header>

      <section className="panel">
        <h2>Játékosok</h2>
        <form
          className="name-row"
          onSubmit={(event) => {
            event.preventDefault()
            addName(draft)
          }}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Név"
            aria-label="Játékos neve"
            maxLength={24}
            enterKeyHint="done"
          />
          <button className="btn btn-primary" type="submit" disabled={!draft.trim() || names.length >= 12}>
            Hozzáad
          </button>
        </form>
        <div className="name-list">
          {names.map((name, index) => (
            <button
              key={`${name}-${index}`}
              type="button"
              className="name-chip"
              onClick={() => onNames(names.filter((_, chipIndex) => chipIndex !== index))}
            >
              {name}
              <span aria-hidden="true">×</span>
              <span className="sr-only"> törlése</span>
            </button>
          ))}
        </div>
        {names.length === 0 && (
          <button className="btn btn-text" type="button" onClick={() => onNames(['Anna', 'Bence', 'Csilla', 'Dávid'])}>
            Négy vendégnév beszúrása
          </button>
        )}
        <p className="hint">2–12 fő ideális. Egyéni módban egyedül is ki lehet próbálni.</p>
      </section>

      <section className="panel">
        <h2>Mód</h2>
        <div className="choice-grid">
          <ModeButton
            active={settings.mode === 'egyeni'}
            title="Egyéni kihívás"
            text="Sorban húztok, a többiek rabolhatnak."
            onClick={() => onChange({ ...settings, mode: 'egyeni' satisfies GameMode })}
          />
          <ModeButton
            active={settings.mode === 'gyors'}
            title="Gyorsasági"
            text="Aki először tudja, az viszi a pontot."
            onClick={() => onChange({ ...settings, mode: 'gyors' satisfies GameMode })}
          />
        </div>
        {settings.mode === 'egyeni' && (
          <>
            <h2 className="setup-subhead">Rablás</h2>
            <div className="segmented">
              <button
                type="button"
                className={settings.allowSteal ? 'is-on' : ''}
                aria-pressed={settings.allowSteal}
                onClick={() => onChange({ ...settings, allowSteal: true })}
              >
                Lehet
              </button>
              <button
                type="button"
                className={settings.allowSteal ? '' : 'is-on'}
                aria-pressed={!settings.allowSteal}
                onClick={() => onChange({ ...settings, allowSteal: false })}
              >
                Nem lehet
              </button>
            </div>
            <p className="hint">
              {settings.allowSteal
                ? 'Ha valaki nem tudja, a többiek elvihetik a pontot.'
                : 'Ha valaki nem tudja, a kártya pont nélkül megy tovább.'}
            </p>
          </>
        )}
      </section>

      <section className="panel">
        <h2>Pontozás</h2>
        <div className="segmented">
          {(
            [
              ['flat', 'Minden kártya 1 pont'],
              ['weighted', 'Nehézség szerint'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={settings.scoring === value ? 'is-on' : ''}
              aria-pressed={settings.scoring === value}
              onClick={() => onChange({ ...settings, scoring: value satisfies ScoringMode })}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="hint">
          {settings.scoring === 'flat'
            ? 'Minden helyes válasz 1 pont, a nehézségtől függetlenül.'
            : 'A könnyebb kártya kevesebbet, a trükkös többet ér.'}
        </p>
      </section>

      <section className="panel">
        <h2>Meddig tartson</h2>
        <div className="segmented">
          {(
            [
              ['manual', 'Amíg akarjuk'],
              ['rounds', 'Kártyaszám'],
              ['minutes', 'Idő'],
              ['deck', 'Egész pakli'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={settings.endType === value ? 'is-on' : ''}
              aria-pressed={settings.endType === value}
              onClick={() => onChange({ ...settings, endType: value satisfies EndType })}
            >
              {label}
            </button>
          ))}
        </div>
        {settings.endType === 'rounds' && (
          <>
            <div className="segmented sub">
              {ROUND_OPTIONS.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={settings.rounds === value ? 'is-on' : ''}
                  aria-pressed={settings.rounds === value}
                  onClick={() => onChange({ ...settings, rounds: value })}
                >
                  {value}
                </button>
              ))}
            </div>
            <p className="hint">
              {settings.mode === 'egyeni' ? 'Ennyi kártya jut minden játékosnak.' : 'Ennyi kártya lesz a partiban.'}
            </p>
          </>
        )}
        {settings.endType === 'manual' && (
          <p className="hint">A parti addig tart, amíg játék közben a Befejezés gombbal le nem állítjátok.</p>
        )}
        {settings.endType === 'minutes' && (
          <div className="segmented sub">
            {MINUTE_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                className={settings.minutes === value ? 'is-on' : ''}
                aria-pressed={settings.minutes === value}
                onClick={() => onChange({ ...settings, minutes: value })}
              >
                {value} perc
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Visszaszámláló</h2>
        <div className="segmented">
          {(
            [
              ['off', 'Nincs'],
              ['porgos', 'Pörgős'],
              ['normal', 'Normál'],
              ['laza', 'Laza'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={settings.timer === value ? 'is-on' : ''}
              aria-pressed={settings.timer === value}
              onClick={() => onChange({ ...settings, timer: value satisfies TimerMode })}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="hint">A pörgős mód rövid időt ad, a laza többet a hosszú feladatokra is.</p>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Nehézség</h2>
        </div>
        <div className="chip-wrap">
          {(
            [
              ['konnyu', 'Könnyű'],
              ['kozepes', 'Közepes'],
              ['nehez', 'Nehéz'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={settings.difficulties.includes(value) ? 'filter-chip is-on' : 'filter-chip'}
              onClick={() => toggleDifficulty(value)}
              aria-pressed={settings.difficulties.includes(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Kategóriák</h2>
          <button
            className="btn btn-text"
            type="button"
            onClick={() =>
              onChange({
                ...settings,
                categories:
                  settings.categories.length === categories.length ? [] : categories.map((category) => category.id),
              })
            }
          >
            {settings.categories.length === categories.length ? 'Egyik sem' : 'Mind'}
          </button>
        </div>
        <button className="btn btn-text category-help-link" type="button" onClick={onCategoryHelp}>
          Melyiknél mit kell csinálni?
        </button>
        <div className="chip-wrap">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={settings.categories.includes(category.id) ? 'filter-chip is-on' : 'filter-chip'}
              onClick={() => toggleCategory(category.id)}
              aria-pressed={settings.categories.includes(category.id)}
              title={category.blurb}
            >
              {category.label}
              <small>{category.count}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="setup-bar">
        <p>{available > 0 ? `${available} kártya van a pakliban` : 'Ezzel a szűréssel üres a pakli.'}</p>
        <button className="btn btn-primary" type="button" disabled={!canStart} onClick={onStart}>
          Indulás
        </button>
      </div>
    </main>
  )
}

function ModeButton({
  active,
  title,
  text,
  onClick,
}: {
  active: boolean
  title: string
  text: string
  onClick: () => void
}) {
  return (
    <button type="button" className={active ? 'mode-card is-on' : 'mode-card'} onClick={onClick} aria-pressed={active}>
      <strong>{title}</strong>
      <span>{text}</span>
    </button>
  )
}
