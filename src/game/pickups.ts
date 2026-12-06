import { synergyActive } from '../data/synergies'
import { CONFIG } from './config'
import type { Effects } from './effects'
import type { Player } from './player'
import { drawShadow, drawSprite } from './sprites'
import type { UpgradeLevels } from './weapons'

interface Spark {
  active: boolean
  x: number
  y: number
  vx: number
  vy: number
  value: number
  life: number
  phase: number
  pulled: boolean
}

interface Chest {
  active: boolean
  x: number
  y: number
  life: number
  phase: number
}

interface Sunbeam {
  active: boolean
  x: number
  y: number
  radius: number
  life: number
  maxLife: number
  tick: number
}

export interface PickupCallbacks {
  onSpark: (value: number) => void
  onChest: () => void
  onHeal: (amount: number) => void
}

export class PickupManager {
  private readonly sparks: Spark[]
  private readonly chests: Chest[]
  private readonly sunbeams: Sunbeam[]
  private readonly effects: Effects
  private readonly callbacks: PickupCallbacks
  private sparkCursor = 0
  private chestTimer = CONFIG.game.chestIntervalSec
  private solarTimer = 2

  constructor(effects: Effects, callbacks: PickupCallbacks) {
    this.effects = effects
    this.callbacks = callbacks
    this.sparks = Array.from({ length: CONFIG.pickups.sparkPool }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, value: 1, life: 0, phase: 0, pulled: false,
    }))
    this.chests = Array.from({ length: CONFIG.pickups.chestPool }, () => ({
      active: false, x: 0, y: 0, life: 0, phase: 0,
    }))
    this.sunbeams = Array.from({ length: CONFIG.pickups.sunbeamPool }, () => ({
      active: false, x: 0, y: 0, radius: CONFIG.pickups.sunbeamRadius, life: 0, maxLife: 1, tick: 0,
    }))
  }

  reset(): void {
    for (const spark of this.sparks) spark.active = false
    for (const chest of this.chests) chest.active = false
    for (const beam of this.sunbeams) beam.active = false
    this.sparkCursor = 0
    this.chestTimer = CONFIG.game.chestIntervalSec
    this.solarTimer = 2
  }

  spawnSpark(x: number, y: number, value: number): void {
    const spark = this.sparks[this.sparkCursor % this.sparks.length]
    this.sparkCursor += 1
    const angle = Math.random() * Math.PI * 2
    const speed = 30 + Math.random() * 110
    spark.active = true
    spark.x = x
    spark.y = y
    spark.vx = Math.cos(angle) * speed
    spark.vy = Math.sin(angle) * speed
    spark.value = value
    spark.life = CONFIG.pickups.sparkLifeSec
    spark.phase = Math.random() * Math.PI * 2
    spark.pulled = false
  }

  spawnChest(x: number, y: number): void {
    const chest = this.chests.find((item) => !item.active) ?? this.chests[0]
    chest.active = true
    chest.x = x
    chest.y = y
    chest.life = CONFIG.pickups.chestLifeSec
    chest.phase = Math.random() * Math.PI * 2
  }

  update(
    dt: number,
    player: Player,
    levels: UpgradeLevels,
    playerLevel: number,
  ): void {
    const drag = Math.max(0, 1 - dt * 3.2)
    const magnetLevel = levels.magnet ?? 0
    const magnetRadius = CONFIG.xp.magnetBase * (
      1 +
      magnetLevel * CONFIG.upgrades.magnetPerLevel +
      Math.max(0, playerLevel - 1) * CONFIG.xp.magnetPerLevel
    ) * (synergyActive(levels, 'superconduct') ? 1.4 : 1)
    const collectRadius = player.radius + 9

    for (const spark of this.sparks) {
      if (!spark.active) continue
      spark.life -= dt
      if (spark.life <= 0) {
        spark.active = false
        continue
      }

      const dx = player.x - spark.x
      const dy = player.y - spark.y
      const dist = Math.hypot(dx, dy) || 1

      if (spark.pulled || dist < magnetRadius) {
        spark.pulled = true
        const pull = CONFIG.pickups.sparkAttractSpeed * (1 + Math.max(0, 1 - dist / magnetRadius) * 2.2)
        spark.vx = (dx / dist) * pull
        spark.vy = (dy / dist) * pull
      } else {
        spark.vx *= drag
        spark.vy *= drag
      }

      spark.x += spark.vx * dt
      spark.y += spark.vy * dt

      if (dist < collectRadius) {
        spark.active = false
        this.callbacks.onSpark(spark.value)
        this.effects.emitBurst(spark.x, spark.y, CONFIG.colors.trail, 3)
      }
    }

    this.chestTimer -= dt
    if (this.chestTimer <= 0) {
      this.chestTimer = CONFIG.game.chestIntervalSec
      const angle = Math.random() * Math.PI * 2
      const distance = 150 + Math.random() * 150
      this.spawnChest(
        player.x + Math.cos(angle) * distance,
        player.y + Math.sin(angle) * distance,
      )
      this.effects.emitRing(player.x, player.y, distance + 40, 'rgba(242,184,75,0.35)', 1.4, 1.5, distance)
    }

    for (const chest of this.chests) {
      if (!chest.active) continue
      chest.life -= dt
      chest.phase += dt
      if (chest.life <= 0) {
        chest.active = false
        continue
      }
      const dist = Math.hypot(chest.x - player.x, chest.y - player.y)
      if (dist < CONFIG.pickups.chestRadius + player.radius) {
        chest.active = false
        this.callbacks.onChest()
      }
    }

    this.updateSunbeams(dt, player, levels)
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    for (const beam of this.sunbeams) {
      if (!beam.active) continue
      const ratio = beam.life / beam.maxLife
      const alpha = Math.min(1, ratio * 1.6) * (0.55 + Math.sin(time * 4 + beam.x * 0.01) * 0.08)
      const gradient = ctx.createRadialGradient(beam.x, beam.y, 4, beam.x, beam.y, beam.radius)
      gradient.addColorStop(0, `rgba(255, 245, 190, ${alpha * 0.55})`)
      gradient.addColorStop(0.55, `rgba(242, 184, 75, ${alpha * 0.2})`)
      gradient.addColorStop(1, 'rgba(242, 184, 75, 0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(beam.x, beam.y, beam.radius, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = `rgba(255, 235, 160, ${alpha * 0.65})`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(beam.x, beam.y, beam.radius * (0.72 + Math.sin(time * 3 + beam.x) * 0.05), 0, Math.PI * 2)
      ctx.stroke()
    }

    for (const chest of this.chests) {
      if (!chest.active) continue
      const pulse = 1 + Math.sin(chest.phase * 5) * 0.06
      const remaining = Math.min(1, chest.life / 6)
      const size = CONFIG.pickups.chestRadius * 2 * pulse
      ctx.save()
      ctx.globalAlpha = Math.max(0.25, remaining)
      drawShadow(ctx, chest.x, chest.y + size * 0.42, size * 0.85)
      ctx.shadowColor = 'rgba(242, 184, 75, 0.9)'
      ctx.shadowBlur = 22
      drawSprite(ctx, 'chest', chest.x, chest.y, size)
      ctx.restore()
    }

    for (const spark of this.sparks) {
      if (!spark.active) continue
      const flicker = 0.75 + Math.sin(time * 9 + spark.phase) * 0.25
      const radius = CONFIG.pickups.sparkRadius * flicker
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.18 * flicker
      ctx.fillStyle = CONFIG.colors.trail
      ctx.beginPath()
      ctx.arc(spark.x, spark.y, radius * 3.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      ctx.save()
      ctx.globalAlpha = Math.max(0.35, Math.min(1, spark.life / 2))
      drawSprite(ctx, 'spark', spark.x, spark.y, radius * 2.6)
      ctx.restore()
    }
  }

  private updateSunbeams(dt: number, player: Player, levels: UpgradeLevels): void {
    const solarLevel = levels.solar_panel ?? 0
    if (solarLevel > 0) {
      this.solarTimer -= dt
      if (this.solarTimer <= 0) {
        this.solarTimer = Math.max(
          5,
          CONFIG.upgrades.solarInterval + solarLevel * CONFIG.upgrades.solarIntervalPerLevel,
        )
        this.spawnSunbeam(player)
      }
    } else {
      this.solarTimer = 1.5
    }

    for (const beam of this.sunbeams) {
      if (!beam.active) continue
      beam.life -= dt
      if (beam.life <= 0) {
        beam.active = false
        continue
      }
      const dist = Math.hypot(beam.x - player.x, beam.y - player.y)
      if (dist > beam.radius + player.radius) continue
      beam.tick -= dt
      if (beam.tick <= 0) {
        beam.tick = CONFIG.pickups.sunbeamHealTickSec
        this.callbacks.onHeal(CONFIG.pickups.sunbeamHealPerSec * CONFIG.pickups.sunbeamHealTickSec)
      }
    }
  }

  private spawnSunbeam(player: Player): void {
    const beam = this.sunbeams.find((item) => !item.active) ?? this.sunbeams[0]
    const angle = Math.random() * Math.PI * 2
    const distance = CONFIG.pickups.sunbeamSpawnMin +
      Math.random() * (CONFIG.pickups.sunbeamSpawnMax - CONFIG.pickups.sunbeamSpawnMin)
    beam.active = true
    beam.x = player.x + Math.cos(angle) * distance
    beam.y = player.y + Math.sin(angle) * distance
    beam.radius = CONFIG.pickups.sunbeamRadius
    beam.life = CONFIG.pickups.sunbeamLifeSec
    beam.maxLife = CONFIG.pickups.sunbeamLifeSec
    beam.tick = 0
  }
}
