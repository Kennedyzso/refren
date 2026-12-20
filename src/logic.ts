import { cards } from './deck.ts'
import type { Action, Card, Difficulty, GameState, Player, Settings, TimerMode } from './types.ts'

export const PLAYER_COLORS = [
  '#e8a317',
  '#c43b78',
  '#0f7a62',
  '#c46a12',
  '#6d3cc9',
  '#b42334',
  '#0b6e91',
  '#4d6b12',
  '#8a3d62',
  '#35507a',
  '#0f6b5c',
  '#a15c07',
]

const DIFFICULTIES: Difficulty[] = ['konnyu', 'kozepes', 'nehez']

export function defaultSettings(): Settings {
  return {
    mode: 'egyeni',
    endType: 'manual',
    rounds: 20,
    minutes: 20,
    timer: 'off',
    categories: cards.length ? [...new Set(cards.map((card) => card.categoryId))] : [],
    difficulties: [...DIFFICULTIES],
    sound: true,
    askSong: false,
    scoring: 'flat',
    hideSinging: false,
    singing: 'sing',
    showBanButton: false,
    showBanned: false,
    allowSteal: true,
    actionsUnderCard: true,
  }
}

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swap]
    copy[swap] = current
  }
  return copy
}

export function cardForPlay(card: Card, settings: Settings): Card {
  if (settings.singing !== 'name' || card.kind === 'perform') return card
  return { ...card, headline: softenSinging(card.headline), prompt: softenSinging(card.prompt) }
}

function softenSinging(text: string): string {
  return text
    .replace(/Énekelj el/g, 'Mondj')
    .replace(/énekelj el/g, 'mondj')
    .replace(/Énekeld el/g, 'Mondd')
    .replace(/énekeld el/g, 'mondd')
    .replace(/Énekelj/g, 'Mondj')
    .replace(/énekelj/g, 'mondj')
    .replace(/Énekeld/g, 'Mondd')
    .replace(/énekeld/g, 'mondd')
}

export function requiresSinging(card: Card): boolean {
  const text = `${card.headline} ${card.prompt}`
  return /énekelj|énekeld|dúdolj|fütyülj|énekelnie kell|énekléshez|refrénjével válaszolj|kezdj el egy(?: magyar)? dalt/i.test(text)
}

export function filterCards(settings: Settings, bannedIds: readonly string[] = []): Card[] {
  const selectedCategories = new Set(settings.categories)
  const selectedDifficulties = new Set(settings.difficulties)
  const hidden = new Set(settings.showBanned ? [] : bannedIds)
  return cards.filter(
    (card) =>
      selectedCategories.has(card.categoryId) &&
      selectedDifficulties.has(card.difficulty) &&
      !hidden.has(card.id) &&
      !(settings.hideSinging && requiresSinging(card)) &&
      !(settings.mode === 'gyors' && card.needsTurnOrder),
  )
}

export function cardPoints(card: Card, settings: Settings): number {
  return settings.scoring === 'flat' ? 1 : card.points
}

export function timerSeconds(card: Card, mode: TimerMode): number | null {
  if (mode === 'off') return null
  const factor = mode === 'porgos' ? 0.62 : mode === 'laza' ? 1.7 : 1
  return Math.max(4, Math.round(card.seconds * factor))
}

export function foldSong(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function createGame(settings: Settings, names: string[], bannedIds: readonly string[] = []): GameState {
  const deck = shuffle(filterCards(settings, bannedIds))
  if (deck.length === 0) {
    throw new Error('A választott szűrőkkel nincs kártya.')
  }
  const players: Player[] = names.map((name, index) => ({
    id: `p-${index + 1}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    score: 0,
    won: 0,
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
  }))
  const [current, ...drawPile] = deck
  return {
    settings: {
      ...settings,
      categories: [...settings.categories],
      difficulties: [...settings.difficulties],
    },
    players,
    turn: 0,
    drawPile,
    discardPile: [],
    current,
    phase: 'live',
    claimReturn: 'live',
    pendingPlayerId: null,
    pendingStolen: false,
    lastScorerId: null,
    lastStolen: false,
    roundsPlayed: 0,
    log: [],
    startedAt: Date.now(),
    usedSongs: [],
    notice: null,
    songClash: false,
    ending: false,
    timedOut: false,
    history: [],
  }
}

function pullNext(state: GameState): Pick<GameState, 'current' | 'drawPile' | 'discardPile' | 'notice' | 'phase'> | null {
  if (state.drawPile.length > 0) {
    const [current, ...drawPile] = state.drawPile
    return { current, drawPile, discardPile: state.discardPile, notice: null, phase: 'live' }
  }
  if (state.settings.endType === 'deck' || state.discardPile.length === 0) return null
  const avoidId = state.discardPile[state.discardPile.length - 1]?.id
  let reshuffled = shuffle(state.discardPile)
  if (reshuffled.length > 1 && reshuffled[0]?.id === avoidId) {
    const [first, second, ...rest] = reshuffled
    reshuffled = [second, first, ...rest]
  }
  const [current, ...drawPile] = reshuffled
  return {
    current,
    drawPile,
    discardPile: [],
    notice: 'A pakli elfogyott, újrakevertük.',
    phase: 'live',
  }
}

export function roundTarget(settings: Settings, playerCount: number): number {
  const players = Math.max(1, playerCount)
  return settings.mode === 'egyeni' ? settings.rounds * players : settings.rounds
}

function shouldFinish(state: GameState): boolean {
  if (state.ending && state.settings.endType === 'minutes') return true
  if (state.settings.endType === 'rounds' && state.roundsPlayed >= roundTarget(state.settings, state.players.length)) return true
  if (state.settings.endType === 'minutes') {
    const elapsed = Date.now() - state.startedAt
    if (elapsed >= state.settings.minutes * 60_000) return true
  }
  if (state.settings.endType === 'deck' && state.drawPile.length === 0) return true
  return false
}

function noteOf(state: GameState, kind: 'score' | 'miss', playerId: string | null, stolen: boolean, points: number) {
  return {
    kind,
    playerId,
    stolen,
    points,
    category: state.current.category,
    difficulty: state.current.difficulty,
  }
}

function award(state: GameState, playerId: string, stolen: boolean, title: string): GameState {
  const clean = title.trim()
  const points = cardPoints(state.current, state.settings)
  return {
    ...state,
    log: [...(state.log ?? []), noteOf(state, 'score', playerId, stolen, points)],
    players: state.players.map((player) =>
      player.id === playerId ? { ...player, score: player.score + points, won: player.won + 1 } : player,
    ),
    usedSongs: clean ? [...state.usedSongs, clean] : state.usedSongs,
    phase: 'scored',
    lastScorerId: playerId,
    lastStolen: stolen,
    roundsPlayed: state.roundsPlayed + 1,
    discardPile: [...state.discardPile, state.current],
    pendingPlayerId: null,
    pendingStolen: false,
    songClash: false,
    notice: null,
    timedOut: false,
  }
}

export function withSingingSetting(state: GameState, hideSinging: boolean): GameState {
  const nextSettings = { ...state.settings, hideSinging }
  if (hideSinging) {
    const drawPile = state.drawPile.filter((card) => !requiresSinging(card))
    const discardPile = state.discardPile.filter((card) => !requiresSinging(card))
    if (!requiresSinging(state.current)) return { ...state, settings: nextSettings, drawPile, discardPile }
    const next = pullNext({ ...state, settings: nextSettings, drawPile, discardPile })
    if (!next) return { ...state, settings: nextSettings, phase: 'over', drawPile: [], discardPile }
    return freshTurn({ ...state, settings: nextSettings, drawPile, discardPile }, next, false)
  }
  const present = new Set([
    state.current.id,
    ...state.drawPile.map((card) => card.id),
    ...state.discardPile.map((card) => card.id),
  ])
  const allowed = new Set(filterCards(nextSettings, []).map((card) => card.id))
  const restored = cards.filter((card) => requiresSinging(card) && allowed.has(card.id) && !present.has(card.id))
  if (restored.length === 0) return { ...state, settings: nextSettings }
  const drawPile = [...state.drawPile]
  for (const card of shuffle(restored)) {
    drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, card)
  }
  return { ...state, settings: nextSettings, drawPile }
}

export function restoreBannedCard(state: GameState, cardId: string): GameState {
  const card = cards.find((item) => item.id === cardId)
  if (!card) return state
  if (!state.settings.categories.includes(card.categoryId) || !state.settings.difficulties.includes(card.difficulty)) {
    return state
  }
  const present =
    state.current.id === card.id ||
    state.drawPile.some((item) => item.id === card.id) ||
    state.discardPile.some((item) => item.id === card.id)
  if (present) return state
  const drawPile = [...state.drawPile]
  drawPile.splice(Math.floor(Math.random() * (drawPile.length + 1)), 0, card)
  return { ...state, drawPile }
}

export function withBannedSetting(state: GameState, showBanned: boolean, bannedIds: readonly string[]): GameState {
  const nextSettings = { ...state.settings, showBanned }
  if (showBanned) {
    const present = new Set([
      state.current.id,
      ...state.drawPile.map((card) => card.id),
      ...state.discardPile.map((card) => card.id),
    ])
    const allowed = new Set(filterCards({ ...nextSettings, showBanned: true }, []).map((card) => card.id))
    const restored = cards.filter((card) => bannedIds.includes(card.id) && allowed.has(card.id) && !present.has(card.id))
    return {
      ...state,
      settings: nextSettings,
      discardPile: restored.length > 0 ? [...state.discardPile, ...shuffle(restored)] : state.discardPile,
    }
  }
  const drawPile = state.drawPile.filter((card) => !bannedIds.includes(card.id))
  const discardPile = state.discardPile.filter((card) => !bannedIds.includes(card.id))
  if (!bannedIds.includes(state.current.id)) {
    return { ...state, settings: nextSettings, drawPile, discardPile }
  }
  const next = pullNext({ ...state, settings: nextSettings, drawPile, discardPile })
  if (!next) return { ...state, settings: nextSettings, phase: 'over', drawPile: [], discardPile }
  return freshTurn({ ...state, settings: nextSettings, drawPile, discardPile }, next, false)
}

const UNDO_LIMIT = 5

function remember(before: GameState, after: GameState): GameState {
  const history = [...(before.history ?? []), { ...before, history: [] }].slice(-UNDO_LIMIT)
  return { ...after, history }
}

function freshTurn(state: GameState, next: NonNullable<ReturnType<typeof pullNext>>, advance: boolean): GameState {
  return {
    ...state,
    ...next,
    turn: advance ? (state.turn + 1) % state.players.length : state.turn,
    claimReturn: 'live',
    pendingPlayerId: null,
    pendingStolen: false,
    lastScorerId: null,
    lastStolen: false,
    songClash: false,
    timedOut: false,
  }
}

export function reduceGame(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'dismiss-notice':
      return { ...state, notice: null }
    case 'flag-ending':
      return state.ending ? state : { ...state, ending: true }
    case 'finish':
      return state.phase === 'over' ? state : remember(state, { ...state, phase: 'over' })
    case 'undo': {
      const history = state.history ?? []
      const previous = history[history.length - 1]
      if (!previous) return state
      return { ...previous, history: history.slice(0, -1) }
    }
    case 'begin-claim': {
      if (state.phase !== 'live' && state.phase !== 'steal') return state
      if (!state.settings.askSong) return remember(state, award(state, action.playerId, action.stolen, ''))
      return {
        ...state,
        phase: 'claim',
        claimReturn: state.phase,
        pendingPlayerId: action.playerId,
        pendingStolen: action.stolen,
        songClash: false,
        notice: null,
      }
    }
    case 'cancel-claim': {
      if (state.phase !== 'claim') return state
      return {
        ...state,
        phase: state.claimReturn,
        pendingPlayerId: null,
        pendingStolen: false,
        songClash: false,
        notice: null,
      }
    }
    case 'commit-claim': {
      if (state.phase !== 'claim' || !state.pendingPlayerId) return state
      const title = action.title.trim()
      const folded = title ? foldSong(title) : ''
      const duplicate = folded.length > 0 && state.usedSongs.some((song) => foldSong(song) === folded)
      if (duplicate && !action.force) {
        return {
          ...state,
          songClash: true,
          notice: 'Ez a dal már volt ebben a partijban.',
        }
      }
      return remember(state, award(state, state.pendingPlayerId, state.pendingStolen, title))
    }
    case 'open-steal': {
      if (state.phase !== 'live') return state
      if (!state.settings.allowSteal || state.players.length < 2) {
        return remember(state, {
          ...state,
          log: [...(state.log ?? []), noteOf(state, 'miss', null, false, 0)],
          phase: 'discarded',
          roundsPlayed: state.roundsPlayed + 1,
          discardPile: [...state.discardPile, state.current],
          lastScorerId: null,
          lastStolen: false,
          timedOut: false,
          notice: null,
        })
      }
      return remember(state, { ...state, phase: 'steal', notice: null, timedOut: state.timedOut })
    }
    case 'nobody': {
      if (state.phase !== 'live' && state.phase !== 'steal') return state
      return remember(state, {
        ...state,
        log: [...(state.log ?? []), noteOf(state, 'miss', null, false, 0)],
        phase: 'discarded',
        roundsPlayed: state.roundsPlayed + 1,
        discardPile: [...state.discardPile, state.current],
        lastScorerId: null,
        lastStolen: false,
        timedOut: false,
        notice: null,
        songClash: false,
      })
    }
    case 'timeout': {
      if (state.phase !== 'live') return state
      if (state.settings.mode === 'gyors' || state.players.length < 2 || !state.settings.allowSteal) {
        return { ...state, timedOut: true }
      }
      return { ...state, phase: 'steal', timedOut: true, notice: null }
    }
    case 'ban': {
      if (state.phase !== 'live' && state.phase !== 'steal') return state
      const discardPile = state.discardPile.filter((card) => card.id !== state.current.id)
      const drawPile = state.drawPile.filter((card) => card.id !== state.current.id)
      const next = pullNext({ ...state, discardPile, drawPile })
      if (!next) return { ...state, phase: 'over', discardPile, drawPile: [] }
      return { ...freshTurn({ ...state, discardPile, drawPile }, next, false), notice: 'Ezt a kártyát kivettük a pakliból.' }
    }
    case 'skip': {
      if (state.phase !== 'live' && state.phase !== 'steal') return state
      const discardPile = [...state.discardPile, state.current]
      const next = pullNext({ ...state, discardPile, drawPile: state.drawPile })
      if (!next) return remember(state, { ...state, phase: 'over', discardPile, drawPile: [] })
      return remember(state, freshTurn({ ...state, discardPile }, next, false))
    }
    case 'next': {
      if (state.phase !== 'scored' && state.phase !== 'discarded') return state
      if (shouldFinish(state)) return remember(state, { ...state, phase: 'over' })
      const next = pullNext(state)
      if (!next) return remember(state, { ...state, phase: 'over' })
      return remember(state, freshTurn(state, next, state.settings.mode === 'egyeni'))
    }
    default:
      return state
  }
}

export function difficultyLabel(difficulty: Difficulty): string {
  if (difficulty === 'konnyu') return 'Könnyű'
  if (difficulty === 'kozepes') return 'Közepes'
  return 'Nehéz'
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export type PartyLine = { title: string; detail: string }

export function partyStats(game: GameState, elapsedMs: number): { facts: PartyLine[]; jokes: PartyLine[] } {
  const log = game.log ?? []
  const scores = log.filter((note) => note.kind === 'score')
  const misses = log.filter((note) => note.kind === 'miss')
  const facts: PartyLine[] = []
  const jokes: PartyLine[] = []
  const totalPoints = game.players.reduce((sum, player) => sum + player.score, 0)
  const ranking = rankedPlayers(game.players)
  const nameOf = (id: string | null) => game.players.find((player) => player.id === id)?.name

  facts.push({
    title: 'Mérleg',
    detail: `${totalPoints} pont gyűlt össze, ${game.roundsPlayed} kártyán.`,
  })

  if (game.roundsPlayed > 0 && elapsedMs >= 1000) {
    const seconds = Math.max(1, Math.round(elapsedMs / game.roundsPlayed / 1000))
    facts.push({ title: 'Tempó', detail: `Egy kártyára átlagosan ${seconds} másodperc jutott.` })
    if (seconds <= 8 && game.roundsPlayed >= 4) {
      jokes.push({ title: 'Száguldás', detail: 'A refrén is alig ért a végéig, mire jött a következő lap.' })
    } else if (seconds >= 40 && game.roundsPlayed >= 3) {
      jokes.push({ title: 'Alapos munka', detail: 'Minden kártyára jutott gondolkodás, vagy egy kisebb vita.' })
    }
  }

  if (scores.length > 0) {
    const counts = new Map<string, number>()
    for (const note of scores) counts.set(note.category, (counts.get(note.category) ?? 0) + 1)
    const [category, count] = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'hu'))[0]
    facts.push({ title: 'Legtöbbet hozó kategória', detail: `${category}: ${count} eltalált kártya.` })
  }

  const hard = scores.filter((note) => note.difficulty === 'nehez').length
  if (hard > 0) facts.push({ title: 'Nehéz feladatok', detail: `${hard} nehéz kártyát oldottatok meg.` })

  if (game.usedSongs.length > 0) {
    facts.push({ title: 'Feljegyzett dal', detail: `${game.usedSongs.length} cím került a listára.` })
  }

  const steals = scores.filter((note) => note.stolen)
  if (game.settings.mode === 'egyeni' && game.players.length > 1) {
    facts.push({
      title: 'Rablás',
      detail: steals.length === 0 ? 'Ebben a partiban nem volt rablás.' : `${steals.length} kártyát rablással vittek el.`,
    })
    if (steals.length === 0 && game.roundsPlayed >= 4) {
      jokes.push({ title: 'Sportszerűség', detail: 'Senki nem nyúlt a másik köre után. Gyanúsan rendes társaság.' })
    }
  }

  if (ranking.length > 1 && ranking[0].place === 1 && ranking[1].place > 1) {
    const gap = ranking[0].score - ranking[1].score
    facts.push({ title: 'Előny', detail: `${ranking[0].name} ${gap} ponttal előzte a másodikat.` })
    if (gap === 1) jokes.push({ title: 'Hajszál', detail: 'Egy ponton múlott. A visszavágó itt kezdődik.' })
  }

  const quiet = game.players.filter((player) => player.score === 0)
  if (quiet.length === 1 && game.players.length > 1 && totalPoints > 0) {
    jokes.push({ title: 'Csendes résztvevő', detail: `${quiet[0].name} pont nélkül ért végig. A társaság attól még teljes.` })
  }

  if (game.players.length > 1 && totalPoints > 0 && ranking[0].score === totalPoints) {
    jokes.push({ title: 'Egyszemélyes műsor', detail: `${ranking[0].name} vitte az összes pontot.` })
  }

  if (steals.length >= 2) {
    const byThief = new Map<string, number>()
    for (const note of steals) {
      if (!note.playerId) continue
      byThief.set(note.playerId, (byThief.get(note.playerId) ?? 0) + 1)
    }
    const [thiefId, stolenCount] = [...byThief.entries()].sort((a, b) => b[1] - a[1])[0] ?? []
    const thief = nameOf(thiefId ?? null)
    if (thief && stolenCount >= 2) {
      jokes.push({ title: 'A parti rablója', detail: `${thief} ${stolenCount} kártyát vitt el mások elől.` })
    }
  }

  if (misses.length >= 2 && misses.length > scores.length) {
    jokes.push({ title: 'Megfejtésre vár', detail: `${misses.length} kártyára nem érkezett válasz.` })
  }

  return { facts, jokes: jokes.slice(0, 3) }
}

export function rankedPlayers(players: Player[]): Array<Player & { place: number }> {
  const sorted = [...players].sort((a, b) => b.score - a.score || b.won - a.won || a.name.localeCompare(b.name, 'hu'))
  let place = 1
  return sorted.map((player, index) => {
    if (index > 0 && player.score < sorted[index - 1].score) place = index + 1
    return { ...player, place }
  })
}
