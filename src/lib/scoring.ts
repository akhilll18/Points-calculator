import type { Round } from '../types'

export type Standing = { player: string; total: number; rank: number }

export function calculateTotals(players: string[], rounds: Round[]): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(players.map((player) => [player, 0]))
  for (const round of rounds) {
    for (const player of players) totals[player] += Math.max(0, Number(round[player]) || 0)
  }
  return totals
}

export function getStandings(players: string[], rounds: Round[]): Standing[] {
  const totals = calculateTotals(players, rounds)
  let rank = 0
  let lastTotal: number | undefined
  return players
    .map((player, order) => ({ player, total: totals[player], order }))
    .sort((left, right) => left.total - right.total || left.order - right.order)
    .map(({ player, total }, index) => {
      if (total !== lastTotal) rank = index + 1
      lastTotal = total
      return { player, total, rank }
    })
}

export function getWinner(players: string[], totals: Record<string, number>): string | undefined {
  return players.reduce<string | undefined>((winner, player) => winner === undefined || totals[player] < totals[winner] ? player : winner, undefined)
}