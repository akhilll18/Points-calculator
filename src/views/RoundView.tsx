import { useState } from 'react'
import { Flag, Save } from 'lucide-react'
import { ScoreTable } from '../components/ScoreTable'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import type { Round } from '../types'

type RoundViewProps = {
  players: string[]
  rounds: Round[]
  draftScores: Record<string, string>
  maxLimit: number
  onScoreChange: (player: string, value: string) => void
  onScoreCommit: (player: string, value: string) => void
  onSaveRound: () => void
  onEndGame: () => void
}

export function RoundView({ players, rounds, draftScores, maxLimit, onScoreChange, onScoreCommit, onSaveRound, onEndGame }: RoundViewProps) {
  const [confirmEnd, setConfirmEnd] = useState(false)
  return <main className="page-shell round-page">
    <div className="round-heading"><div><p className="eyebrow">ROUND {rounds.length + 1}</p><h1>Enter this round's points</h1><p>Record the points each player reported. Empty inputs count as zero.</p></div><Button variant="outline" className="end-game-button" onClick={() => setConfirmEnd(true)}><Flag size={15} /> End Game</Button></div>
    <div className="round-layout">
      <Card className="score-entry-card"><CardHeader className="section-card-header"><CardTitle>Points by player</CardTitle><span className="section-caption">0–40 points</span></CardHeader><CardContent className="score-inputs">{players.map((player, index) => <label className="score-input-row" key={player}><span className="input-player"><span className="player-order">{String(index + 1).padStart(2, '0')}</span>{player}</span><span className="score-field"><Input type="number" min="0" max="40" inputMode="numeric" value={draftScores[player] ?? ''} placeholder="0" aria-label={`${player} score`} onChange={(event) => onScoreChange(player, event.target.value)} onBlur={(event) => onScoreCommit(player, event.currentTarget.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} /><span>pts</span></span></label>)}<Button className="save-round-button" onClick={onSaveRound}><Save size={16} /> Save Round</Button></CardContent></Card>
      <Card className="live-table-card"><CardHeader className="section-card-header"><CardTitle>Score table</CardTitle><span className="section-caption">Lowest total leads</span></CardHeader><CardContent className="live-table-content"><ScoreTable players={players} rounds={rounds} draftScores={draftScores} maxLimit={maxLimit} mode="playing" /></CardContent></Card>
    </div>
    <Dialog open={confirmEnd} onOpenChange={setConfirmEnd}><DialogContent className="end-dialog"><DialogHeader><DialogTitle>End this game?</DialogTitle><DialogDescription>Final standings will use all saved rounds. Unsaved points will be discarded.</DialogDescription></DialogHeader><DialogFooter className="dialog-actions"><Button variant="outline" onClick={() => setConfirmEnd(false)}>Keep playing</Button><Button variant="destructive" onClick={() => { setConfirmEnd(false); onEndGame() }}>End Game</Button></DialogFooter></DialogContent></Dialog>
  </main>
}