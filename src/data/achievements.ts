import type { GameMode, RunStats } from '../game/types'
import { SYNERGIES } from './synergies'

export interface LifetimeStats {
  kills: number
  runs: number
  victories: number
  bestCombo: number
  savedKwh: number
}

export interface AchievementContext {
  stats: RunStats
  victory: boolean
  mode: GameMode
  lifetime: LifetimeStats
}

export interface AchievementDef {
  id: string
  name: string
  nameBe: string
  description: string
  descriptionBe: string
  icon: string
  live: boolean
  check: (context: AchievementContext) => boolean
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_win',
    name: 'Свет вернулся',
    nameBe: 'Святло вярнулася',
    description: 'Победить в классическом матче',
    descriptionBe: 'Перамагчы ў класічным матчы',
    icon: '🏆',
    live: false,
    check: ({ victory }) => victory,
  },
  {
    id: 'kills_100',
    name: 'Сотня помех',
    nameBe: 'Сотня перашкод',
    description: 'Убить 100 врагов за один забег',
    descriptionBe: 'Забіць 100 ворагаў за адзін забег',
    icon: '💯',
    live: true,
    check: ({ stats }) => stats.kills >= 100,
  },
  {
    id: 'kills_500',
    name: 'Гроза проводки',
    nameBe: 'Навальніца праводкі',
    description: 'Убить 500 врагов за один забег',
    descriptionBe: 'Забіць 500 ворагаў за адзін забег',
    icon: '⚡',
    live: true,
    check: ({ stats }) => stats.kills >= 500,
  },
  {
    id: 'combo_500',
    name: 'Каскад',
    nameBe: 'Каскад',
    description: 'Нанести 500 урона одной серией',
    descriptionBe: 'Нанесці 500 шкоды адной серыяй',
    icon: '🔥',
    live: false,
    check: ({ stats }) => stats.bestCombo >= 500,
  },
  {
    id: 'all_synergies',
    name: 'Полная схема',
    nameBe: 'Поўная схема',
    description: 'Собрать все 6 синергий за один забег',
    descriptionBe: 'Сабраць усе 6 сінэргій за адзін забег',
    icon: '🧩',
    live: true,
    check: ({ stats }) => stats.synergyIds.length >= SYNERGIES.length,
  },
  {
    id: 'flawless',
    name: 'Без потерь',
    nameBe: 'Без страт',
    description: 'Победить, не потеряв ни единицы заряда',
    descriptionBe: 'Перамагчы, не страціўшы ні адзінкі зараду',
    icon: '🛡️',
    live: false,
    check: ({ victory, stats }) => victory && stats.damageTaken <= 0,
  },
  {
    id: 'chests_10',
    name: 'Кладовщик',
    nameBe: 'Кладаўшчык',
    description: 'Открыть 10 сундуков за один забег',
    descriptionBe: 'Адкрыць 10 куфраў за адзін забег',
    icon: '🎁',
    live: false,
    check: ({ stats }) => stats.chests >= 10,
  },
  {
    id: 'endless_600',
    name: 'Ночь без конца',
    nameBe: 'Ноч без канца',
    description: 'Продержаться 10 минут в бесконечном режиме',
    descriptionBe: 'Пратрымацца 10 хвілін у бясконцым рэжыме',
    icon: '🌙',
    live: false,
    check: ({ mode, stats }) => mode === 'endless' && stats.elapsedSec >= 600,
  },
  {
    id: 'veteran_1000',
    name: 'Ветеран сети',
    nameBe: 'Ветэран сеткі',
    description: 'Убить 1000 врагов за всё время',
    descriptionBe: 'Забіць 1000 ворагаў за ўвесь час',
    icon: '🎖️',
    live: false,
    check: ({ lifetime }) => lifetime.kills >= 1000,
  },
]

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((item) => [item.id, item]),
)

export function satisfiedAchievements(
  context: AchievementContext,
  unlocked: string[],
): AchievementDef[] {
  const have = new Set(unlocked)
  return ACHIEVEMENTS.filter((item) => !have.has(item.id) && item.check(context))
}
