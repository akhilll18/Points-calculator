export type GamePhase = 'setup' | 'playing' | 'finished'

export type Round = Record<string, number>

export type TrackerState = {
  players: string[]
  rounds: Round[]
  phase: GamePhase
  voiceEnabled: boolean
  maxLimit: number
}