import { useState } from 'react'
import { Crown, RotateCcw, Trophy } from 'lucide-react'
import { ScoreTable } from '../components/ScoreTable'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { getStandings } from '../lib/scoring'
import type { Round } from '../types'

type FinalViewProps = { players: string[]; rounds: Round[]; maxLimit: number; onNewGame: () => void }

export function FinalView({ players, rounds, maxLimit, onNewGame }: FinalViewProps) {
  const [showHistory, setShowHistory] = useState(true)
  const standings = getStandings(players, rounds)
  const winner = standings[0]?.player
  const loser = standings.at(-1)?.player
  return <main className="page-shell final-page">
    <div className="page-heading final-heading"><p className="eyebrow">FINAL RESULTS</p><h1>Game complete</h1><p>{rounds.length} {rounds.length === 1 ? 'round' : 'rounds'} played</p></div>
    {winner && <div className="winner-banner"><Trophy size={20} /><span><small>LOWEST TOTAL</small><strong>{winner}</strong></span><b>{standings[0].total} pts</b></div>}
    <Card className="final-card"><CardHeader className="section-card-header"><CardTitle>Final standings</CardTitle><span className="section-caption">Lowest score wins</span></CardHeader><CardContent className="table-card-content"><div className="table-scroll"><Table className="score-table final-standings"><TableHeader><TableRow><TableHead>Rank</TableHead><TableHead>Player</TableHead><TableHead>Total</TableHead><TableHead>Result</TableHead></TableRow></TableHeader><TableBody>{standings.map((standing) => <TableRow key={standing.player} className={standing.player === winner ? 'leader-row' : standing.player === loser ? 'loser-row' : ''}><TableCell>{standing.rank === 1 ? <Crown size={15} className="rank-crown" /> : `#${standing.rank}`}</TableCell><TableCell className="table-player">{standing.player}</TableCell><TableCell className="total-cell">{standing.total}</TableCell><TableCell>{standing.player === winner ? <Badge variant="outline" className="badge badge-leader">WINNER</Badge> : standing.player === loser ? <Badge variant="outline" className="badge badge-out">HIGHEST</Badge> : <span className="status-quiet">Finished</span>}</TableCell></TableRow>)}</TableBody></Table></div></CardContent></Card>
    <section className="history-section"><button className="history-toggle" type="button" onClick={() => setShowHistory((visible) => !visible)}><span>Round-by-round history</span><span>{rounds.length} rounds {showHistory ? '−' : '+'}</span></button>{showHistory && <Card className="history-card"><CardContent className="table-card-content"><ScoreTable players={players} rounds={rounds} maxLimit={maxLimit} mode="history" /></CardContent></Card>}</section>
    <div className="final-actions"><Button onClick={onNewGame}><RotateCcw size={16} /> New Game</Button></div>
  </main>
}