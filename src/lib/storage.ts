import type { GamePhase, Round, TrackerState } from '../types'

export const TRACKER_STORAGE_KEY = 'Cards-tracker-v1'
export const VOICE_STORAGE_KEY = 'Cards-voice-enabled-v1'

const DEFAULT_LIMIT = 40

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPhase(value: unknown): value is GamePhase {
  return value === 'setup' || value === 'playing' || value === 'finished'
}

function readVoicePreference() {
  try {
    const saved = localStorage.getItem(VOICE_STORAGE_KEY)
    return saved === null ? true : JSON.parse(saved) === true
  } catch {
    return true
  }
}

export function loadTracker(): TrackerState {
  const fallback: TrackerState = { players: [], rounds: [], phase: 'setup', voiceEnabled: readVoicePreference(), maxLimit: DEFAULT_LIMIT }
  if (typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(TRACKER_STORAGE_KEY)
    if (!raw) return fallback
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value)) return fallback
    const players = Array.isArray(value.players) ? value.players.filter((player): player is string => typeof player === 'string') : []
    const rounds = Array.isArray(value.rounds)
      ? value.rounds.filter(isRecord).map((round) => Object.fromEntries(Object.entries(round).filter((entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isFinite(entry[1]))) as Round)
      : []
    const maxLimit = typeof value.maxLimit === 'number' && Number.isFinite(value.maxLimit) && value.maxLimit > 0 ? value.maxLimit : DEFAULT_LIMIT
    return {
      players,
      rounds,
      phase: isPhase(value.phase) ? value.phase : 'setup',
      voiceEnabled: typeof value.voiceEnabled === 'boolean' ? value.voiceEnabled : readVoicePreference(),
      maxLimit,
    }
  } catch {
    return fallback
  }
}

export function saveTracker(state: TrackerState) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(state))
  localStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(state.voiceEnabled))
}