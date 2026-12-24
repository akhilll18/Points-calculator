import type { FormEvent } from 'react'
import { ArrowRight, Trash2, Users } from 'lucide-react'
import { PlayerInput } from '../components/PlayerInput'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'

type SetupViewProps = {
  players: string[]
  playerName: string
  onPlayerNameChange: (name: string) => void
  onAddPlayer: (event: FormEvent<HTMLFormElement>) => void
  onRemovePlayer: (name: string) => void
  onStartGame: () => void
}

export function SetupView({ players, playerName, onPlayerNameChange, onAddPlayer, onRemovePlayer, onStartGame }: SetupViewProps) {
  return <main className="page-shell setup-page">
    <div className="page-heading"><p className="eyebrow">NEW GAME</p><h1>Add players</h1><p>Keep a running total for everyone at the table.</p></div>
    <Card className="setup-card">
      <CardHeader className="setup-card-header"><CardTitle>Players <span className="count-pill">{players.length}</span></CardTitle><span className="setup-hint">At least 2 to start</span></CardHeader>
      <CardContent className="setup-card-content">
        <PlayerInput value={playerName} onChange={onPlayerNameChange} onSubmit={onAddPlayer} />
        {players.length === 0 ? <div className="empty-players"><Users size={20} /><span>No players yet</span></div> : <ul className="player-list">{players.map((player, index) => <li className="player-list-item" key={player}><span className="player-order">{String(index + 1).padStart(2, '0')}</span><span className="player-list-name">{player}</span><button className="icon-button remove-player" type="button" title={`Remove ${player}`} aria-label={`Remove ${player}`} onClick={() => onRemovePlayer(player)}><Trash2 size={15} /></button></li>)}</ul>}
        <div className="setup-footer"><span>{players.length} player{players.length === 1 ? '' : 's'} added</span><Button onClick={onStartGame} disabled={players.length < 2}>Start Game <ArrowRight size={16} /></Button></div>
      </CardContent>
    </Card>
  </main>
}