
export type EnemyBehavior =
  | 'swarm'
  | 'explode'
  | 'ranged'
  | 'tank'
  | 'armored'
  | 'boss'

export type EnemyTier = 'normal' | 'miniboss' | 'boss'

export type BossAttack = 'ring' | 'charge' | 'summon' | 'spiral'

export interface EnemyDef {
  id: string
  name: string
  nameBe?: string
  icon: string
  color: string
  hp: number
  speed: number
  damage: number
  radius: number
  xp: number
  behavior: EnemyBehavior
  factId: string
  tier?: EnemyTier
  attack?: BossAttack
}

export interface UpgradeDef {
  id: string
  name: string
  nameBe?: string
  icon: string
  maxLevel: number
  description: (level: number) => string
  descriptionBe?: (level: number) => string
  fact: string
  factBe?: string
  factId: string
}

export interface DilemmaOption {
  text: string
  textBe?: string
  correct: boolean
}

export interface Dilemma {
  id: string
  situation: string
  situationBe?: string
  options: [DilemmaOption, DilemmaOption]
  explanation: string
  explanationBe?: string
  factId: string
}

export interface FactEntry {
  id: string
  category: 'enemy' | 'tech' | 'habit'
  title: string
  titleBe?: string
  icon: string
  text: string
  textBe?: string
  tip?: string
  tipBe?: string
}

export interface WaveDef {
  startSec: number
  endSec: number
  types: string[]
  spawnRate: number
  eliteChance: number
}

export type GameStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'upgrade'
  | 'dilemma'
  | 'over'

export type GameMode = 'classic' | 'sandbox' | 'endless'

export interface UpgradeOffer {
  def: UpgradeDef
  level: number
}

export interface RunStats {
  elapsedSec: number
  kills: number
  correctAnswers: number
  wrongAnswers: number
  level: number
  energySavedKwh: number
  chests: number
  newFactIds: string[]
  synergyIds: string[]
  bestCombo: number
  damageTaken: number
}

export interface Records {
  bestTimeSec: number
  bestKills: number
  bestSavedKwh: number
  bestLevel: number
  victories: number
  bestEndlessSec: number
}

export interface BossHud {
  hp: number
  maxHp: number
  enraged: boolean
  name: string
  tier: EnemyTier
}

export interface Buffs {
  nightSec: number
  shield: boolean
  dashCooldown: number
}

export interface DilemmaResult {
  correct: boolean
  timedOut: boolean
  explanation: string
  rewardText: string
}

export interface GameEventMap {
  hp: { hp: number; maxHp: number }
  xp: { xp: number; xpToNext: number; level: number }
  level: { level: number }
  time: { elapsed: number; remaining: number }
  upgradeOffer: { offer: UpgradeOffer[] }
  dilemmaOffer: { dilemma: Dilemma }
  dilemmaResult: DilemmaResult
  kill: { enemyId: string }
  boss: { boss: BossHud | null }
  buff: { buffs: Buffs }
  upgrades: { levels: Record<string, number> }
  fact: { factId: string }
  sandboxToast: { text: string }
  gameOver: { stats: RunStats }
  victory: { stats: RunStats }
}
