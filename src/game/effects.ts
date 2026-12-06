import { CONFIG } from './config'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  active: boolean
}

interface Ring {
  x: number
  y: number
  startRadius: number
  endRadius: number
  life: number
  maxLife: number
  color: string
  width: number
  active: boolean
}

interface FloatText {
  x: number
  y: number
  text: string
  life: number
  maxLife: number
  color: string
  crit: boolean
  active: boolean
}

const FONT_NORMAL = '700 12px "Inter", "Segoe UI", system-ui, sans-serif'
const FONT_CRIT = '800 15px "Inter", "Segoe UI", system-ui, sans-serif'

/** Пул частиц, волн и чисел: объекты создаются один раз. */
export class Effects {
  private readonly trail: Particle[]
  private readonly bursts: Particle[]
  private readonly rings: Ring[]
  private readonly numbers: FloatText[]
  private cursor = 0

  constructor() {
    const makeParticle = (): Particle => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: CONFIG.colors.trail,
      active: false,
    })
    this.trail = Array.from({ length: CONFIG.effects.trailPool }, makeParticle)
    this.bursts = Array.from({ length: CONFIG.effects.burstPool }, makeParticle)
    this.rings = Array.from({ length: CONFIG.effects.ringPool }, () => ({
      x: 0,
      y: 0,
      startRadius: 0,
      endRadius: 0,
      life: 0,
      maxLife: 1,
      color: '#ffffff',
      width: 2,
      active: false,
    }))
    this.numbers = Array.from({ length: CONFIG.effects.numberPool }, () => ({
      x: 0,
      y: 0,
      text: '',
      life: 0,
      maxLife: 1,
      color: '#ffffff',
      crit: false,
      active: false,
    }))
  }

  emitTrail(x: number, y: number, vx: number, vy: number): void {
    const particle = this.trail[this.cursor % this.trail.length]
    this.cursor += 1
    const spread = CONFIG.effects.trailSpread
    const life =
      CONFIG.effects.trailLifeMin +
      Math.random() * (CONFIG.effects.trailLifeMax - CONFIG.effects.trailLifeMin)

    particle.x = x
    particle.y = y
    particle.vx = -vx * 0.08 + (Math.random() - 0.5) * spread
    particle.vy = -vy * 0.08 + (Math.random() - 0.5) * spread
    particle.life = life
    particle.maxLife = life
    particle.size =
      CONFIG.effects.trailSizeMin +
      Math.random() * (CONFIG.effects.trailSizeMax - CONFIG.effects.trailSizeMin)
    particle.color = CONFIG.colors.trail
    particle.active = true
  }

  emitBurst(x: number, y: number, color: string, count = 8): void {
    for (let i = 0; i < count; i += 1) {
      const particle = this.bursts[(this.cursor + i) % this.bursts.length]
      const angle = Math.random() * Math.PI * 2
      const speed = 40 + Math.random() * 140
      const life = 0.25 + Math.random() * 0.4
      particle.x = x
      particle.y = y
      particle.vx = Math.cos(angle) * speed
      particle.vy = Math.sin(angle) * speed
      particle.life = life
      particle.maxLife = life
      particle.size = 1.5 + Math.random() * 2.5
      particle.color = color
      particle.active = true
    }
    this.cursor += count
  }

  emitRing(
    x: number,
    y: number,
    endRadius: number,
    color: string,
    duration = 0.45,
    width = 3,
    startRadius = 8,
  ): void {
    const ring = this.rings.find((item) => !item.active) ?? this.rings[0]
    ring.x = x
    ring.y = y
    ring.startRadius = startRadius
    ring.endRadius = endRadius
    ring.life = duration
    ring.maxLife = duration
    ring.color = color
    ring.width = width
    ring.active = true
  }

  emitNumber(x: number, y: number, value: number, color: string, crit = false): void {
    const number = this.numbers.find((item) => !item.active) ?? this.numbers[0]
    number.x = x + (Math.random() - 0.5) * 10
    number.y = y
    number.text = `${Math.round(value)}`
    number.life = CONFIG.effects.numberLife
    number.maxLife = CONFIG.effects.numberLife
    number.color = color
    number.crit = crit
    number.active = true
  }

  update(dt: number): void {
    const drag = Math.max(0, 1 - dt * 4)
    for (const particle of this.trail) {
      if (!particle.active) continue
      particle.life -= dt
      if (particle.life <= 0) {
        particle.active = false
        continue
      }
      particle.x += particle.vx * dt
      particle.y += particle.vy * dt
      particle.vx *= drag
      particle.vy *= drag
    }

    for (const particle of this.bursts) {
      if (!particle.active) continue
      particle.life -= dt
      if (particle.life <= 0) {
        particle.active = false
        continue
      }
      particle.x += particle.vx * dt
      particle.y += particle.vy * dt
      particle.vx *= drag
      particle.vy *= drag
    }

    for (const ring of this.rings) {
      if (!ring.active) continue
      ring.life -= dt
      if (ring.life <= 0) ring.active = false
    }

    for (const number of this.numbers) {
      if (!number.active) continue
      number.life -= dt
      number.y -= dt * 34
      if (number.life <= 0) number.active = false
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    this.drawParticles(ctx, this.trail, 0.45)
    this.drawParticles(ctx, this.bursts, 0.9)

    for (const ring of this.rings) {
      if (!ring.active) continue
      const ratio = ring.life / ring.maxLife
      const radius = ring.endRadius - (ring.endRadius - ring.startRadius) * ratio
      ctx.globalAlpha = ratio * 0.75
      ctx.strokeStyle = ring.color
      ctx.lineWidth = ring.width * ratio
      ctx.beginPath()
      ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.restore()

    ctx.save()
    for (const number of this.numbers) {
      if (!number.active) continue
      const ratio = number.life / number.maxLife
      ctx.globalAlpha = Math.min(1, ratio * 1.5)
      ctx.fillStyle = number.color
      ctx.font = number.crit ? FONT_CRIT : FONT_NORMAL
      ctx.textAlign = 'center'
      ctx.fillText(number.text, number.x, number.y)
    }
    ctx.restore()
  }

  clear(): void {
    for (const particle of this.trail) particle.active = false
    for (const particle of this.bursts) particle.active = false
    for (const ring of this.rings) ring.active = false
    for (const number of this.numbers) number.active = false
    this.cursor = 0
  }

  private drawParticles(
    ctx: CanvasRenderingContext2D,
    particles: Particle[],
    alpha: number,
  ): void {
    for (const particle of particles) {
      if (!particle.active) continue
      const ratio = particle.life / particle.maxLife
      ctx.globalAlpha = ratio * alpha
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * (0.35 + ratio * 0.65), 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
