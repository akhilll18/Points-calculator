import { useEffect, useState, type FormEvent } from 'react'
import { Dices } from 'lucide-react'
import { VoiceToggle } from './components/VoiceToggle'
import { Toaster } from './components/ui/toaster'
import { useToast } from './hooks/use-toast'
import { FinalView } from './views/FinalView'
import { RoundView } from './views/RoundView'
import { SetupView } from './views/SetupView'
import { calculateTotals, getWinner } from './lib/scoring'
import { loadTracker, saveTracker } from './lib/storage'
import { speak, speechSupported } from './lib/speech'
import type { TrackerState } from './types'

const EMPTY_DRAFT: Record<string, string> = {}

function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('uno-theme-v1') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('light', theme === 'light')
    root.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('uno-theme-v1', theme)
    } catch {
      return
    }
  }, [theme])

  function toggle() {
    setTheme((current) => current === 'dark' ? 'light' : 'dark')
  }

  return { theme, toggle }
}

function App() {
  const [tracker, setTracker] = useState<TrackerState>(() => loadTracker())
  const [draftScores, setDraftScores] = useState<Record<string, string>>(EMPTY_DRAFT)
  const [playerName, setPlayerName] = useState('')
  const { toast } = useToast()
  const { theme, toggle: toggleTheme } = useTheme()

  useEffect(() => saveTracker(tracker), [tracker])

  function notify(title: string, description?: string, variant: 'default' | 'destructive' = 'default') {
    toast({ title, description, variant })
  }

  function addPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = playerName.trim().replace(/\s+/g, ' ')
    if (!name) return
    if (tracker.players.some((player) => player.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      window.alert('That player has already been added.')
      return
    }
    setTracker((current) => ({ ...current, players: [...current.players, name] }))
    setPlayerName('')
    notify('Player added', `${name} is in the game.`)
  }

  function removePlayer(name: string) {
    setTracker((current) => ({ ...current, players: current.players.filter((player) => player !== name) }))
  }

  function startGame() {
    if (tracker.players.length < 2) return
    setTracker((current) => ({ ...current, phase: 'playing', rounds: [] }))
    setDraftScores(EMPTY_DRAFT)
  }

  function changeScore(player: string, value: string) {
    setDraftScores((current) => ({ ...current, [player]: value }))
  }

  function announceScore(player: string, value: string) {
    const score = Math.min(40, Math.max(0, Number(value) || 0))
    if (value.trim()) setDraftScores((current) => ({ ...current, [player]: String(score) }))
    speak(`${player} scored ${score}`, tracker.voiceEnabled)
  }

  function saveRound() {
    if (tracker.players.every((player) => !(draftScores[player] ?? '').trim())) {
      notify('No scores entered', 'Enter at least one score before saving this round.', 'destructive')
      return
    }
    const round = Object.fromEntries(tracker.players.map((player) => [player, Math.min(40, Math.max(0, Number(draftScores[player]) || 0))]))
    const roundNumber = tracker.rounds.length + 1
    setTracker((current) => ({ ...current, rounds: [...current.rounds, round] }))
    setDraftScores(EMPTY_DRAFT)
    notify('Round saved', `Round ${roundNumber} scores have been added.`)
    speak(`Round ${roundNumber} saved`, tracker.voiceEnabled)
  }

  function endGame() {
    const totals = calculateTotals(tracker.players, tracker.rounds)
    const winner = getWinner(tracker.players, totals)
    setTracker((current) => ({ ...current, phase: 'finished' }))
    if (winner) speak(`${winner} wins the game!`, tracker.voiceEnabled)
    notify('Game ended', winner ? `${winner} wins with the lowest total.` : 'Final standings are ready.')
  }

  function newGame() {
    setTracker((current) => ({
      players: [],
      rounds: [],
      phase: 'setup',
      voiceEnabled: current.voiceEnabled,
      maxLimit: current.maxLimit,
    }))
    setDraftScores(EMPTY_DRAFT)
    setPlayerName('')
  }

  return (
    <div className="app-frame">
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><Dices size={18} /></span><span>Cards <b>POINTS</b></span></div>
        <div className="topbar-actions">
          {tracker.phase !== 'setup' && <span className="phase-label">{tracker.rounds.length} {tracker.rounds.length === 1 ? 'ROUND' : 'ROUNDS'}</span>}
          <button className="icon-button" type="button" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {theme === 'dark' ? <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>}
          </button>
          {speechSupported() && <VoiceToggle enabled={tracker.voiceEnabled} onChange={(voiceEnabled) => setTracker((current) => ({ ...current, voiceEnabled }))} />}
        </div>
      </header>
      {tracker.phase === 'setup' && <SetupView players={tracker.players} playerName={playerName} onPlayerNameChange={setPlayerName} onAddPlayer={addPlayer} onRemovePlayer={removePlayer} onStartGame={startGame} />}
      {tracker.phase === 'playing' && <RoundView players={tracker.players} rounds={tracker.rounds} draftScores={draftScores} maxLimit={tracker.maxLimit} onScoreChange={changeScore} onScoreCommit={announceScore} onSaveRound={saveRound} onEndGame={endGame} />}
      {tracker.phase === 'finished' && <FinalView players={tracker.players} rounds={tracker.rounds} maxLimit={tracker.maxLimit} onNewGame={newGame} />}
      <footer className="app-footer"><span>Cards POINTS TRACKER</span><span>Local game · Your scores stay on this device</span></footer>
      <Toaster />
    </div>
  )
}

export default App