import type { PassportState } from '../types'

const PASSPORT_KEY = 'sporting_ar_passport_v1'

function createInitialState(): PassportState {
  return {
    discovered: [],
    quizzesSolved: [],
    quizAttempts: {},
    firstVisitAt: Date.now(),
  }
}

export function loadPassport(): PassportState {
  try {
    const raw = localStorage.getItem(PASSPORT_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<PassportState>
    return {
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
      quizzesSolved: Array.isArray(parsed.quizzesSolved) ? parsed.quizzesSolved : [],
      quizAttempts: parsed.quizAttempts && typeof parsed.quizAttempts === 'object' ? parsed.quizAttempts : {},
      firstVisitAt: typeof parsed.firstVisitAt === 'number' ? parsed.firstVisitAt : Date.now(),
      completedAt: parsed.completedAt,
    }
  } catch {
    return createInitialState()
  }
}

function savePassport(state: PassportState): void {
  try {
    localStorage.setItem(PASSPORT_KEY, JSON.stringify(state))
  } catch {
    // ignore quota / private mode
  }
}

export function markLegendDiscovered(legendId: string, totalLegends: number): {
  state: PassportState
  isNewDiscovery: boolean
  justCompleted: boolean
} {
  const state = loadPassport()
  const isNewDiscovery = !state.discovered.includes(legendId)
  if (isNewDiscovery) {
    state.discovered.push(legendId)
  }
  const justCompleted = !state.completedAt && state.discovered.length >= totalLegends
  if (justCompleted) {
    state.completedAt = Date.now()
  }
  savePassport(state)
  return { state, isNewDiscovery, justCompleted }
}

export function recordQuizResult(
  legendId: string,
  correct: boolean,
  totalLegends: number
): { state: PassportState; newlySolved: boolean; allSolved: boolean } {
  const state = loadPassport()
  state.quizAttempts[legendId] = (state.quizAttempts[legendId] || 0) + 1
  const newlySolved = correct && !state.quizzesSolved.includes(legendId)
  if (newlySolved) {
    state.quizzesSolved.push(legendId)
  }
  if (!state.discovered.includes(legendId)) {
    state.discovered.push(legendId)
  }
  const allSolved = state.quizzesSolved.length >= totalLegends
  savePassport(state)
  return { state, newlySolved, allSolved }
}

export function resetPassport(): PassportState {
  const fresh = createInitialState()
  savePassport(fresh)
  return fresh
}
