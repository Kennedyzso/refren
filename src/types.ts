export type Difficulty = 'konnyu' | 'kozepes' | 'nehez'
export type CardKind = 'name' | 'perform'
export type CardLayout = 'keyword' | 'artist' | 'prompt'
export type GameMode = 'egyeni' | 'gyors'
export type EndType = 'rounds' | 'minutes' | 'deck' | 'manual'
export type TimerMode = 'porgos' | 'normal' | 'laza' | 'off'
export type ScoringMode = 'weighted' | 'flat'
export type SingingMode = 'sing' | 'name' | 'off'
export type Phase = 'live' | 'steal' | 'claim' | 'scored' | 'discarded' | 'over'

export type Card = {
  id: string
  categoryId: string
  category: string
  difficulty: Difficulty
  points: number
  seconds: number
  kind: CardKind
  layout: CardLayout
  kicker: string
  headline: string
  prompt: string
  hint: string
  needsTurnOrder: boolean
}

export type CategoryInfo = {
  id: string
  label: string
  blurb: string
  count: number
}

export type Settings = {
  mode: GameMode
  endType: EndType
  rounds: number
  minutes: number
  timer: TimerMode
  categories: string[]
  difficulties: Difficulty[]
  sound: boolean
  askSong: boolean
  scoring: ScoringMode
  hideSinging: boolean
  singing: SingingMode
  showBanButton: boolean
  showBanned: boolean
  allowSteal: boolean
  actionsUnderCard: boolean
}

export type Player = {
  id: string
  name: string
  score: number
  won: number
  color: string
}

export type PlayNote = {
  kind: 'score' | 'miss'
  playerId: string | null
  stolen: boolean
  points: number
  category: string
  difficulty: Difficulty
}

export type GameState = {
  settings: Settings
  players: Player[]
  turn: number
  drawPile: Card[]
  discardPile: Card[]
  current: Card
  phase: Phase
  claimReturn: 'live' | 'steal'
  pendingPlayerId: string | null
  pendingStolen: boolean
  lastScorerId: string | null
  lastStolen: boolean
  roundsPlayed: number
  log: PlayNote[]
  startedAt: number
  usedSongs: string[]
  notice: string | null
  songClash: boolean
  ending: boolean
  timedOut: boolean
  history: GameState[]
}

export type Action =
  | { type: 'begin-claim'; playerId: string; stolen: boolean }
  | { type: 'cancel-claim' }
  | { type: 'commit-claim'; title: string; force?: boolean }
  | { type: 'open-steal' }
  | { type: 'nobody' }
  | { type: 'timeout' }
  | { type: 'next' }
  | { type: 'skip' }
  | { type: 'ban' }
  | { type: 'flag-ending' }
  | { type: 'finish' }
  | { type: 'undo' }
  | { type: 'dismiss-notice' }
