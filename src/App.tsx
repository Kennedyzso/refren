import { useEffect, useState } from 'react'
import { unlockAudio } from './audio.ts'
import { createGame, reduceGame, restoreBannedCard, withBannedSetting, withSingingSetting } from './logic.ts'
import { BannedScreen } from './screens/BannedScreen.tsx'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { PlayScreen } from './screens/PlayScreen.tsx'
import { ResultsScreen } from './screens/ResultsScreen.tsx'
import { RulesScreen } from './screens/RulesScreen.tsx'
import { SettingsScreen } from './screens/SettingsScreen.tsx'
import { SetupScreen } from './screens/SetupScreen.tsx'
import { loadBanned, loadGame, loadSaved, saveBanned, saveGame, saveSaved } from './storage.ts'
import type { GameState, Settings } from './types.ts'

type Screen = 'home' | 'rules' | 'settings' | 'setup' | 'play' | 'results' | 'banned'

export default function App() {
  const saved = loadSaved()
  const restored = loadGame()
  const [screen, setScreen] = useState<Screen>(restored ? (restored.phase === 'over' ? 'results' : 'play') : 'home')
  const [settings, setSettings] = useState<Settings>(saved.settings)
  const [names, setNames] = useState<string[]>(saved.names)
  const initialBanned = loadBanned()
  const [bannedIds, setBannedIds] = useState<string[]>(initialBanned)
  const [game, setGame] = useState<GameState | null>(() => {
    if (!restored) return null
    const patched = {
      ...restored,
      settings: {
        ...restored.settings,
        askSong: saved.settings.askSong,
        scoring: saved.settings.scoring,
        hideSinging: saved.settings.hideSinging,
        singing: saved.settings.singing,
        showBanButton: saved.settings.showBanButton,
        showBanned: saved.settings.showBanned,
        allowSteal: saved.settings.allowSteal,
        actionsUnderCard: saved.settings.actionsUnderCard,
      },
    }
    return withSingingSetting(withBannedSetting(patched, saved.settings.showBanned, initialBanned), saved.settings.hideSinging)
  })
  const [homeBack, setHomeBack] = useState<Screen>('home')
  const [settingsBack, setSettingsBack] = useState<Screen>('home')
  const [rulesAnchor, setRulesAnchor] = useState<string | null>(null)

  useEffect(() => {
    saveSaved(settings, names)
  }, [settings, names])

  useEffect(() => {
    saveGame(game)
  }, [game])

  useEffect(() => {
    saveBanned(bannedIds)
  }, [bannedIds])

  const view: Screen = screen === 'play' && game?.phase === 'over' ? 'results' : screen

  useEffect(() => {
    if (view === 'rules' && rulesAnchor) {
      document.getElementById(rulesAnchor)?.scrollIntoView({ block: 'start' })
      return
    }
    window.scrollTo(0, 0)
  }, [view, rulesAnchor])

  function changeSettings(next: Settings) {
    setSettings(next)
    setGame((current) => {
      if (!current) return current
      const patched = {
        ...current,
        settings: {
          ...current.settings,
          askSong: next.askSong,
          showBanButton: next.showBanButton,
          hideSinging: next.hideSinging,
          singing: next.singing,
          allowSteal: next.allowSteal,
          actionsUnderCard: next.actionsUnderCard,
        },
        phase: current.phase === 'steal' && !next.allowSteal ? 'live' : current.phase,
      }
      const withBan = current.settings.showBanned === next.showBanned ? patched : withBannedSetting(patched, next.showBanned, bannedIds)
      if (current.settings.hideSinging === next.hideSinging) return withBan
      return withSingingSetting(withBan, next.hideSinging)
    })
  }

  function restoreBanned(cardId: string) {
    setGame((current) => {
      if (!current) return current
      return restoreBannedCard(current, cardId)
    })
    setBannedIds((current) => current.filter((id) => id !== cardId))
  }

  function clearBanned() {
    setGame((current) => {
      if (!current) return current
      const restoredGame = withBannedSetting(current, true, bannedIds)
      return { ...restoredGame, settings: { ...restoredGame.settings, showBanned: current.settings.showBanned } }
    })
    setBannedIds([])
  }

  function banCurrentCard() {
    let cardId = ''
    setGame((current) => {
      if (!current || (current.phase !== 'live' && current.phase !== 'steal')) return current
      cardId = current.current.id
      return reduceGame(current, { type: 'ban' })
    })
    if (!cardId) return
    const bannedId = cardId
    setBannedIds((current) => (current.includes(bannedId) ? current : [...current, bannedId]))
  }

  function startGame(nextNames = names) {
    unlockAudio()
    const next = createGame(settings, nextNames, settings.showBanned ? [] : bannedIds)
    setNames(nextNames)
    setGame(next)
    setScreen('play')
  }

  return (
    <>
      {view === 'home' && (
        <HomeScreen
          savedGame={game}
          onPlay={() => setScreen('setup')}
          onResume={() => setScreen(game?.phase === 'over' ? 'results' : 'play')}
          onRules={() => {
            setHomeBack('home')
            setRulesAnchor(null)
            setScreen('rules')
          }}
          onSettings={() => {
            setSettingsBack('home')
            setScreen('settings')
          }}
        />
      )}
      {view === 'settings' && (
        <SettingsScreen
          settings={settings}
          bannedCount={bannedIds.length}
          bannedIds={bannedIds}
          onChange={changeSettings}
          onClearBanned={clearBanned}
          onShowBanned={() => setScreen('banned')}
          onBack={() => setScreen(settingsBack)}
        />
      )}
      {view === 'banned' && (
        <BannedScreen
          bannedIds={bannedIds}
          settings={settings}
          onRestore={restoreBanned}
          onBack={() => setScreen('settings')}
        />
      )}
      {view === 'rules' && <RulesScreen onBack={() => setScreen(homeBack)} />}
      {view === 'setup' && (
        <SetupScreen
          settings={settings}
          names={names}
          bannedIds={bannedIds}
          onChange={setSettings}
          onNames={setNames}
          onBack={() => setScreen('home')}
          onStart={() => startGame(names)}
          onCategoryHelp={() => {
            setHomeBack('setup')
            setRulesAnchor('kategoriak')
            setScreen('rules')
          }}
        />
      )}
      {view === 'play' && game && (
        <PlayScreen
          game={game}
          dispatch={(action) => setGame((current) => (current ? reduceGame(current, action) : current))}
          onQuit={() => {
            setGame(null)
            setScreen('home')
          }}
          onSettings={() => {
            setSettingsBack('play')
            setScreen('settings')
          }}
          onBan={banCurrentCard}
        />
      )}
      {view === 'results' && game && (
        <ResultsScreen
          game={game}
          onAgain={() => startGame(game.players.map((player) => player.name))}
          onHome={() => {
            setGame(null)
            setScreen('home')
          }}
          onUndo={
            (game.history?.length ?? 0) > 0
              ? () => {
                  setGame((current) => (current ? reduceGame(current, { type: 'undo' }) : current))
                  setScreen('play')
                }
              : undefined
          }
        />
      )}
    </>
  )
}
