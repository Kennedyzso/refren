import { categories } from './deck.ts'
import { defaultSettings } from './logic.ts'
import type { Difficulty, EndType, GameMode, GameState, ScoringMode, Settings, SingingMode, TimerMode } from './types.ts'

const SETTINGS_KEY = 'refren-settings-v1'
const GAME_KEY = 'refren-game-v1'
const BANNED_KEY = 'refren-banned-v1'
const MAX_AGE_MS = 12 * 60 * 60 * 1000

const MODES: GameMode[] = ['egyeni', 'gyors']
const ENDS: EndType[] = ['rounds', 'minutes', 'deck', 'manual']
const TIMERS: TimerMode[] = ['porgos', 'normal', 'laza', 'off']
const SCORING: ScoringMode[] = ['weighted', 'flat']
const SINGING: SingingMode[] = ['sing', 'name', 'off']
const DIFFS: Difficulty[] = ['konnyu', 'kozepes', 'nehez']

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export function sanitizeSettings(value: Partial<Settings> | undefined): Settings {
  const base = defaultSettings()
  if (!value) return base
  const knownCategories = new Set(categories.map((category) => category.id))
  const categoriesSelected = isStringArray(value.categories)
    ? value.categories.filter((id) => knownCategories.has(id))
    : base.categories
  const difficulties = Array.isArray(value.difficulties)
    ? value.difficulties.filter((item): item is Difficulty => DIFFS.includes(item as Difficulty))
    : base.difficulties
  const singing = SINGING.includes(value.singing as SingingMode)
    ? (value.singing as SingingMode)
    : value.hideSinging === true
      ? 'off'
      : base.singing
  return {
    mode: MODES.includes(value.mode as GameMode) ? (value.mode as GameMode) : base.mode,
    endType: ENDS.includes(value.endType as EndType) ? (value.endType as EndType) : base.endType,
    rounds: typeof value.rounds === 'number' && value.rounds > 0 ? value.rounds : base.rounds,
    minutes: typeof value.minutes === 'number' && value.minutes > 0 ? value.minutes : base.minutes,
    timer: TIMERS.includes(value.timer as TimerMode) ? (value.timer as TimerMode) : base.timer,
    categories: categoriesSelected.length > 0 ? categoriesSelected : base.categories,
    difficulties: difficulties.length > 0 ? difficulties : base.difficulties,
    sound: typeof value.sound === 'boolean' ? value.sound : base.sound,
    askSong: typeof value.askSong === 'boolean' ? value.askSong : base.askSong,
    scoring: SCORING.includes(value.scoring as ScoringMode) ? (value.scoring as ScoringMode) : base.scoring,
    hideSinging: singing === 'off',
    singing,
    showBanButton: typeof value.showBanButton === 'boolean' ? value.showBanButton : base.showBanButton,
    showBanned: typeof value.showBanned === 'boolean' ? value.showBanned : base.showBanned,
    allowSteal: typeof value.allowSteal === 'boolean' ? value.allowSteal : base.allowSteal,
    actionsUnderCard: typeof value.actionsUnderCard === 'boolean' ? value.actionsUnderCard : base.actionsUnderCard,
  }
}

export function loadSaved(): { settings: Settings; names: string[] } {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { settings: defaultSettings(), names: [] }
    const parsed = JSON.parse(raw) as { settings?: Partial<Settings>; names?: unknown }
    return {
      settings: sanitizeSettings(parsed.settings),
      names: isStringArray(parsed.names) ? parsed.names.map((name) => name.trim()).filter(Boolean).slice(0, 12) : [],
    }
  } catch {
    return { settings: defaultSettings(), names: [] }
  }
}

export function saveSaved(settings: Settings, names: string[]) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ settings, names }))
}

export function loadBanned(): string[] {
  try {
    const raw = localStorage.getItem(BANNED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return isStringArray(parsed) ? [...new Set(parsed)] : []
  } catch {
    return []
  }
}

export function saveBanned(ids: readonly string[]) {
  localStorage.setItem(BANNED_KEY, JSON.stringify([...new Set(ids)]))
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { savedAt?: number; game?: GameState }
    if (!parsed.game || !parsed.savedAt || Date.now() - parsed.savedAt > MAX_AGE_MS) {
      localStorage.removeItem(GAME_KEY)
      return null
    }
    if (!parsed.game.current || !Array.isArray(parsed.game.players)) return null
    const history = Array.isArray(parsed.game.history)
      ? parsed.game.history.filter((entry) => entry && entry.current && Array.isArray(entry.players)).slice(-5)
      : []
    return { ...parsed.game, history }
  } catch {
    return null
  }
}

export function saveGame(game: GameState | null) {
  if (!game) {
    localStorage.removeItem(GAME_KEY)
    return
  }
  localStorage.setItem(GAME_KEY, JSON.stringify({ savedAt: Date.now(), game }))
}
