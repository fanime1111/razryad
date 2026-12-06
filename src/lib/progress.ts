// Рекорды и прогресс Энергодекса в localStorage.

import type { DifficultyId } from '../game/difficulty'
import { DIFFICULTY_BY_ID } from '../game/difficulty'
import type { LocationId } from '../game/locations'
import { LOCATION_BY_ID } from '../game/locations'
import type { GameMode, Records, RunStats } from '../game/types'
import { readStorage, writeStorage } from './storage'

const DEX_KEY = 'razryad_dex_v1'
const RECORDS_KEY = 'razryad_records_v1'
const MUTE_KEY = 'razryad_muted_v1'
const SETUP_KEY = 'razryad_setup_v1'

export interface MatchSetup {
  difficulty: DifficultyId
  location: LocationId
  mode: GameMode
}

export const DEFAULT_SETUP: MatchSetup = {
  difficulty: 'normal',
  location: 'apartment',
  mode: 'classic',
}

export const DEFAULT_RECORDS: Records = {
  bestTimeSec: 0,
  bestKills: 0,
  bestSavedKwh: 0,
  bestLevel: 1,
  victories: 0,
}

export function loadOpenedFacts(): string[] {
  const value = readStorage<unknown>(DEX_KEY, [])
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

export function openFact(factId: string): string[] {
  const current = loadOpenedFacts()
  if (current.includes(factId)) return current
  const next = [...current, factId]
  writeStorage(DEX_KEY, next)
  return next
}

export function loadRecords(): Records {
  const value = readStorage<Partial<Records>>(RECORDS_KEY, {})
  return {
    bestTimeSec: Math.max(0, Number(value.bestTimeSec) || 0),
    bestKills: Math.max(0, Number(value.bestKills) || 0),
    bestSavedKwh: Math.max(0, Number(value.bestSavedKwh) || 0),
    bestLevel: Math.max(1, Number(value.bestLevel) || 1),
    victories: Math.max(0, Number(value.victories) || 0),
  }
}

export function saveRun(stats: RunStats, victory: boolean): Records {
  const previous = loadRecords()
  const next: Records = {
    bestTimeSec: Math.max(previous.bestTimeSec, stats.elapsedSec),
    bestKills: Math.max(previous.bestKills, stats.kills),
    bestSavedKwh: Math.max(previous.bestSavedKwh, stats.energySavedKwh),
    bestLevel: Math.max(previous.bestLevel, stats.level),
    victories: previous.victories + (victory ? 1 : 0),
  }
  writeStorage(RECORDS_KEY, next)
  return next
}

export function loadMuted(): boolean {
  return readStorage<boolean>(MUTE_KEY, false) === true
}

export function saveMuted(muted: boolean): void {
  writeStorage(MUTE_KEY, muted)
}

export function loadSetup(): MatchSetup {
  const value = readStorage<Partial<MatchSetup>>(SETUP_KEY, {})
  const difficulty =
    typeof value.difficulty === 'string' && value.difficulty in DIFFICULTY_BY_ID
      ? (value.difficulty as DifficultyId)
      : DEFAULT_SETUP.difficulty
  const location =
    typeof value.location === 'string' && value.location in LOCATION_BY_ID
      ? (value.location as LocationId)
      : DEFAULT_SETUP.location
  const mode: GameMode = value.mode === 'sandbox' ? 'sandbox' : 'classic'
  return { difficulty, location, mode }
}

export function saveSetup(setup: MatchSetup): void {
  writeStorage(SETUP_KEY, setup)
}
