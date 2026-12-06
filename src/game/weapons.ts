import { CONFIG } from './config'
import { synergyActive } from '../data/synergies'
import type { Effects } from './effects'
import type { Enemy, EnemyManager } from './enemies'
import type { Player } from './player'
import { drawSprite } from './sprites'
import { sound } from './sound'

export type UpgradeLevels = Record<string, number>

interface BoltPoint {
  x: number
  y: number
}

interface Bolt {
  active: boolean
  life: number
  count: number
  points: BoltPoint[]
}

export class WeaponSystem {
  private fireTimer = 0
  private critTimer = 0
  private stripTimer = 0
  private ecoTimer = 0
  private capacitorAngle = 0
  private capacitorTick = 0
  private attackBuffTimer = 0
  private attackDebuffTimer = 0
  private readonly synergies = {
    overload: false,
    cryo: false,
    superconduct: false,
    focus: false,
  }
  private readonly bolts: Bolt[]
  private readonly effects: Effects

  constructor(effects: Effects) {
    this.effects = effects
    this.bolts = Array.from({ length: 8 }, () => ({
      active: false,
      life: 0,
      count: 0,
      points: Array.from({ length: 8 }, () => ({ x: 0, y: 0 })),
    }))
  }

  reset(): void {
    this.fireTimer = 0
    this.critTimer = 0
    this.stripTimer = 0
    this.ecoTimer = 0
    this.capacitorAngle = 0
    this.capacitorTick = 0
    this.attackBuffTimer = 0
    this.attackDebuffTimer = 0
    for (const bolt of this.bolts) bolt.active = false
  }

  triggerAttackBuff(duration: number): void {
    this.attackBuffTimer = Math.max(this.attackBuffTimer, duration)
  }

  triggerAttackDebuff(duration: number): void {
    this.attackDebuffTimer = Math.max(this.attackDebuffTimer, duration)
  }

  update(
    dt: number,
    player: Player,
    levels: UpgradeLevels,
    playerLevel: number,
    enemies: EnemyManager,
  ): void {
    this.attackBuffTimer = Math.max(0, this.attackBuffTimer - dt)
    this.attackDebuffTimer = Math.max(0, this.attackDebuffTimer - dt)
    this.critTimer = Math.max(0, this.critTimer - dt)
    this.synergies.overload = synergyActive(levels, 'overload')
    this.synergies.cryo = synergyActive(levels, 'cryo')
    this.synergies.superconduct = synergyActive(levels, 'superconduct')
    this.synergies.focus = synergyActive(levels, 'focus')
    for (const bolt of this.bolts) {
      if (!bolt.active) continue
      bolt.life -= dt
      if (bolt.life <= 0) bolt.active = false
    }

    const led = levels.led_matrix ?? 0
    const speedFactor = (1 + led * CONFIG.upgrades.ledAttackSpeedPerLevel) *
      (this.attackBuffTimer > 0 ? 2 : 1) /
      (this.attackDebuffTimer > 0 ? 1.6 : 1)
    const interval = CONFIG.weapon.interval / speedFactor

    this.fireTimer -= dt
    if (this.fireTimer <= 0) {
      const fired = this.fire(player, levels, playerLevel, enemies)
      this.fireTimer = fired ? interval : 0.14
    }

    this.updateSmartStrip(dt, player, levels, enemies)
    this.updateEcoWash(dt, player, levels, enemies)
    this.updateCapacitors(dt, player, levels, enemies)
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    for (const bolt of this.bolts) {
      if (!bolt.active) continue
      for (let i = 0; i < bolt.count - 1; i += 1) {
        this.drawSegment(ctx, bolt.points[i], bolt.points[i + 1])
      }
    }

    const levels = this.capacitorLevels
    if (levels > 0) {
      for (let i = 0; i < levels; i += 1) {
        const angle = this.capacitorAngle + (i / levels) * Math.PI * 2
        const x = this.capacitorX + Math.cos(angle) * CONFIG.weapon.capacitorRadius
        const y = this.capacitorY + Math.sin(angle) * CONFIG.weapon.capacitorRadius
        ctx.globalAlpha = 0.9
        drawSprite(ctx, 'capacitor', x, y, 13 + Math.sin(time * 6 + i) * 1.5)
      }
    }

    ctx.restore()
  }

  private capacitorLevels = 0
  private capacitorX = 0
  private capacitorY = 0

  private fire(
    player: Player,
    levels: UpgradeLevels,
    playerLevel: number,
    enemies: EnemyManager,
  ): boolean {
    const first = this.findNearest(enemies, player.x, player.y, CONFIG.weapon.range)
    if (!first) return false

    const chainLevel = (levels.chain_lightning ?? 0) + (this.synergies.overload ? 1 : 0)
    const sensorLevel = levels.motion_sensor ?? 0
    const hit: Enemy[] = [first]
    let last = first
    for (let i = 0; i < chainLevel; i += 1) {
      const next = this.findNearest(
        enemies,
        last.x,
        last.y,
        CONFIG.weapon.chainRange,
        hit,
      )
      if (!next) break
      hit.push(next)
      last = next
    }

    const distanceToFirst = Math.hypot(first.x - player.x, first.y - player.y)
    const critRange = 74 + (this.synergies.focus ? 60 : 0)
    const crit = sensorLevel > 0 &&
      distanceToFirst < critRange &&
      this.critTimer <= 0
    if (crit) {
      const cooldown = CONFIG.weapon.critCooldown * (this.synergies.focus ? 0.65 : 1)
      this.critTimer = Math.max(0.8, cooldown - sensorLevel * 0.18)
    }

    const base = (CONFIG.weapon.baseDamage + playerLevel * CONFIG.weapon.damagePerLevel) *
      (this.synergies.overload ? 1.25 : 1)
    const bolt = this.bolts.find((item) => !item.active) ?? this.bolts[0]
    bolt.active = true
    bolt.life = CONFIG.weapon.boltLife
    bolt.count = 1
    bolt.points[0].x = player.x
    bolt.points[0].y = player.y

    hit.forEach((enemy, index) => {
      const falloff = Math.pow(CONFIG.weapon.chainFalloff, index)
      let damage = base * falloff
      let isCrit = false
      if (index === 0 && crit) {
        damage *= CONFIG.weapon.critMultiplier
        isCrit = true
      }
      const dealt = enemies.damage(enemy, damage)
      if (dealt > 0) {
        this.effects.emitNumber(
          enemy.x,
          enemy.y - enemy.radius - 6,
          dealt,
          isCrit ? CONFIG.colors.gold : '#e2e8f0',
          isCrit,
        )
      }
      bolt.points[bolt.count].x = enemy.x
      bolt.points[bolt.count].y = enemy.y
      bolt.count += 1
    })

    sound.zap()
    return true
  }

  private findNearest(
    enemies: EnemyManager,
    x: number,
    y: number,
    range: number,
    exclude?: Enemy[],
  ): Enemy | null {
    let best: Enemy | null = null
    let bestDist = range
    const consider = (enemy: Enemy): void => {
      if (!enemy.active) return
      if (exclude?.includes(enemy)) return
      const dist = Math.hypot(enemy.x - x, enemy.y - y)
      if (dist < bestDist) {
        bestDist = dist
        best = enemy
      }
    }
    for (const enemy of enemies.list) consider(enemy)
    return best
  }

  private updateSmartStrip(
    dt: number,
    player: Player,
    levels: UpgradeLevels,
    enemies: EnemyManager,
  ): void {
    const level = levels.smart_strip ?? 0
    if (level <= 0) return
    this.stripTimer -= dt
    if (this.stripTimer > 0) return
    this.stripTimer = Math.max(2.5, CONFIG.weapon.smartStripInterval - level * 0.5)
    const radius = (CONFIG.weapon.smartStripRadius + level * CONFIG.weapon.smartStripRadiusPerLevel) *
      (this.synergies.cryo ? 1.25 : 1)
    const hp = (CONFIG.weapon.smartStripHp + level * CONFIG.weapon.smartStripHpPerLevel) *
      (this.synergies.cryo ? 1.2 : 1)
    if (enemies.purgeWeak(player.x, player.y, radius, hp) > 0) {
      this.effects.emitRing(player.x, player.y, radius, '#f2b84b', 0.45, 3)
      sound.zap()
    }
  }

  private updateEcoWash(
    dt: number,
    player: Player,
    levels: UpgradeLevels,
    enemies: EnemyManager,
  ): void {
    const level = levels.eco_wash ?? 0
    if (level <= 0) return
    this.ecoTimer -= dt
    if (this.ecoTimer > 0) return
    this.ecoTimer = CONFIG.weapon.ecoInterval
    const radius = (CONFIG.weapon.ecoRadius + (level - 1) * CONFIG.weapon.ecoRadiusPerLevel) *
      (this.synergies.cryo ? 1.25 : 1)
    enemies.slowAndPush(
      player.x,
      player.y,
      radius,
      this.synergies.cryo ? 0.35 : CONFIG.weapon.ecoSlowFactor,
      this.synergies.cryo ? 3.6 : CONFIG.weapon.ecoSlowSec,
      (CONFIG.weapon.ecoDamage + level * 2) * (this.synergies.cryo ? 1.5 : 1),
    )
    this.effects.emitRing(player.x, player.y, radius, '#5eead4', 0.7, 4)
  }

  private updateCapacitors(
    dt: number,
    player: Player,
    levels: UpgradeLevels,
    enemies: EnemyManager,
  ): void {
    const level = levels.capacitors ?? 0
    this.capacitorLevels = level
    this.capacitorX = player.x
    this.capacitorY = player.y
    if (level <= 0) return

    this.capacitorAngle += dt * CONFIG.weapon.capacitorSpeed *
      (this.synergies.superconduct ? 1.8 : 1)
    this.capacitorTick -= dt
    if (this.capacitorTick > 0) return
    this.capacitorTick = CONFIG.weapon.capacitorTick

    const damage = (CONFIG.weapon.capacitorDamage + level * 2) *
      (this.synergies.focus ? 1.5 : 1)
    for (let i = 0; i < level; i += 1) {
      const angle = this.capacitorAngle + (i / level) * Math.PI * 2
      const x = player.x + Math.cos(angle) * CONFIG.weapon.capacitorRadius
      const y = player.y + Math.sin(angle) * CONFIG.weapon.capacitorRadius
      const hit: Enemy[] = []
      for (const enemy of enemies.list) {
        if (!enemy.active) continue
        if (Math.hypot(enemy.x - x, enemy.y - y) <= enemy.radius + CONFIG.weapon.capacitorHitRadius) {
          hit.push(enemy)
        }
      }
      for (const enemy of hit) {
        const dealt = enemies.damage(enemy, damage)
        if (dealt > 0) {
          this.effects.emitNumber(enemy.x, enemy.y - enemy.radius - 4, dealt, '#f2b84b')
        }
      }
    }
  }

  private drawSegment(ctx: CanvasRenderingContext2D, a: BoltPoint, b: BoltPoint): void {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy) || 1
    const nx = -dy / length
    const ny = dx / length

    ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)'
    ctx.lineWidth = 5
    ctx.beginPath()
    this.traceBolt(ctx, a, dx, dy, nx, ny)
    ctx.stroke()

    ctx.strokeStyle = '#e0feff'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    this.traceBolt(ctx, a, dx, dy, nx, ny)
    ctx.stroke()
  }

  private traceBolt(
    ctx: CanvasRenderingContext2D,
    a: BoltPoint,
    dx: number,
    dy: number,
    nx: number,
    ny: number,
  ): void {
    const steps = 4
    ctx.moveTo(a.x, a.y)
    for (let step = 1; step <= steps; step += 1) {
      const t = step / steps
      const jitter = step === steps ? 0 : (Math.random() - 0.5) * 18
      ctx.lineTo(a.x + dx * t + nx * jitter, a.y + dy * t + ny * jitter)
    }
  }
}
