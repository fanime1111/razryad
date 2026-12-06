import { CONFIG } from './config'
import { ENEMY_BY_ID } from '../data/enemies'
import type { Effects } from './effects'
import type { Player } from './player'
import { drawShadow, drawSprite } from './sprites'
import type { SpriteKey } from './sprites'
import type { BossAttack, EnemyDef, GameMode, WaveDef } from './types'

type WindupKind = BossAttack | 'beam' | null

export interface Enemy {
  active: boolean
  def: EnemyDef
  x: number
  y: number
  hp: number
  maxHp: number
  radius: number
  speed: number
  elite: boolean
  finalBoss: boolean
  shieldHp: number
  slowTimer: number
  slowFactor: number
  shotTimer: number
  hitFlash: number
  dashMark: number
  seed: number
  ringTimer: number
  summonTimer: number
  beamTimer: number
  enraged: boolean
  chargeWindup: number
  chargeTime: number
  chargeDirX: number
  chargeDirY: number
  windup: number
  windupMax: number
  windupKind: WindupKind
  attackFlash: number
  lifetime: number
}

interface Projectile {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  damage: number
  life: number
  color: string
}

interface Puddle {
  active: boolean
  x: number
  y: number
  radius: number
  life: number
  maxLife: number
  tick: number
  damage: number
}

interface Beam {
  active: boolean
  x1: number
  y1: number
  x2: number
  y2: number
  timer: number
  arm: number
  damage: number
  hit: boolean
}

export interface EnemyCallbacks {
  onKill: (enemy: Enemy) => void
  onPlayerDamage: (amount: number) => void
  onDamage?: (amount: number) => void
  onEncounter: (def: EnemyDef) => void
  onBossSpawned: (boss: Enemy) => void
  onBossHp: (boss: Enemy) => void
  onBossDefeated: (boss: Enemy) => void
}

export interface EnemyOptions {
  waves: WaveDef[]
  hpMult: number
  speedMult: number
  spawnMult: number
  mode: GameMode
}

const CLASSIC_BOSS_ID = 'overload_boss'
const BOSS_PROJECTILE_COLOR = '#fb7185'
const MINI_PROJECTILE_COLOR = '#fde68a'

export class EnemyManager {
  private readonly enemies: Enemy[]
  private readonly projectiles: Projectile[]
  private readonly puddles: Puddle[]
  private readonly beams: Beam[]
  private readonly effects: Effects
  private readonly callbacks: EnemyCallbacks
  private readonly waves: WaveDef[]
  private readonly hpMult: number
  private readonly speedMult: number
  private readonly spawnMult: number
  private readonly mode: GameMode
  private readonly bosses: Enemy[] = []
  private bossSpawned = false
  private spawnAccumulator = 0
  private waveIndex = -1
  private cycleHp = 1
  private cycleSpeed = 1

  constructor(effects: Effects, callbacks: EnemyCallbacks, options: EnemyOptions) {
    this.effects = effects
    this.callbacks = callbacks
    this.waves = options.waves
    this.hpMult = options.hpMult
    this.speedMult = options.speedMult
    this.spawnMult = options.spawnMult
    this.mode = options.mode
    this.enemies = Array.from({ length: CONFIG.world.maxEnemies }, () => this.makeEmptyEnemy())
    this.projectiles = Array.from({ length: 180 }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, radius: 4, damage: 0, life: 0, color: '#fff',
    }))
    this.puddles = Array.from({ length: 24 }, () => ({
      active: false, x: 0, y: 0, radius: 0, life: 0, maxLife: 1, tick: 0, damage: 0,
    }))
    this.beams = Array.from({ length: 12 }, () => ({
      active: false, x1: 0, y1: 0, x2: 0, y2: 0, timer: 0, arm: 0, damage: 0, hit: false,
    }))
  }

  reset(): void {
    for (const enemy of this.enemies) enemy.active = false
    for (const projectile of this.projectiles) projectile.active = false
    for (const puddle of this.puddles) puddle.active = false
    for (const beam of this.beams) beam.active = false
    this.bosses.length = 0
    this.bossSpawned = false
    this.spawnAccumulator = 0
    this.waveIndex = -1
    this.cycleHp = 1
    this.cycleSpeed = 1
  }

  get list(): Enemy[] {
    return this.enemies
  }

  get currentBoss(): Enemy | null {
    let mini: Enemy | null = null
    for (const boss of this.bosses) {
      if (!boss.active) continue
      if (boss.def.tier === 'boss') return boss
      if (!mini) mini = boss
    }
    return mini
  }

  get activeBosses(): Enemy[] {
    return this.bosses.filter((boss) => boss.active)
  }

  damage(enemy: Enemy, amount: number): number {
    if (!enemy.active) return 0
    let dealt = amount
    if (enemy.shieldHp > 0) {
      const absorbed = Math.min(enemy.shieldHp, amount * 0.5)
      enemy.shieldHp -= absorbed
      dealt = amount - absorbed
    }
    const real = Math.min(dealt, Math.max(0, enemy.hp))
    enemy.hp -= dealt
    enemy.hitFlash = 0.12
    if (real > 0) this.callbacks.onDamage?.(real)
    if (enemy.hp <= 0) this.kill(enemy)
    return dealt
  }

  purgeWeak(x: number, y: number, radius: number, hpThreshold: number): number {
    let killed = 0
    for (const enemy of this.enemies) {
      if (!enemy.active || enemy.def.behavior === 'boss') continue
      if (enemy.hp > hpThreshold) continue
      if (Math.hypot(enemy.x - x, enemy.y - y) > radius) continue
      this.damage(enemy, 99999)
      killed += 1
    }
    return killed
  }

  damageInRadius(x: number, y: number, radius: number, amount: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.active) continue
      if (Math.hypot(enemy.x - x, enemy.y - y) <= radius + enemy.radius) {
        this.damage(enemy, amount)
      }
    }
  }

  slowAndPush(x: number, y: number, radius: number, factor: number, duration: number, damage: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.active) continue
      const dx = enemy.x - x
      const dy = enemy.y - y
      const dist = Math.hypot(dx, dy)
      if (dist > radius + enemy.radius) continue
      enemy.slowTimer = Math.max(enemy.slowTimer, duration)
      enemy.slowFactor = Math.min(enemy.slowFactor, factor)
      const push = 70 / Math.max(40, dist)
      enemy.x += dx * push
      enemy.y += dy * push
      this.damage(enemy, damage)
    }
  }

  spawnNear(typeId: string, player: Player, elite = false): Enemy | null {
    const def = ENEMY_BY_ID[typeId]
    if (!def || def.behavior === 'boss') return null
    const angle = Math.random() * Math.PI * 2
    const distance = 220 + Math.random() * 140
    return this.spawnAt(def, player.x + Math.cos(angle) * distance, player.y + Math.sin(angle) * distance, elite)
  }

  spawnBoss(defId: string, player: Player, finalBoss = false): Enemy | null {
    const def = ENEMY_BY_ID[defId]
    if (!def || def.behavior !== 'boss') return null

    const boss = this.enemies.find((item) => !item.active)
    if (!boss) return null

    const isFull = def.tier === 'boss'
    const angle = Math.random() * Math.PI * 2
    const distance = isFull ? 340 : 260

    boss.active = true
    boss.def = def
    boss.x = player.x + Math.cos(angle) * distance
    boss.y = player.y + Math.sin(angle) * distance - (isFull ? 80 : 0)
    boss.hp = def.hp * this.hpMult * this.cycleHp
    boss.maxHp = boss.hp
    boss.radius = def.radius
    boss.speed = def.speed * this.speedMult * this.cycleSpeed
    boss.elite = false
    boss.finalBoss = finalBoss
    boss.shieldHp = 0
    boss.slowTimer = 0
    boss.slowFactor = 1
    boss.shotTimer = 1.2
    boss.hitFlash = 0
    boss.dashMark = -1
    boss.seed = Math.random() * Math.PI * 2
    boss.ringTimer = isFull ? CONFIG.boss.ringIntervalP1 : 2
    boss.summonTimer = 2.5
    boss.beamTimer = 4
    boss.enraged = false
    boss.chargeWindup = 0
    boss.chargeTime = 0
    boss.chargeDirX = 0
    boss.chargeDirY = 0
    boss.windup = 0
    boss.windupMax = 1
    boss.windupKind = null
    boss.attackFlash = 0

    this.bosses.push(boss)
    this.effects.emitRing(boss.x, boss.y, isFull ? 240 : 160, def.color, 1.1, 4)
    this.callbacks.onEncounter(def)
    this.callbacks.onBossSpawned(boss)
    return boss
  }

  clear(includeBosses = false): void {
    for (const enemy of this.enemies) {
      if (!enemy.active) continue
      if (enemy.def.behavior === 'boss' && !includeBosses) continue
      enemy.active = false
    }
    for (const projectile of this.projectiles) projectile.active = false
    for (const puddle of this.puddles) puddle.active = false
    for (const beam of this.beams) beam.active = false
    if (includeBosses) this.bosses.length = 0
  }

  update(dt: number, player: Player, elapsed: number): void {
    this.spawnWaves(dt, player, elapsed)
    for (const boss of this.bosses) {
      if (boss.active) this.updateBoss(dt, boss, player)
    }

    const time = performance.now() / 1000
    for (const enemy of this.enemies) {
      if (!enemy.active) continue
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt)
      enemy.attackFlash = Math.max(0, enemy.attackFlash - dt)
      enemy.slowTimer = Math.max(0, enemy.slowTimer - dt)
      if (enemy.slowTimer <= 0) enemy.slowFactor = 1
      if (enemy.def.behavior === 'boss') continue
      if (enemy.lifetime >= 0) {
        enemy.lifetime -= dt
        if (enemy.lifetime <= 0) {
          this.effects.emitBurst(enemy.x, enemy.y, enemy.def.color, 8)
          enemy.active = false
          continue
        }
      }
      if (Math.hypot(enemy.x - player.x, enemy.y - player.y) > CONFIG.world.despawnRadius) {
        enemy.active = false
        continue
      }
      this.updateEnemy(dt, enemy, player, time)
    }

    this.updateProjectiles(dt, player)
    this.updatePuddles(dt, player)
    this.updateBeams(dt, player)
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    for (const puddle of this.puddles) {
      if (!puddle.active) continue
      const ratio = puddle.life / puddle.maxLife
      const step = Math.max(5, Math.round(puddle.radius / 6))
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let gx = -puddle.radius; gx < puddle.radius; gx += step) {
        for (let gy = -puddle.radius; gy < puddle.radius; gy += step) {
          const dist = Math.hypot(gx + step / 2, gy + step / 2)
          if (dist > puddle.radius) continue
          const edge = dist > puddle.radius - step * 1.7
          ctx.globalAlpha = ratio * (edge ? 0.5 : 0.2) * (0.85 + Math.sin(time * 5 + gx + gy) * 0.15)
          ctx.fillStyle = edge ? '#fdba74' : '#fb923c'
          ctx.fillRect(puddle.x + gx, puddle.y + gy, step - 1, step - 1)
        }
      }
      ctx.restore()
    }

    for (const beam of this.beams) {
      if (!beam.active) continue
      const charged = beam.timer <= beam.arm
      ctx.save()
      ctx.globalAlpha = charged ? 0.85 : 0.18 + Math.sin(time * 18) * 0.08
      ctx.strokeStyle = charged ? '#fda4af' : '#fb7185'
      ctx.lineWidth = charged ? 5 : 1.5
      ctx.beginPath()
      ctx.moveTo(beam.x1, beam.y1)
      ctx.lineTo(beam.x2, beam.y2)
      ctx.stroke()
      ctx.restore()
    }

    for (const enemy of this.enemies) if (enemy.active) this.drawEnemy(ctx, enemy, time)

    for (const projectile of this.projectiles) {
      if (!projectile.active) continue
      const unit = Math.max(1.5, projectile.radius * 0.55)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.22
      ctx.fillStyle = projectile.color
      ctx.beginPath()
      ctx.arc(projectile.x, projectile.y, projectile.radius * 2.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.imageSmoothingEnabled = false
      ctx.fillStyle = projectile.color
      ctx.fillRect(projectile.x - unit * 1.8, projectile.y - unit * 0.5, unit * 3.6, unit)
      ctx.fillRect(projectile.x - unit * 0.5, projectile.y - unit * 1.8, unit, unit * 3.6)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(projectile.x - unit * 0.5, projectile.y - unit * 0.5, unit, unit)
      ctx.restore()
    }
  }

  private makeEmptyEnemy(): Enemy {
    return {
      active: false,
      def: ENEMY_BY_ID.charger,
      x: 0, y: 0, hp: 0, maxHp: 1, radius: 10, speed: 0, elite: false,
      finalBoss: false,
      shieldHp: 0, slowTimer: 0, slowFactor: 1, shotTimer: 0, hitFlash: 0,
      dashMark: -1, seed: 0, ringTimer: 0, summonTimer: 0, beamTimer: 0, enraged: false,
      chargeWindup: 0, chargeTime: 0, chargeDirX: 0, chargeDirY: 0,
      windup: 0, windupMax: 1, windupKind: null, attackFlash: 0,
      lifetime: -1,
    }
  }

  private spawnWaves(dt: number, player: Player, elapsed: number): void {
    if (
      this.mode === 'classic' &&
      !this.bossSpawned &&
      elapsed >= CONFIG.boss.spawnAtSec
    ) {
      this.spawnBoss(CLASSIC_BOSS_ID, player, true)
      this.bossSpawned = true
    }

    const endless = this.mode === 'endless'
    const cycle = endless ? Math.floor(elapsed / CONFIG.endless.waveCycleSec) : 0
    this.cycleHp = 1 + cycle * CONFIG.endless.hpGrowth
    this.cycleSpeed = 1 + cycle * CONFIG.endless.speedGrowth
    const waveTime = endless ? elapsed % CONFIG.endless.waveCycleSec : elapsed

    const waveIndex = this.waves.findIndex((item) => waveTime < item.endSec)
    const index = waveIndex < 0 ? this.waves.length - 1 : waveIndex
    if (index !== this.waveIndex) {
      this.waveIndex = index
      this.cullDistant(player, CONFIG.world.waveCullRadius)
    }
    const wave = this.waves[index]
    const rate = wave.spawnRate * (1 + cycle * CONFIG.endless.spawnGrowth)
    this.spawnAccumulator += dt * rate * this.spawnMult
    let budget = 12
    while (this.spawnAccumulator >= 1 && budget > 0) {
      this.spawnAccumulator -= 1
      budget -= 1
      const typeId = wave.types[Math.floor(Math.random() * wave.types.length)]
      this.spawnEnemy(typeId, player, wave.eliteChance)
    }
  }

  private cullDistant(player: Player, radius: number): void {
    for (const enemy of this.enemies) {
      if (!enemy.active || enemy.def.behavior === 'boss') continue
      if (Math.hypot(enemy.x - player.x, enemy.y - player.y) > radius) enemy.active = false
    }
  }

  private spawnEnemy(typeId: string, player: Player, eliteChance: number): Enemy | null {
    const def = ENEMY_BY_ID[typeId]
    if (!def) return null

    const angle = Math.random() * Math.PI * 2
    const distance = CONFIG.world.spawnRadius + Math.random() * CONFIG.world.spawnRadiusSpread
    return this.spawnAt(
      def,
      player.x + Math.cos(angle) * distance,
      player.y + Math.sin(angle) * distance,
      Math.random() < eliteChance,
    )
  }

  private spawnAt(def: EnemyDef, x: number, y: number, elite: boolean): Enemy | null {
    const enemy = this.enemies.find((item) => !item.active)
    if (!enemy) return null

    enemy.active = true
    enemy.def = def
    enemy.x = x
    enemy.y = y
    enemy.elite = elite
    enemy.finalBoss = false
    enemy.hp = def.hp * (elite ? CONFIG.world.eliteHpMult : 1) * this.hpMult * this.cycleHp
    enemy.maxHp = enemy.hp
    enemy.radius = def.radius * (elite ? 1.18 : 1)
    enemy.speed = def.speed * (elite ? 1.05 : 1) * this.speedMult * this.cycleSpeed
    enemy.shieldHp = def.behavior === 'armored' ? def.hp * 0.4 * this.hpMult * this.cycleHp : 0
    enemy.slowTimer = 0
    enemy.slowFactor = 1
    enemy.shotTimer = 1 + Math.random() * 1.5
    enemy.hitFlash = 0
    enemy.dashMark = -1
    enemy.seed = Math.random() * Math.PI * 2
    enemy.ringTimer = 2
    enemy.summonTimer = 3
    enemy.beamTimer = 4
    enemy.enraged = false
    enemy.chargeWindup = 0
    enemy.chargeTime = 0
    enemy.chargeDirX = 0
    enemy.chargeDirY = 0
    enemy.windup = 0
    enemy.windupMax = 1
    enemy.windupKind = null
    enemy.attackFlash = 0
    enemy.lifetime = -1

    this.callbacks.onEncounter(def)
    return enemy
  }

  private spawnSummonedEnemy(typeId: string, player: Player): void {
    const spawned = this.spawnEnemy(typeId, player, 0)
    if (spawned) {
      spawned.lifetime = CONFIG.world.summonLifetimeSec * (0.8 + Math.random() * 0.4)
    }
  }

  private updateEnemy(dt: number, enemy: Enemy, player: Player, time: number): void {
    const dx = player.x - enemy.x
    const dy = player.y - enemy.y
    const distance = Math.hypot(dx, dy) || 1
    const nx = dx / distance
    const ny = dy / distance
    const slow = enemy.slowTimer > 0 ? enemy.slowFactor : 1
    const speed = enemy.speed * slow
    let moveX = nx
    let moveY = ny

    if (enemy.def.behavior === 'ranged') {
      if (distance < 200) {
        moveX = -nx
        moveY = -ny
      } else if (distance < 300) {
        moveX = -ny
        moveY = nx
      }
      enemy.shotTimer -= dt
      if (enemy.shotTimer <= 0 && distance < 540) {
        this.shoot(enemy.x, enemy.y, nx, ny, 190, enemy.def.damage, 5, '#f87171')
        enemy.shotTimer = 2.1 + Math.random() * 0.8
      }
    } else if (enemy.def.behavior === 'swarm' || enemy.def.behavior === 'armored') {
      const wobble = Math.sin(time * 2.4 + enemy.seed) * 0.35
      moveX = nx - ny * wobble
      moveY = ny + nx * wobble
    } else if (enemy.def.behavior === 'tank') {
      if (distance < 150) player.applySlow(0.25, 0.62)
    }

    const length = Math.hypot(moveX, moveY) || 1
    enemy.x += (moveX / length) * speed * dt
    enemy.y += (moveY / length) * speed * dt

    if (distance < enemy.radius + player.radius + 2) {
      this.callbacks.onPlayerDamage(enemy.def.damage)
    }
  }

  private updateBoss(dt: number, boss: Enemy, player: Player): void {
    const ratio = Math.max(0, boss.hp / boss.maxHp)
    if (boss.def.tier === 'miniboss') {
      this.updateMiniboss(dt, boss, player, ratio)
    } else {
      this.updateFullBoss(dt, boss, player, ratio)
    }
    this.callbacks.onBossHp(boss)
  }

  private updateFullBoss(dt: number, boss: Enemy, player: Player, ratio: number): void {
    const enraged = ratio <= 0.33
    if (enraged && !boss.enraged) {
      boss.enraged = true
      boss.speed *= 1.3
      this.effects.emitRing(boss.x, boss.y, 300, boss.def.color, 0.9, 5)
    }

    const dx = player.x - boss.x
    const dy = player.y - boss.y
    const distance = Math.hypot(dx, dy) || 1
    const busy = boss.windup > 0
    const moveSpeed = boss.speed * (busy ? 0.12 : 1)
    if (distance > 120) {
      boss.x += (dx / distance) * moveSpeed * dt
      boss.y += (dy / distance) * moveSpeed * dt
    }
    if (distance < boss.radius + player.radius + 2) {
      this.callbacks.onPlayerDamage(boss.def.damage * (boss.enraged ? 1.5 : 1))
    }

    if (busy) {
      boss.windup -= dt
      if (boss.windup <= 0) this.executeBossWindup(boss, player, dx, dy)
      return
    }

    const phase = ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3
    const speedMul = boss.enraged ? 0.65 : 1

    boss.ringTimer -= dt
    if (boss.ringTimer <= 0) {
      boss.ringTimer = (
        phase === 1
          ? CONFIG.boss.ringIntervalP1
          : phase === 2
            ? CONFIG.boss.ringIntervalP2
            : CONFIG.boss.ringIntervalP3
      ) * speedMul
      this.beginWindup(boss, 'ring', 0.48)
      return
    }

    if (phase >= 2) {
      boss.summonTimer -= dt
      if (boss.summonTimer <= 0) {
        boss.summonTimer = CONFIG.boss.summonInterval * speedMul
        this.beginWindup(boss, 'summon', 0.6)
        return
      }
    }

    if (phase >= 3) {
      boss.beamTimer -= dt
      if (boss.beamTimer <= 0) {
        boss.beamTimer = CONFIG.boss.beamInterval * speedMul
        this.beginWindup(boss, 'beam', 0.45)
      }
    }
  }

  private beginWindup(boss: Enemy, kind: WindupKind, duration: number): void {
    if (boss.windup > 0) return
    boss.windup = duration
    boss.windupMax = duration
    boss.windupKind = kind
    boss.attackFlash = 0
  }

  private executeBossWindup(boss: Enemy, player: Player, dx: number, dy: number): void {
    const kind = boss.windupKind
    boss.windup = 0
    boss.windupKind = null
    boss.attackFlash = 0.34

    if (kind === 'ring') {
      const count = boss.def.id === 'boss_blackout' ? 24 : 18
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + boss.seed
        this.shoot(
          boss.x, boss.y, Math.cos(angle), Math.sin(angle),
          CONFIG.boss.projectileSpeed,
          CONFIG.boss.projectileDamage * (boss.enraged ? 1.4 : 1),
          6, BOSS_PROJECTILE_COLOR,
        )
      }
      this.effects.emitRing(boss.x, boss.y, 150, boss.def.color, 0.55, 4)
      this.effects.emitBurst(boss.x, boss.y, boss.def.color, 12)
    } else if (kind === 'summon') {
      const typeId = boss.def.id === 'boss_blackout' ? 'old_cable' : 'charger'
      for (let i = 0; i < 5; i += 1) this.spawnSummonedEnemy(typeId, player)
      this.effects.emitRing(boss.x, boss.y, 190, boss.def.color, 0.7, 3)
    } else if (kind === 'beam') {
      const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.8
      const beam = this.beams.find((item) => !item.active) ?? this.beams[0]
      beam.active = true
      beam.x1 = boss.x
      beam.y1 = boss.y
      beam.x2 = boss.x + Math.cos(angle) * 1100
      beam.y2 = boss.y + Math.sin(angle) * 1100
      beam.timer = 1.15
      beam.arm = 0.8
      beam.damage = CONFIG.boss.beamDamage
      beam.hit = false
      this.effects.emitBurst(boss.x, boss.y, boss.def.color, 10)
    }
  }

  private updateMiniboss(dt: number, boss: Enemy, player: Player, ratio: number): void {
    if (ratio <= 0.33 && !boss.enraged) {
      boss.enraged = true
      boss.speed *= 1.25
      this.effects.emitRing(boss.x, boss.y, 180, boss.def.color, 0.7, 4)
    }

    const dx = player.x - boss.x
    const dy = player.y - boss.y
    const distance = Math.hypot(dx, dy) || 1
    const nx = dx / distance
    const ny = dy / distance
    const attack = boss.def.attack ?? 'ring'
    const speed = boss.speed * (boss.enraged ? 1.2 : 1)

    if (boss.windup > 0) {
      boss.windup -= dt
      if (attack === 'charge') {
        boss.chargeDirX = nx
        boss.chargeDirY = ny
      }
      if (boss.windup <= 0) this.executeMiniWindup(boss, player, attack)
    }

    if (distance < boss.radius + player.radius + 2) {
      this.callbacks.onPlayerDamage(boss.def.damage)
    }

    if (attack === 'charge' && boss.chargeTime > 0) {
      boss.chargeTime -= dt
      boss.x += boss.chargeDirX * speed * 5.2 * dt
      boss.y += boss.chargeDirY * speed * 5.2 * dt
      if (boss.chargeTime <= 0) {
        this.effects.emitRing(boss.x, boss.y, 70, boss.def.color, 0.35, 2)
      }
      return
    }

    if (attack === 'charge') {
      const charging = boss.windup > 0
      boss.ringTimer -= dt
      if (boss.ringTimer <= 0 && !charging) {
        boss.ringTimer = CONFIG.sandbox.miniBossChargeInterval * (boss.enraged ? 0.72 : 1)
        boss.chargeDirX = nx
        boss.chargeDirY = ny
        this.beginWindup(boss, 'charge', 0.75)
        return
      }
      if (distance > 220) {
        boss.x += nx * speed * 0.4 * dt
        boss.y += ny * speed * 0.4 * dt
      }
      return
    }

    if (distance > 230) {
      boss.x += nx * speed * dt
      boss.y += ny * speed * dt
    } else if (distance < 120) {
      boss.x -= nx * speed * 0.45 * dt
      boss.y -= ny * speed * 0.45 * dt
    }

    if (attack === 'ring') {
      boss.ringTimer -= dt
      if (boss.ringTimer <= 0) {
        boss.ringTimer = CONFIG.sandbox.miniBossRingInterval * (boss.enraged ? 0.72 : 1)
        this.beginWindup(boss, 'ring', 0.42)
      }
    } else if (attack === 'spiral') {
      boss.ringTimer -= dt
      if (boss.ringTimer <= 0) {
        boss.ringTimer = CONFIG.sandbox.miniBossSpiralInterval * (boss.enraged ? 0.7 : 1)
        this.beginWindup(boss, 'spiral', 0.3)
      }
    } else if (attack === 'summon') {
      boss.summonTimer -= dt
      if (boss.summonTimer <= 0) {
        boss.summonTimer = CONFIG.sandbox.miniBossSummonInterval * (boss.enraged ? 0.7 : 1)
        this.beginWindup(boss, 'summon', 0.52)
      }
      boss.shotTimer -= dt
      if (boss.shotTimer <= 0) {
        boss.shotTimer = 1.9
        const spread = boss.enraged ? 3 : 1
        for (let i = 0; i < spread; i += 1) {
          const angle = Math.atan2(dy, dx) + (i - (spread - 1) / 2) * 0.28
          this.shoot(
            boss.x, boss.y, Math.cos(angle), Math.sin(angle),
            175, boss.def.damage * 0.7, 5, boss.def.color,
          )
        }
        boss.attackFlash = Math.max(boss.attackFlash, 0.14)
      }
    }
  }

  private executeMiniWindup(boss: Enemy, player: Player, attack: BossAttack): void {
    boss.windup = 0
    boss.windupKind = null

    if (attack === 'charge') {
      boss.chargeTime = 0.42
      boss.attackFlash = 0.22
      this.effects.emitRing(boss.x, boss.y, 90, boss.def.color, 0.3, 3)
      return
    }
    if (attack === 'ring') {
      boss.attackFlash = 0.3
      const count = 12
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + boss.seed
        this.shoot(
          boss.x, boss.y, Math.cos(angle), Math.sin(angle),
          140, boss.def.damage * 0.8, 5, MINI_PROJECTILE_COLOR,
        )
      }
      this.effects.emitRing(boss.x, boss.y, 100, boss.def.color, 0.4, 3)
      return
    }
    if (attack === 'spiral') {
      boss.attackFlash = 0.24
      boss.seed += 0.42
      for (let arm = 0; arm < 2; arm += 1) {
        const angle = boss.seed + arm * Math.PI
        this.shoot(
          boss.x, boss.y, Math.cos(angle), Math.sin(angle),
          165, boss.def.damage * 0.6, 4, boss.def.color,
        )
      }
      return
    }
    if (attack === 'summon') {
      boss.attackFlash = 0.3
      const typeId = Math.random() < 0.5 ? 'charger' : 'old_cable'
      for (let i = 0; i < 4; i += 1) this.spawnSummonedEnemy(typeId, player)
      this.effects.emitRing(boss.x, boss.y, 140, boss.def.color, 0.5, 3)
    }
  }

  private shoot(
    x: number, y: number, nx: number, ny: number,
    speed: number, damage: number, radius: number, color: string,
  ): void {
    const projectile = this.projectiles.find((item) => !item.active)
    if (!projectile) return
    projectile.active = true
    projectile.x = x
    projectile.y = y
    projectile.vx = nx * speed
    projectile.vy = ny * speed
    projectile.damage = damage
    projectile.radius = radius
    projectile.life = 6
    projectile.color = color
  }

  private updateProjectiles(dt: number, player: Player): void {
    for (const projectile of this.projectiles) {
      if (!projectile.active) continue
      projectile.x += projectile.vx * dt
      projectile.y += projectile.vy * dt
      projectile.life -= dt
      if (projectile.life <= 0) {
        projectile.active = false
        continue
      }
      if (Math.hypot(projectile.x - player.x, projectile.y - player.y) < projectile.radius + player.radius) {
        projectile.active = false
        this.callbacks.onPlayerDamage(projectile.damage)
      }
    }
  }

  private updatePuddles(dt: number, player: Player): void {
    for (const puddle of this.puddles) {
      if (!puddle.active) continue
      puddle.life -= dt
      puddle.tick -= dt
      if (puddle.life <= 0) {
        puddle.active = false
        continue
      }
      if (puddle.tick <= 0 && Math.hypot(player.x - puddle.x, player.y - puddle.y) < puddle.radius) {
        puddle.tick = 0.6
        this.callbacks.onPlayerDamage(puddle.damage)
      }
    }
  }

  private updateBeams(dt: number, player: Player): void {
    for (const beam of this.beams) {
      if (!beam.active) continue
      beam.timer -= dt
      if (beam.timer <= 0) {
        beam.active = false
        continue
      }
      if (beam.timer <= beam.arm && !beam.hit) {
        const dist = distanceToSegment(player.x, player.y, beam.x1, beam.y1, beam.x2, beam.y2)
        if (dist < player.radius + 16) {
          beam.hit = true
          this.callbacks.onPlayerDamage(beam.damage)
        }
      }
    }
  }

  private kill(enemy: Enemy): void {
    enemy.active = false
    const isBoss = enemy.def.behavior === 'boss'
    this.effects.emitBurst(enemy.x, enemy.y, enemy.def.color, isBoss ? 30 : 9)
    if (enemy.def.behavior === 'explode') this.addPuddle(enemy.x, enemy.y)
    if (isBoss) {
      const index = this.bosses.indexOf(enemy)
      if (index >= 0) this.bosses.splice(index, 1)
      this.effects.emitRing(enemy.x, enemy.y, enemy.def.tier === 'boss' ? 340 : 200, enemy.def.color, 1.1, 5)
      this.callbacks.onBossDefeated(enemy)
    }
    this.callbacks.onKill(enemy)
  }

  private addPuddle(x: number, y: number): void {
    const puddle = this.puddles.find((item) => !item.active)
    if (!puddle) return
    puddle.active = true
    puddle.x = x
    puddle.y = y
    puddle.radius = 42
    puddle.life = 4
    puddle.maxLife = 4
    puddle.tick = 0.2
    puddle.damage = 4
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy, time: number): void {
    const r = enemy.radius
    const spriteKey = enemy.def.id as SpriteKey
    const windupProgress = enemy.windup > 0
      ? 1 - enemy.windup / Math.max(0.001, enemy.windupMax)
      : 0
    const flashLevel = Math.min(1, enemy.attackFlash / 0.3)
    drawShadow(ctx, enemy.x, enemy.y + r * 0.92, r * 1.9)

    if (enemy.windup > 0) {
      ctx.save()
      ctx.translate(enemy.x, enemy.y)
      const pulse = 0.55 + Math.sin(windupProgress * Math.PI * 8) * 0.35
      ctx.strokeStyle = enemy.def.color
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.3 + windupProgress * 0.55
      ctx.beginPath()
      ctx.arc(0, 0, r * (2.6 - windupProgress * 0.95), 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 0.25 + windupProgress * 0.5
      ctx.beginPath()
      ctx.arc(0, 0, r * (1.3 + pulse * 0.3), 0, Math.PI * 2)
      ctx.stroke()

      if (enemy.windupKind === 'ring') {
        const spokes = enemy.def.id === 'boss_blackout' ? 24 : 18
        ctx.globalAlpha = 0.1 + windupProgress * 0.35
        ctx.lineWidth = 1.5
        for (let i = 0; i < spokes; i += 1) {
          const angle = (i / spokes) * Math.PI * 2
          ctx.beginPath()
          ctx.moveTo(Math.cos(angle) * r * 1.5, Math.sin(angle) * r * 1.5)
          ctx.lineTo(Math.cos(angle) * r * 3.2, Math.sin(angle) * r * 3.2)
          ctx.stroke()
        }
      }

      if (enemy.windupKind === 'charge') {
        ctx.globalAlpha = 0.2 + windupProgress * 0.5
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(enemy.chargeDirX * r * 4.5, enemy.chargeDirY * r * 4.5)
        ctx.stroke()
      }
      ctx.restore()
    }

    ctx.save()

    const isBoss = enemy.def.tier === 'miniboss' || enemy.def.tier === 'boss'
    const breathe = isBoss ? Math.sin(time * 2.6 + enemy.seed) : 0
    let scaleX = 1 + breathe * 0.025
    let scaleY = 1 - breathe * 0.025
    if (enemy.windup > 0) {
      const crouch = Math.sin(windupProgress * Math.PI)
      scaleX += crouch * 0.16
      scaleY -= crouch * 0.12
    }
    if (flashLevel > 0) {
      scaleX -= flashLevel * 0.12
      scaleY += flashLevel * 0.2
    }
    const tremble = enemy.windup > 0 && windupProgress > 0.6
      ? (Math.random() - 0.5) * windupProgress * 4
      : 0
    const lunge = flashLevel * r * 0.22
    ctx.translate(enemy.x + tremble, enemy.y - lunge + breathe * r * 0.03)
    ctx.scale(scaleX, scaleY)

    ctx.shadowColor = flashLevel > 0
      ? enemy.def.color
      : enemy.elite
        ? 'rgba(242, 184, 75, 0.55)'
        : 'rgba(0, 0, 0, 0)'
    ctx.shadowBlur = flashLevel > 0 ? 30 * flashLevel : enemy.elite ? 18 : 0
    drawSprite(ctx, spriteKey, 0, 0, r * 2.55, {
      flash: enemy.hitFlash > 0,
      flip: enemy.def.behavior === 'ranged' && Math.sin(enemy.seed) < 0,
    })
    ctx.shadowBlur = 0

    if (enemy.windup > 0) {
      const orbR = r * (0.16 + windupProgress * 0.3)
      ctx.globalAlpha = 0.5 + windupProgress * 0.5
      ctx.fillStyle = enemy.def.color
      ctx.shadowColor = enemy.def.color
      ctx.shadowBlur = 18
      ctx.beginPath()
      ctx.arc(0, r * 0.32, orbR, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1
    }

    if (flashLevel > 0) {
      ctx.strokeStyle = enemy.def.color
      ctx.globalAlpha = flashLevel * 0.8
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, 0, r * (1.2 + (1 - flashLevel) * 1.1), 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    if (enemy.elite) {
      ctx.strokeStyle = 'rgba(242, 184, 75, 0.55)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(0, 0, r * 1.16, 0, Math.PI * 2)
      ctx.stroke()
    }

    if (enemy.hp < enemy.maxHp) {
      const width = r * 2
      ctx.fillStyle = 'rgba(7, 11, 16, 0.7)'
      ctx.fillRect(-width / 2, -r - 10, width, 3)
      ctx.fillStyle = enemy.def.color
      ctx.fillRect(-width / 2, -r - 10, width * Math.max(0, enemy.hp / enemy.maxHp), 3)
    }

    ctx.restore()
  }
}

function distanceToSegment(
  px: number, py: number,
  x1: number, y1: number,
  x2: number, y2: number,
): number {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSq = dx * dx + dy * dy
  if (lengthSq === 0) return Math.hypot(px - x1, py - y1)
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSq))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}
