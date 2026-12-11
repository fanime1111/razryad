
import {
  CAMPAIGN_BY_ID,
  CAMPAIGN_CHAPTERS,
} from '../data/campaign'
import type { CampaignChapterId } from '../data/campaign'
import type { DifficultyId } from '../game/difficulty'
import { DIFFICULTY_BY_ID } from '../game/difficulty'
import type { LocationId } from '../game/locations'
import { LOCATION_BY_ID } from '../game/locations'
import type { GameMode, Records, RunStats } from '../game/types'
import { CONFIG } from '../game/config'
import { DEFAULT_SKIN_ID } from '../data/skins'
import type { LifetimeStats } from '../data/achievements'
import { readStorage, writeStorage } from './storage'

const DEX_KEY = 'razryad_dex_v1'
const RECORDS_KEY = 'razryad_records_v1'
const MUTE_KEY = 'razryad_muted_v1'
const SETUP_KEY = 'razryad_setup_v1'
const STORY_KEY = 'razryad_story_v1'
const SPARKS_KEY = 'razryad_sparks_v1'
const SKINS_KEY = 'razryad_skins_v1'
const SKIN_ACTIVE_KEY = 'razryad_skin_active_v1'
const ACHIEVEMENTS_KEY = 'razryad_achievements_v1'
const LIFETIME_KEY = 'razryad_lifetime_v1'
const CAMPAIGN_KEY = 'razryad_campaign_v1'

export interface MatchSetup {
  difficulty: DifficultyId
  location: LocationId
  mode: GameMode
  /** Свободный режим: все главы и локации открыты, прогресс маршрута не меняется. */
  unlockAll: boolean
}

export const DEFAULT_SETUP: MatchSetup = {
  difficulty: 'normal',
  location: 'apartment',
  mode: 'classic',
  unlockAll: false,
}

export const DEFAULT_RECORDS: Records = {
  bestTimeSec: 0,
  bestKills: 0,
  bestSavedKwh: 0,
  bestLevel: 1,
  victories: 0,
  bestEndlessSec: 0,
}

export const DEFAULT_LIFETIME: LifetimeStats = {
  kills: 0,
  runs: 0,
  victories: 0,
  bestCombo: 0,
  savedKwh: 0,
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
    bestEndlessSec: Math.max(0, Number(value.bestEndlessSec) || 0),
  }
}

export function loadLifetime(): LifetimeStats {
  const value = readStorage<Partial<LifetimeStats>>(LIFETIME_KEY, {})
  return {
    kills: Math.max(0, Number(value.kills) || 0),
    runs: Math.max(0, Number(value.runs) || 0),
    victories: Math.max(0, Number(value.victories) || 0),
    bestCombo: Math.max(0, Number(value.bestCombo) || 0),
    savedKwh: Math.max(0, Number(value.savedKwh) || 0),
  }
}

export function saveRun(stats: RunStats, victory: boolean, mode: GameMode): Records {
  const previous = loadRecords()
  const next: Records = {
    bestTimeSec: Math.max(previous.bestTimeSec, stats.elapsedSec),
    bestKills: Math.max(previous.bestKills, stats.kills),
    bestSavedKwh: Math.max(previous.bestSavedKwh, stats.energySavedKwh),
    bestLevel: Math.max(previous.bestLevel, stats.level),
    victories: previous.victories + (victory ? 1 : 0),
    bestEndlessSec:
      mode === 'endless'
        ? Math.max(previous.bestEndlessSec, stats.elapsedSec)
        : previous.bestEndlessSec,
  }
  writeStorage(RECORDS_KEY, next)

  const lifetime = loadLifetime()
  writeStorage(LIFETIME_KEY, {
    kills: lifetime.kills + stats.kills,
    runs: lifetime.runs + 1,
    victories: lifetime.victories + (victory ? 1 : 0),
    bestCombo: Math.max(lifetime.bestCombo, stats.bestCombo),
    savedKwh: lifetime.savedKwh + stats.energySavedKwh,
  } satisfies LifetimeStats)

  return next
}

export function sparksForRun(stats: RunStats): number {
  return Math.max(
    0,
    Math.round(
      stats.energySavedKwh * CONFIG.stats.sparksPerKwh +
        stats.kills * CONFIG.stats.sparksPerKill +
        stats.chests * CONFIG.stats.sparksPerChest +
        (stats.correctAnswers + stats.wrongAnswers) * CONFIG.stats.sparksPerAnswer,
    ),
  )
}

export function loadSparks(): number {
  return Math.max(0, Number(readStorage<number>(SPARKS_KEY, 0)) || 0)
}

export function addSparks(amount: number): number {
  const next = loadSparks() + Math.max(0, Math.round(amount))
  writeStorage(SPARKS_KEY, next)
  return next
}

export function spendSparks(amount: number): boolean {
  const current = loadSparks()
  if (current < amount) return false
  writeStorage(SPARKS_KEY, current - amount)
  return true
}

export function loadOwnedSkins(): string[] {
  const value = readStorage<unknown>(SKINS_KEY, [])
  const owned = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
  return owned.includes(DEFAULT_SKIN_ID) ? owned : [DEFAULT_SKIN_ID, ...owned]
}

export function unlockSkin(skinId: string): string[] {
  const owned = loadOwnedSkins()
  if (owned.includes(skinId)) return owned
  const next = [...owned, skinId]
  writeStorage(SKINS_KEY, next)
  return next
}

export function loadActiveSkin(): string {
  const value = readStorage<string>(SKIN_ACTIVE_KEY, DEFAULT_SKIN_ID)
  return loadOwnedSkins().includes(value) ? value : DEFAULT_SKIN_ID
}

export function saveActiveSkin(skinId: string): void {
  writeStorage(SKIN_ACTIVE_KEY, skinId)
}

export function loadUnlockedAchievements(): string[] {
  const value = readStorage<unknown>(ACHIEVEMENTS_KEY, [])
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

export function unlockAchievement(id: string): boolean {
  const unlocked = loadUnlockedAchievements()
  if (unlocked.includes(id)) return false
  writeStorage(ACHIEVEMENTS_KEY, [...unlocked, id])
  return true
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
  const mode: GameMode =
    value.mode === 'sandbox' ? 'sandbox' : value.mode === 'endless' ? 'endless' : 'classic'
  return { difficulty, location, mode, unlockAll: value.unlockAll === true }
}

export function saveSetup(setup: MatchSetup): void {
  writeStorage(SETUP_KEY, setup)
}

/**
 * Прогресс кампании: номер текущей (самой дальней открытой) главы и сколько
 * побед набрано в каждой локации — по ним чередуются эпизоды после боя.
 */
export interface CampaignProgress {
  stage: number
  victories: Partial<Record<LocationId, number>>
}

export function loadCampaign(): CampaignProgress {
  const value = readStorage<Partial<CampaignProgress>>(CAMPAIGN_KEY, {})
  const victories: Partial<Record<LocationId, number>> = {}
  if (value.victories && typeof value.victories === 'object') {
    for (const [id, count] of Object.entries(value.victories)) {
      if (id in LOCATION_BY_ID) victories[id as LocationId] = Math.max(0, Number(count) || 0)
    }
  }
  const stage = Math.min(
    Math.max(1, Number(value.stage) || 1),
    CAMPAIGN_CHAPTERS.length,
  )
  return { stage, victories }
}

export function saveCampaign(progress: CampaignProgress): CampaignProgress {
  writeStorage(CAMPAIGN_KEY, progress)
  return progress
}

export function loadVictories(location: LocationId): number {
  return loadCampaign().victories[location] ?? 0
}

/** Записывает победу в главе и открывает следующую локацию маршрута. */
export function recordCampaignVictory(location: LocationId): CampaignProgress {
  const current = loadCampaign()
  const chapter = CAMPAIGN_BY_ID[location as CampaignChapterId]
  const victories = {
    ...current.victories,
    [location]: (current.victories[location] ?? 0) + 1,
  }
  const stage = chapter
    ? Math.max(current.stage, Math.min(CAMPAIGN_CHAPTERS.length, chapter.stage + 1))
    : current.stage
  return saveCampaign({ stage, victories })
}

export function loadStorySeen(): boolean {
  return readStorage<boolean>(STORY_KEY, false) === true
}

export function saveStorySeen(): void {
  writeStorage(STORY_KEY, true)
}
