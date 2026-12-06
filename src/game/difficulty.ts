// Три режима сложности. Множители применяет движок при старте матча.

export type DifficultyId = 'easy' | 'normal' | 'hard'

export interface DifficultyDef {
  id: DifficultyId
  name: string
  nameBe: string
  hint: string
  hintBe: string
  /** Множители для врагов и наград. */
  enemyHp: number
  enemyDamage: number
  enemySpeed: number
  spawnRate: number
  xp: number
}

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: 'easy',
    name: 'Лёгкая',
    nameBe: 'Лёгкая',
    hint: 'Враги слабее, искр больше',
    hintBe: 'Ворагі слабейшыя, іскраў больш',
    enemyHp: 0.75,
    enemyDamage: 0.6,
    enemySpeed: 0.92,
    spawnRate: 0.85,
    xp: 1.15,
  },
  {
    id: 'normal',
    name: 'Обычная',
    nameBe: 'Звычайная',
    hint: 'Сбалансированный матч',
    hintBe: 'Збалансаваны матч',
    enemyHp: 1,
    enemyDamage: 1,
    enemySpeed: 1,
    spawnRate: 1,
    xp: 1,
  },
  {
    id: 'hard',
    name: 'Сложная',
    nameBe: 'Складаная',
    hint: 'Плотные волны, больнее бьют',
    hintBe: 'Шчыльныя хвалі, балючэй б’юць',
    enemyHp: 1.35,
    enemyDamage: 1.4,
    enemySpeed: 1.08,
    spawnRate: 1.3,
    xp: 0.9,
  },
]

export const DIFFICULTY_BY_ID: Record<DifficultyId, DifficultyDef> = Object.fromEntries(
  DIFFICULTIES.map((item) => [item.id, item]),
) as Record<DifficultyId, DifficultyDef>

export function difficultyName(def: DifficultyDef, lang: 'ru' | 'be'): string {
  return lang === 'be' ? def.nameBe : def.name
}

export function difficultyHint(def: DifficultyDef, lang: 'ru' | 'be'): string {
  return lang === 'be' ? def.hintBe : def.hint
}
