import { Crown } from 'lucide-react'
import { Badge } from './ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { calculateTotals } from '../lib/scoring'
import type { Round } from '../types'

type ScoreTableProps = {
  players: string[]
  rounds: Round[]
  draftScores?: Record<string, string>
  maxLimit: number
  mode: 'playing' | 'history'
}

export function ScoreTable({ players, rounds, draftScores = {}, maxLimit, mode }: ScoreTableProps) {
  const savedTotals = calculateTotals(players, rounds)
  const draftActive = mode === 'playing' && players.some((player) => (draftScores[player] ?? '').trim() !== '')
  const totals = { ...savedTotals }
  if (draftActive) for (const player of players) totals[player] += Math.min(40, Math.max(0, Number(draftScores[player]) || 0))
  const leaderTotal = Math.min(...Object.values(totals))
  const showTotals = mode === 'playing'

  return <div className="table-scroll"><Table className="score-table">
    <TableHeader><TableRow><TableHead>Player</TableHead>{rounds.map((_, index) => <TableHead key={index}>R{index + 1}</TableHead>)}{draftActive && <TableHead>Current</TableHead>}{showTotals && <><TableHead>Total</TableHead><TableHead>Status</TableHead></>}</TableRow></TableHeader>
    <TableBody>{players.map((player) => {
      const total = totals[player] ?? 0
      const isOut = total >= maxLimit
      const isLeader = showTotals && total === leaderTotal
      return <TableRow key={player} className={`${isLeader ? 'leader-row' : ''}${isOut ? ' out-row' : ''}`}>
        <TableCell className="table-player">{isLeader && <Crown size={14} />}<span>{player}</span></TableCell>
        {rounds.map((round, index) => <TableCell key={index}>{round[player] ?? 0}</TableCell>)}
        {draftActive && <TableCell className="draft-cell">{Math.min(40, Math.max(0, Number(draftScores[player]) || 0))}</TableCell>}
        {showTotals && <><TableCell className="total-cell">{total}</TableCell><TableCell>{isOut ? <Badge variant="outline" className="badge badge-out">OUT</Badge> : isLeader ? <Badge variant="outline" className="badge badge-leader">LEADING</Badge> : <span className="status-quiet">In play</span>}</TableCell></>}
      </TableRow>
    })}</TableBody>
  </Table></div>
}