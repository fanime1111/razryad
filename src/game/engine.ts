import { DILEMMAS } from '../data/dilemmas'
import { localizeDilemma } from '../data/localize'
import { SKIN_BY_ID } from '../data/skins'
import { activeSynergies, synergyActive } from '../data/synergies'
import type { SandboxItemId } from '../data/sandbox'
import { UPGRADES } from '../data/upgrades'
import type { Lang } from '../i18n/ui'
import { Backdrop } from './backdrop'
import { CONFIG } from './config'
import { DIFFICULTY_BY_ID } from './difficulty'
import type { DifficultyDef, DifficultyId } from './difficulty'
import { Effects } from './effects'
import { EnemyManager } from './enemies'
import type { Enemy } from './enemies'
import { EventEmitter } from './events'
import { InputController } from './input'
import { LOCATION_BY_ID } from './locations'
import type { LocationId } from './locations'
import { PickupManager } from './pickups'
import { Player } from './player'
import { sound } from './sound'
import type {
  BossHud,
  Buffs,
  Dilemma,
  DilemmaOption,
  GameEventMap,
  GameMode,
  GameStatus,
  RunStats,
  UpgradeOffer,
} from './types'
import { WeaponSystem } from './weapons'
import type { UpgradeLevels } from './weapons'

const MAX_DPR = 2
const UPGRADE_CHOICES = 3
const DASH_HEAL_LIMIT = 6
const ZOOM_MIN = 0.8
const ZOOM_MAX = 1.4

export interface GameOptions {
  lang?: Lang
  location?: LocationId
  difficulty?: DifficultyId
  mode?: GameMode
  skin?: string
}

export type { SandboxItemId }

export class Game {
  private readonly events = new EventEmitter<GameEventMap>()

  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly lang: Lang
  private readonly resizeObserver: ResizeObserver
  private readonly input: InputController
  private readonly player: Player
  private readonly effects: Effects
  private readonly enemies: EnemyManager
  private readonly weapons: WeaponSystem
  private readonly pickups: PickupManager
  private readonly backdrop: Backdrop
  private readonly difficulty: DifficultyDef
  private readonly mode: GameMode

  private readonly camera = { x: 0, y: 0 }
  private readonly levels: UpgradeLevels = {}
  private readonly dashHealSet = new Set<Enemy>()
  private readonly usedDilemmas = new Set<string>()
  private readonly encountered = new Set<string>()
  private readonly runFacts = new Set<string>()

  private rafId: number | null = null
  private status: GameStatus = 'idle'
  private lastTime = 0
  private accumulator = 0
  private elapsed = 0

  private xp = 0
  private xpToNext: number = CONFIG.xp.baseToNext
  private level = 1
  private pendingLevelUps = 0
  private kills = 0
  private correctAnswers = 0
  private wrongAnswers = 0
  private chests = 0
  private damageTaken = 0
  private bestCombo = 0
  private comboValue = 0
  private comboTimer = 0

  private currentOffer: UpgradeOffer[] | null = null
  private currentDilemma: Dilemma | null = null

  private nightTimer = CONFIG.upgrades.nightCycleSec
  private nightLeft = 0
  private shieldTimer = 0

  private shake = 0
  private timeEventTimer = 0
  private buffEventTimer = 0
  private bossEventTimer = 0
  private pendingBossHud: BossHud | null = null
  private godMode = false
  private sandboxMiniIndex = 0
  private sandboxFullIndex = 0
  private endlessBossIndex = 0

  private viewWidth = 0
  private viewHeight = 0
  private vignette: CanvasGradient | null = null
  private zoom = 1
  private readonly onWheel = (event: WheelEvent): void => {
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    const factor = event.deltaY < 0 ? 1.1 : 1 / 1.1
    this.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, this.zoom * factor))
  }

  constructor(canvas: HTMLCanvasElement, options: GameOptions = {}) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D недоступен в этом браузере')

    const location = LOCATION_BY_ID[options.location ?? 'apartment'] ?? LOCATION_BY_ID.apartment
    this.difficulty = DIFFICULTY_BY_ID[options.difficulty ?? 'normal'] ?? DIFFICULTY_BY_ID.normal
    this.mode = options.mode ?? 'classic'

    this.canvas = canvas
    this.ctx = ctx
    this.lang = options.lang ?? 'ru'
    this.backdrop = new Backdrop(location.theme)
    this.backdrop.init(ctx)
    this.input = new InputController()
    this.player = new Player()
    this.player.skin = SKIN_BY_ID[options.skin ?? 'classic'] ?? SKIN_BY_ID.classic
    this.effects = new Effects()

    this.enemies = new EnemyManager(this.effects, {
      onKill: (enemy) => this.handleKill(enemy),
      onPlayerDamage: (amount) => this.handlePlayerDamage(amount),
      onDamage: (amount) => this.registerDamage(amount),
      onEncounter: (def) => this.unlockFact(def.factId),
      onBossSpawned: (boss) => this.handleBossSpawned(boss),
      onBossHp: (boss) => this.handleBossHp(boss),
      onBossDefeated: (boss) => this.handleBossDefeated(boss),
    }, {
      waves: location.waves,
      hpMult: this.difficulty.enemyHp,
      speedMult: this.difficulty.enemySpeed,
      spawnMult: this.difficulty.spawnRate,
      mode: this.mode,
    })
    this.weapons = new WeaponSystem(this.effects)
    this.pickups = new PickupManager(this.effects, {
      onSpark: (value) => this.addXp(value),
      onChest: () => this.handleChest(),
      onHeal: (amount) => this.handleHeal(amount),
    })

    this.resize()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    window.addEventListener('wheel', this.onWheel, { passive: false })
  }

  getStatus(): GameStatus {
    return this.status
  }

  on<K extends keyof GameEventMap>(
    event: K,
    callback: (payload: GameEventMap[K]) => void,
  ): () => void {
    return this.events.on(event, callback)
  }

  start(): void {
    if (this.status === 'running') return

    this.resetRun()
    this.status = 'running'
    this.lastTime = performance.now()
    this.accumulator = 0

    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(this.frame)
    }
  }

  pause(): void {
    if (this.status !== 'running') return
    this.status = 'paused'
  }

  resume(): void {
    if (this.status !== 'paused') return
    this.continueRun()
  }

  setVirtualAxis(x: number, y: number): void {
    this.input.setVirtualAxis(x, y)
  }

  requestDash(): void {
    this.input.requestDash()
  }

  chooseUpgrade(id: string): void {
    if (this.status !== 'upgrade' || !this.currentOffer) return
    const offer = this.currentOffer.find((item) => item.def.id === id)
    if (!offer) return

    this.levels[id] = (this.levels[id] ?? 0) + 1
    this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1)
    this.currentOffer = null
    this.emitUpgrades()
    this.unlockFact(offer.def.factId)
    sound.click()

    if (this.pendingLevelUps > 0) {
      this.status = 'running'
      this.offerUpgrade()
    } else {
      this.continueRun()
    }
  }

  answerDilemma(index: number): void {
    if (this.status !== 'dilemma' || !this.currentDilemma) return

    const dilemma = this.currentDilemma
    const timedOut = index < 0
    const chosen = timedOut ? null : dilemma.options[index]
    const correct = chosen?.correct === true
    let rewardText: string

    this.unlockFact(dilemma.factId)
    if (correct) {
      this.correctAnswers += 1
      rewardText = this.applyDilemmaReward()
      sound.correct()
    } else {
      this.wrongAnswers += 1
      rewardText = this.applyDilemmaPenalty()
      sound.wrong()
    }

    this.currentDilemma = null
    this.status = 'paused'
    this.emitHp()
    this.emitBuffs()
    this.events.emit('dilemmaResult', {
      correct,
      timedOut,
      explanation: dilemma.explanation,
      rewardText,
    })
  }

  sandboxSpawnEnemy(typeId: string, elite = false): boolean {
    if (this.status !== 'running' && this.status !== 'paused') return false
    const enemy = this.enemies.spawnNear(typeId, this.player, elite)
    if (!enemy) {
      this.emitSandboxToast(this.lang === 'be' ? 'Няма вольных слотов' : 'Нет свободных слотов')
      return false
    }
    sound.pickup()
    return true
  }

  sandboxSpawnBoss(defId: string): boolean {
    if (this.status !== 'running' && this.status !== 'paused') return false
    const boss = this.enemies.spawnBoss(defId, this.player, false)
    if (!boss) {
      this.emitSandboxToast(this.lang === 'be' ? 'Няма вольных слотов' : 'Нет свободных слотов')
      return false
    }
    return true
  }

  sandboxGiveItem(itemId: SandboxItemId): void {
    if (this.status !== 'running' && this.status !== 'paused') return
    const be = this.lang === 'be'
    switch (itemId) {
      case 'heal': {
        this.player.heal(this.player.maxHp)
        this.effects.emitRing(this.player.x, this.player.y, 50, '#5eead4', 0.6, 3)
        this.emitHp()
        this.emitSandboxToast(be ? 'Поўны зарад' : 'Полный заряд')
        break
      }
      case 'charge': {
        this.addXp(18)
        this.effects.emitBurst(this.player.x, this.player.y, CONFIG.colors.trail, 16)
        this.emitSandboxToast(be ? 'Іскры дададзены' : 'Искры добавлены')
        break
      }
      case 'chest': {
        const angle = Math.random() * Math.PI * 2
        this.pickups.spawnChest(
          this.player.x + Math.cos(angle) * 120,
          this.player.y + Math.sin(angle) * 120,
        )
        this.emitSandboxToast(be ? 'Куфар з’явіўся' : 'Сундук появился')
        break
      }
      case 'shield': {
        this.player.shieldActive = true
        this.shieldTimer = Math.max(
          this.shieldTimer,
          CONFIG.upgrades.insulationCooldown,
        )
        this.emitBuffs()
        this.effects.emitRing(this.player.x, this.player.y, 34, '#5eead4', 0.5, 2)
        this.emitSandboxToast(be ? 'Шчыт уключаны' : 'Щит включён')
        break
      }
      case 'night': {
        this.nightLeft += 20
        this.emitBuffs()
        this.effects.emitRing(this.player.x, this.player.y, 80, '#93c5fd', 0.8, 3)
        this.emitSandboxToast(be ? 'Начны тарыф ×2 на 20 с' : 'Ночной тариф ×2 на 20 с')
        break
      }
      case 'fury': {
        this.weapons.triggerAttackBuff(20)
        this.effects.emitRing(this.player.x, this.player.y, 60, '#93c5fd', 0.5, 3)
        this.emitSandboxToast(be ? 'Хуткасць атакі ×2 на 20 с' : 'Скорость атаки ×2 на 20 с')
        break
      }
      case 'upgrade': {
        this.grantRandomUpgrade()
        break
      }
    }
    sound.correct()
  }

  sandboxGrantUpgrade(): void {
    this.grantRandomUpgrade()
  }

  sandboxClear(includeBosses = false): void {
    if (this.status !== 'running' && this.status !== 'paused') return
    this.enemies.clear(includeBosses)
    if (includeBosses || !this.enemies.currentBoss) {
      this.pendingBossHud = null
      this.events.emit('boss', { boss: null })
    }
    this.emitSandboxToast(this.lang === 'be' ? 'Поле ачышчана' : 'Поле очищено')
    sound.wrong()
  }

  sandboxSetGodMode(enabled: boolean): void {
    this.godMode = enabled
    if (enabled) this.player.heal(this.player.maxHp)
    this.emitHp()
    this.emitSandboxToast(
      enabled
        ? this.lang === 'be'
          ? 'Рэжым бога ўключаны'
          : 'Режим бога включён'
        : this.lang === 'be'
          ? 'Рэжым бога выключаны'
          : 'Режим бога выключен',
    )
  }

  sandboxIsGodMode(): boolean {
    return this.godMode
  }

  private grantRandomUpgrade(): void {
    const available = UPGRADES.filter(
      (def) => (this.levels[def.id] ?? 0) < def.maxLevel,
    )
    if (available.length === 0) {
      this.emitSandboxToast(
        this.lang === 'be' ? 'Усе паляпшэнні максімальныя' : 'Все улучшения максимальные',
      )
      return
    }
    const def = available[Math.floor(Math.random() * available.length)]
    this.levels[def.id] = (this.levels[def.id] ?? 0) + 1
    this.emitUpgrades()
    this.unlockFact(def.factId)
    this.emitSandboxToast(
      `${this.lang === 'be' ? 'Паляпшэнне' : 'Улучшение'}: ${this.lang === 'be' && def.nameBe ? def.nameBe : def.name}`,
    )
    sound.levelUp()
  }

  private emitSandboxToast(text: string): void {
    this.events.emit('sandboxToast', { text })
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.resizeObserver.disconnect()
    window.removeEventListener('wheel', this.onWheel)
    this.input.destroy()
    this.effects.clear()
    this.events.clear()
    this.status = 'idle'
  }

  private resetRun(): void {
    this.elapsed = 0
    this.xp = 0
    this.xpToNext = CONFIG.xp.baseToNext
    this.level = 1
    this.pendingLevelUps = 0
    this.kills = 0
    this.correctAnswers = 0
    this.wrongAnswers = 0
    this.chests = 0
    this.damageTaken = 0
    this.bestCombo = 0
    this.comboValue = 0
    this.comboTimer = 0
    this.currentOffer = null
    this.currentDilemma = null
    this.nightTimer = CONFIG.upgrades.nightCycleSec
    this.nightLeft = 0
    this.shieldTimer = 0
    this.shake = 0
    this.timeEventTimer = 0
    this.buffEventTimer = 0
    this.bossEventTimer = 0
    this.pendingBossHud = null
    this.godMode = false
    this.sandboxMiniIndex = 0
    this.sandboxFullIndex = 0
    this.endlessBossIndex = 0
    this.zoom = 1
    this.dashHealSet.clear()
    this.usedDilemmas.clear()
    this.encountered.clear()
    this.runFacts.clear()
    for (const key of Object.keys(this.levels)) delete this.levels[key]

    this.player.reset()
    this.effects.clear()
    this.weapons.reset()
    this.enemies.reset()
    this.pickups.reset()
    this.camera.x = this.player.x
    this.camera.y = this.player.y

    this.emitHp()
    this.emitXp()
    this.emitBuffs()
    this.emitUpgrades()
    this.events.emit('time', {
      elapsed: 0,
      remaining: this.mode === 'endless' ? 0 : CONFIG.game.durationSec,
    })
    this.events.emit('boss', { boss: null })
  }

  private continueRun(): void {
    this.status = 'running'
    this.lastTime = performance.now()
    this.accumulator = 0
    this.emitBuffs()
    if (this.pendingLevelUps > 0) this.offerUpgrade()
  }

  private frame = (now: number): void => {
    const rawDt = (now - this.lastTime) / 1000
    const frameDt = Math.min(rawDt, CONFIG.loop.maxFrameDt)
    this.lastTime = now

    if (this.status === 'running') {
      this.accumulator += frameDt
      while (this.accumulator >= CONFIG.loop.fixedDt) {
        this.update(CONFIG.loop.fixedDt)
        this.accumulator -= CONFIG.loop.fixedDt
      }
    }

    this.render(now / 1000)
    this.rafId = requestAnimationFrame(this.frame)
  }

  private update(dt: number): void {
    this.elapsed += dt
    this.updateBuffs(dt)

    if (this.input.consumeDash() && this.player.beginDash(this.input)) {
      this.dashHealSet.clear()
      this.addShake(2.5)
      this.effects.emitRing(this.player.x, this.player.y, 34, CONFIG.colors.player, 0.3, 2)
      sound.dash()
    }

    this.player.update(dt, this.input, this.effects)
    this.updateRecuperation()
    this.enemies.update(dt, this.player, this.elapsed)
    if (this.mode === 'sandbox') this.updateSandboxSchedule()
    if (this.mode === 'endless') this.updateEndlessSchedule()
    this.weapons.update(dt, this.player, this.levels, this.level, this.enemies)
    this.pickups.update(dt, this.player, this.levels, this.level)

    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt)
      if (this.comboTimer <= 0) this.comboValue = 0
    }

    const targetX = this.player.x + this.player.vx * CONFIG.camera.lookAhead
    const targetY = this.player.y + this.player.vy * CONFIG.camera.lookAhead
    const follow = 1 - Math.exp(-CONFIG.camera.follow * dt)
    this.camera.x += (targetX - this.camera.x) * follow
    this.camera.y += (targetY - this.camera.y) * follow

    this.shake *= Math.exp(-CONFIG.camera.shakeDecay * dt)
    if (this.shake < 0.05) this.shake = 0

    this.effects.update(dt)
    this.updateEvents(dt)
  }

  private updateBuffs(dt: number): void {
    const nightLevel = this.levels.night_tariff ?? 0
    if (nightLevel > 0) {
      this.nightTimer -= dt
      if (this.nightTimer <= 0) {
        this.nightTimer = CONFIG.upgrades.nightCycleSec
        this.nightLeft +=
          CONFIG.upgrades.nightDurationSec +
          nightLevel * CONFIG.upgrades.nightDurationPerLevel +
          (synergyActive(this.levels, 'night_grid') ? 10 : 0)
        this.effects.emitRing(this.player.x, this.player.y, 80, '#93c5fd', 0.8, 3)
        this.emitBuffs()
      }
    }

    if (this.nightLeft > 0) {
      this.nightLeft = Math.max(0, this.nightLeft - dt)
    }

    const insulation = this.levels.insulation ?? 0
    if (insulation > 0) {
      this.shieldTimer -= dt
      if (this.shieldTimer <= 0) {
        this.shieldTimer = Math.max(
          8,
          (CONFIG.upgrades.insulationCooldown +
            insulation * CONFIG.upgrades.insulationPerLevel) *
            (synergyActive(this.levels, 'reserve') ? 0.7 : 1),
        )
        if (!this.player.shieldActive) {
          this.player.shieldActive = true
          this.effects.emitRing(this.player.x, this.player.y, 30, '#5eead4', 0.5, 2)
          this.emitBuffs()
        }
      }
    } else if (this.player.shieldActive) {
      this.player.shieldActive = false
      this.emitBuffs()
    }
  }

  private updateRecuperation(): void {
    const level = this.levels.recuperation ?? 0
    if (level <= 0 || !this.player.dashing) return
    if (this.dashHealSet.size >= DASH_HEAL_LIMIT) return

    const healAmount =
      (CONFIG.player.dashHealBase + level * CONFIG.player.dashHealPerLevel) *
      (synergyActive(this.levels, 'reserve') ? 1.8 : 1)
    const radius = CONFIG.player.dashHealRadius

    const consider = (enemy: Enemy): void => {
      if (this.dashHealSet.size >= DASH_HEAL_LIMIT) return
      if (!enemy.active || this.dashHealSet.has(enemy)) return
      if (Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y) > radius + enemy.radius) {
        return
      }
      this.dashHealSet.add(enemy)
      if (this.player.heal(healAmount) > 0) {
        this.emitHp()
        this.effects.emitNumber(
          this.player.x,
          this.player.y - this.player.radius - 10,
          healAmount,
          '#5eead4',
        )
      }
    }

    for (const enemy of this.enemies.list) consider(enemy)
  }

  private updateSandboxSchedule(): void {
    const miniAt = CONFIG.sandbox.miniBossAtSec
    while (
      this.sandboxMiniIndex < miniAt.length &&
      this.elapsed >= miniAt[this.sandboxMiniIndex]
    ) {
      const order = CONFIG.sandbox.miniBossOrder
      const defId = order[this.sandboxMiniIndex % order.length]
      this.sandboxMiniIndex += 1
      this.enemies.spawnBoss(defId, this.player, false)
    }

    const fullAt = CONFIG.sandbox.fullBossAtSec
    while (
      this.sandboxFullIndex < fullAt.length &&
      this.elapsed >= fullAt[this.sandboxFullIndex]
    ) {
      const order = CONFIG.sandbox.fullBossOrder
      const defId = order[this.sandboxFullIndex % order.length]
      const isFinal = this.sandboxFullIndex === fullAt.length - 1
      this.sandboxFullIndex += 1
      this.enemies.spawnBoss(defId, this.player, isFinal)
    }
  }

  private updateEndlessSchedule(): void {
    const target = Math.floor(this.elapsed / CONFIG.endless.bossEverySec)
    while (this.endlessBossIndex < target) {
      const order = CONFIG.sandbox.fullBossOrder
      const defId = order[this.endlessBossIndex % order.length]
      this.endlessBossIndex += 1
      this.enemies.spawnBoss(defId, this.player, false)
    }
  }

  private registerDamage(amount: number): void {
    if (amount <= 0) return
    this.comboValue = this.comboTimer > 0 ? this.comboValue + amount : amount
    this.comboTimer = 2
    if (this.comboValue > this.bestCombo) this.bestCombo = this.comboValue
  }

  private updateEvents(dt: number): void {
    this.timeEventTimer += dt
    if (this.timeEventTimer >= 0.1) {
      this.timeEventTimer = 0
      this.events.emit('time', {
        elapsed: this.elapsed,
        remaining:
          this.mode === 'endless'
            ? this.elapsed
            : Math.max(0, CONFIG.game.durationSec - this.elapsed),
      })
    }

    this.buffEventTimer += dt
    if (this.buffEventTimer >= 0.25) {
      this.buffEventTimer = 0
      this.emitBuffs()
    }

    if (this.pendingBossHud) {
      this.bossEventTimer += dt
      if (this.bossEventTimer >= 0.12) {
        this.bossEventTimer = 0
        this.events.emit('boss', { boss: this.pendingBossHud })
      }
    }
  }

  private addXp(value: number): void {
    if (value <= 0) return
    this.xp += value * (this.nightLeft > 0 ? 2 : 1)

    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext
      this.level += 1
      this.pendingLevelUps += 1
      this.xpToNext = CONFIG.xp.baseToNext + (this.level - 1) * CONFIG.xp.perLevel
      this.events.emit('level', { level: this.level })
    }

    this.emitXp()

    if (this.pendingLevelUps > 0 && this.status === 'running') {
      this.offerUpgrade()
    }
  }

  private offerUpgrade(): void {
    if (this.status !== 'running') return

    const available = UPGRADES.filter(
      (def) => (this.levels[def.id] ?? 0) < def.maxLevel,
    )
    if (available.length === 0) {
      this.pendingLevelUps = 0
      return
    }

    const pool = [...available]
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
    }

    this.currentOffer = pool.slice(0, UPGRADE_CHOICES).map((def) => ({
      def,
      level: this.levels[def.id] ?? 0,
    }))
    this.status = 'upgrade'
    sound.levelUp()
    this.events.emit('upgradeOffer', { offer: this.currentOffer })
  }

  private handleChest(): void {
    this.chests += 1
    sound.chest()
    this.openDilemma()
  }

  private openDilemma(): void {
    if (this.status !== 'running') return

    let pool = DILEMMAS.filter((item) => !this.usedDilemmas.has(item.id))
    if (pool.length === 0) {
      this.usedDilemmas.clear()
      pool = DILEMMAS
    }

    const source = localizeDilemma(pool[Math.floor(Math.random() * pool.length)], this.lang)
    const options: [DilemmaOption, DilemmaOption] =
      Math.random() < 0.5
        ? [source.options[0], source.options[1]]
        : [source.options[1], source.options[0]]

    this.currentDilemma = { ...source, options }
    this.usedDilemmas.add(source.id)
    this.status = 'dilemma'
    this.events.emit('dilemmaOffer', { dilemma: this.currentDilemma })
  }

  private applyDilemmaReward(): string {
    const reward = Math.floor(Math.random() * 3)
    const be = this.lang === 'be'
    if (reward === 0) {
      this.player.heal(this.player.maxHp)
      this.effects.emitRing(this.player.x, this.player.y, 46, '#5eead4', 0.6, 3)
      return be ? 'Поўны зарад' : 'Полный заряд'
    }
    if (reward === 1) {
      this.enemies.damageInRadius(this.player.x, this.player.y, 220, 120)
      this.effects.emitRing(this.player.x, this.player.y, 220, '#f2b84b', 0.7, 5)
      this.addShake(6)
      return be ? 'Хваля разраду вакол' : 'Волна разряда вокруг'
    }
    this.weapons.triggerAttackBuff(15)
    this.effects.emitRing(this.player.x, this.player.y, 60, '#93c5fd', 0.5, 3)
    return be ? 'Хуткасць атакі ×2 на 15 с' : 'Скорость атаки ×2 на 15 с'
  }

  private applyDilemmaPenalty(): string {
    const be = this.lang === 'be'
    if (Math.random() < 0.5) {
      this.player.applySlow(5, 0.6)
      return be ? 'Перагрэў: рух запаволены на 5 с' : 'Перегрев: движение замедлено на 5 с'
    }
    this.weapons.triggerAttackDebuff(5)
    return be
      ? 'Кампрэсар плача: атака павольнейшая 5 с'
      : 'Компрессор плачет: атака медленнее 5 с'
  }

  private handleKill(enemy: Enemy): void {
    this.kills += 1
    const xp =
      enemy.def.xp * (enemy.elite ? CONFIG.world.eliteXpMult : 1) * this.difficulty.xp
    if (xp > 0) this.pickups.spawnSpark(enemy.x, enemy.y, xp)
    if (enemy.elite) {
      this.pickups.spawnChest(enemy.x, enemy.y)
      this.effects.emitRing(enemy.x, enemy.y, 34, CONFIG.colors.gold, 0.6, 2)
      sound.pickup()
    }
    this.events.emit('kill', { enemyId: enemy.def.id })
  }

  private handleBossSpawned(boss: Enemy): void {
    this.addShake(boss.def.tier === 'boss' ? 16 : 9)
    sound.bossSpawn()
    this.effects.emitRing(
      this.player.x,
      this.player.y,
      boss.def.tier === 'boss' ? 260 : 170,
      boss.def.color,
      1.1,
      4,
    )
    const name = this.lang === 'be' && boss.def.nameBe ? boss.def.nameBe : boss.def.name
    const suffix = boss.def.tier === 'miniboss'
      ? this.lang === 'be'
        ? ' — міні-бос'
        : ' — мини-босс'
      : ''
    this.emitSandboxToast(`${name}${suffix}`)
  }

  private handleBossHp(boss: Enemy): void {
    if (!boss.active) return
    const current = this.enemies.currentBoss
    if (!current || current !== boss) return
    this.pendingBossHud = {
      hp: Math.max(0, boss.hp),
      maxHp: boss.maxHp,
      enraged: boss.enraged,
      name: this.lang === 'be' && boss.def.nameBe ? boss.def.nameBe : boss.def.name,
      tier: boss.def.tier ?? 'boss',
    }
  }

  private handleBossDefeated(boss: Enemy): void {
    this.effects.emitRing(boss.x, boss.y, 220, boss.def.color, 0.9, 4)
    this.pendingBossHud = null
    const wins = boss.finalBoss || (this.mode === 'classic' && boss.def.tier === 'boss')
    if (wins) {
      this.events.emit('boss', { boss: null })
      this.finish(true)
      return
    }
    const remaining = this.enemies.currentBoss
    if (remaining) {
      this.handleBossHp(remaining)
    } else {
      this.events.emit('boss', { boss: null })
    }
  }

  private handlePlayerDamage(raw: number): void {
    if (this.status !== 'running') return
    if (this.godMode) return
    if (this.player.invulnerable > 0) return

    if (this.player.shieldActive) {
      this.player.shieldActive = false
      this.player.invulnerable = 0.7
      this.effects.emitRing(this.player.x, this.player.y, 42, '#5eead4', 0.5, 3)
      this.emitBuffs()
      sound.hit()
      return
    }

    const reduction = Math.min(
      0.6,
      (this.levels.class_a ?? 0) * 0.08 +
        (synergyActive(this.levels, 'night_grid') ? 0.08 : 0),
    )
    const amount = Math.max(1, raw * this.difficulty.enemyDamage * (1 - reduction))
    this.player.hp = Math.max(0, this.player.hp - amount)
    this.damageTaken += amount
    this.player.invulnerable = CONFIG.player.iframesSec
    this.addShake(7)
    this.effects.emitBurst(this.player.x, this.player.y, CONFIG.colors.danger, 10)
    this.effects.emitNumber(
      this.player.x,
      this.player.y - this.player.radius - 8,
      amount,
      CONFIG.colors.danger,
    )
    sound.hit()
    this.emitHp()

    if (this.player.hp <= 0) this.finish(false)
  }

  private handleHeal(amount: number): void {
    if (this.player.heal(amount) > 0) this.emitHp()
  }

  private unlockFact(factId: string): void {
    if (!factId || this.runFacts.has(factId)) return
    this.runFacts.add(factId)
    this.events.emit('fact', { factId })
  }

  private finish(victory: boolean): void {
    if (this.status === 'over') return
    this.status = 'over'
    this.currentDilemma = null
    this.currentOffer = null

    const stats = this.buildStats()
    if (victory) sound.victory()
    else sound.gameOver()
    this.events.emit(victory ? 'victory' : 'gameOver', { stats })
  }

  private buildStats(): RunStats {
    const energySavedKwh =
      this.kills * CONFIG.stats.kwhPerKill +
      this.correctAnswers * CONFIG.stats.kwhPerCorrect +
      (this.elapsed / 60) * CONFIG.stats.kwhPerMinute

    return {
      elapsedSec: this.elapsed,
      kills: this.kills,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      level: this.level,
      energySavedKwh,
      chests: this.chests,
      newFactIds: Array.from(this.runFacts),
      synergyIds: activeSynergies(this.levels).map((def) => def.id),
      bestCombo: this.bestCombo,
      damageTaken: this.damageTaken,
    }
  }

  private emitHp(): void {
    this.events.emit('hp', {
      hp: this.player.hp,
      maxHp: this.player.maxHp,
    })
  }

  private emitXp(): void {
    this.events.emit('xp', {
      xp: this.xp,
      xpToNext: this.xpToNext,
      level: this.level,
    })
  }

  private emitBuffs(): void {
    const buffs: Buffs = {
      nightSec: this.nightLeft,
      shield: this.player.shieldActive,
      dashCooldown: this.player.dashCooldown,
    }
    this.events.emit('buff', { buffs })
  }

  private emitUpgrades(): void {
    this.events.emit('upgrades', { levels: { ...this.levels } })
  }

  private addShake(amount: number): void {
    this.shake = Math.min(24, Math.max(this.shake, amount))
  }

  private render(time: number): void {
    const { ctx, viewWidth: w, viewHeight: h } = this
    if (w === 0 || h === 0) return

    ctx.fillStyle = CONFIG.colors.bgBottom
    ctx.fillRect(0, 0, w, h)

    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0
    const shakeY = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0

    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(this.zoom, this.zoom)
    ctx.translate(-this.camera.x + shakeX / this.zoom, -this.camera.y + shakeY / this.zoom)
    const margin = 8
    const halfW = w / (2 * this.zoom)
    const halfH = h / (2 * this.zoom)
    this.backdrop.draw(
      ctx,
      this.camera.x - halfW - margin,
      this.camera.y - halfH - margin,
      this.camera.x + halfW + margin,
      this.camera.y + halfH + margin,
    )
    this.pickups.draw(ctx, time)
    this.enemies.draw(ctx, time)
    this.weapons.draw(ctx, time)
    this.player.draw(ctx, time)
    this.effects.draw(ctx)
    ctx.restore()

    if (this.vignette) {
      ctx.fillStyle = this.vignette
      ctx.fillRect(0, 0, w, h)
    }
  }

  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    const width = this.canvas.clientWidth
    const height = this.canvas.clientHeight
    if (width === 0 || height === 0) return

    this.viewWidth = width
    this.viewHeight = height
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const vignette = this.ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.2,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.78,
    )
    vignette.addColorStop(0, 'rgba(3, 6, 11, 0)')
    vignette.addColorStop(0.72, 'rgba(3, 6, 11, 0)')
    vignette.addColorStop(1, CONFIG.colors.vignette)
    this.vignette = vignette
  }
}
