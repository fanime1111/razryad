import { CONFIG } from './config'
import type { Effects } from './effects'
import type { InputController } from './input'
import type { SkinDef } from '../data/skins'
import { SKIN_BY_ID } from '../data/skins'
import { drawShadow, drawSprite } from './sprites'

export class Player {
  x = 0
  y = 0
  vx = 0
  vy = 0
  hp: number = CONFIG.player.maxHp
  readonly maxHp: number = CONFIG.player.maxHp
  readonly radius = CONFIG.player.radius
  skin: SkinDef = SKIN_BY_ID.classic

  dashTimer = 0
  dashCooldown = 0
  dashId = 0
  invulnerable = 0
  slowTimer = 0
  slowFactor = 1
  shieldActive = false

  private dashDirX = 1
  private dashDirY = 0
  private lastDirX = 1
  private lastDirY = 0
  private trailClock = 0

  get speed(): number {
    return Math.hypot(this.vx, this.vy)
  }

  get dashing(): boolean {
    return this.dashTimer > 0
  }

  reset(): void {
    this.x = 0
    this.y = 0
    this.vx = 0
    this.vy = 0
    this.hp = this.maxHp
    this.dashTimer = 0
    this.dashCooldown = 0
    this.dashId = 0
    this.invulnerable = 0
    this.slowTimer = 0
    this.slowFactor = 1
    this.shieldActive = false
    this.trailClock = 0
    this.lastDirX = 1
    this.lastDirY = 0
  }

  update(dt: number, input: InputController, effects: Effects): void {
    this.dashCooldown = Math.max(0, this.dashCooldown - dt)
    this.invulnerable = Math.max(0, this.invulnerable - dt)
    if (this.slowTimer > 0) {
      this.slowTimer -= dt
      if (this.slowTimer <= 0) this.slowFactor = 1
    }

    if (this.dashing) {
      this.dashTimer -= dt
      this.x += this.dashDirX * CONFIG.player.dashSpeed * dt
      this.y += this.dashDirY * CONFIG.player.dashSpeed * dt
      this.vx = this.dashDirX * CONFIG.player.dashSpeed
      this.vy = this.dashDirY * CONFIG.player.dashSpeed
      this.emitTrail(dt, effects, 0.007)
      return
    }

    const axisX = input.axisX
    const axisY = input.axisY
    const moving = axisX !== 0 || axisY !== 0
    const speedMul = this.slowTimer > 0 ? this.slowFactor : 1

    let targetVx = 0
    let targetVy = 0
    if (moving) {
      const length = Math.hypot(axisX, axisY)
      targetVx = (axisX / length) * CONFIG.player.maxSpeed * speedMul
      targetVy = (axisY / length) * CONFIG.player.maxSpeed * speedMul
      this.lastDirX = axisX / length
      this.lastDirY = axisY / length
    }

    const response = moving ? CONFIG.player.accelResponse : CONFIG.player.decelResponse
    const blend = 1 - Math.exp(-response * dt)
    this.vx += (targetVx - this.vx) * blend
    this.vy += (targetVy - this.vy) * blend

    if (!moving && this.speed < 1) {
      this.vx = 0
      this.vy = 0
    }

    this.x += this.vx * dt
    this.y += this.vy * dt
    this.emitTrail(dt, effects, CONFIG.player.trailInterval)
  }

  beginDash(input: InputController): boolean {
    if (this.dashTimer > 0 || this.dashCooldown > 0) return false

    let dirX = input.axisX
    let dirY = input.axisY
    if (Math.hypot(dirX, dirY) < 0.1) {
      if (this.speed > 20) {
        dirX = this.vx / this.speed
        dirY = this.vy / this.speed
      } else {
        dirX = this.lastDirX
        dirY = this.lastDirY
      }
    }
    const length = Math.hypot(dirX, dirY) || 1
    this.dashDirX = dirX / length
    this.dashDirY = dirY / length
    this.dashTimer = CONFIG.player.dashDuration
    this.dashCooldown = CONFIG.player.dashCooldown
    this.invulnerable = Math.max(this.invulnerable, CONFIG.player.dashDuration + 0.08)
    this.dashId += 1
    return true
  }

  heal(amount: number): number {
    const before = this.hp
    this.hp = Math.min(this.maxHp, this.hp + amount)
    return this.hp - before
  }

  applySlow(duration: number, factor: number): void {
    this.slowTimer = Math.max(this.slowTimer, duration)
    this.slowFactor = Math.min(this.slowTimer > 0 ? this.slowFactor : 1, factor)
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    const speedRatio = Math.min(1, this.speed / CONFIG.player.maxSpeed)
    const pulse = 1 + Math.sin(time * 3.2) * 0.035 + speedRatio * 0.05
    const radius = this.radius * pulse
    const blinking = this.invulnerable > 0 && !this.dashing && Math.sin(time * 28) < -0.2

    drawShadow(ctx, this.x, this.y + this.radius * 0.85, this.radius * 1.9)

    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.globalAlpha = blinking ? 0.35 : 1
    ctx.globalCompositeOperation = 'lighter'

    const aura = [
      { scale: 3.4, color: this.skin.aura[0] },
      { scale: 2.4, color: this.skin.aura[1] },
      { scale: 1.7, color: this.skin.aura[2] },
    ]
    for (const layer of aura) {
      ctx.beginPath()
      ctx.fillStyle = layer.color
      ctx.arc(0, 0, radius * layer.scale, 0, Math.PI * 2)
      ctx.fill()
    }

    if (this.shieldActive) {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.7)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(0, 0, radius + 9 + Math.sin(time * 4) * 1.5, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = blinking ? 0.35 : 1
    ctx.shadowColor = this.slowTimer > 0
      ? 'rgba(251, 113, 133, 0.7)'
      : this.skin.glow
    ctx.shadowBlur = 22
    if (this.skin.filter !== 'none') ctx.filter = this.skin.filter
    drawSprite(ctx, 'player', 0, 0, this.radius * 2.5, {
      flip: this.vx < -1,
    })
    if (this.skin.filter !== 'none') ctx.filter = 'none'
    ctx.shadowBlur = 0

    ctx.restore()
  }

  private emitTrail(dt: number, effects: Effects, interval: number): void {
    if (this.speed <= CONFIG.player.trailMinSpeed) {
      this.trailClock = 0
      return
    }
    this.trailClock -= dt
    if (this.trailClock > 0) return
    effects.emitTrail(this.x - this.vx * 0.02, this.y - this.vy * 0.02, this.vx, this.vy)
    this.trailClock = interval
  }
}
