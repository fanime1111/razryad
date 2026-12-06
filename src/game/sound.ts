// Синтезированные звуки на Web Audio: без mp3 и внешних файлов.

type OscType = OscillatorType

class SoundEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private muted = false

  /** Вызывать из пользовательского жеста: браузер требует разблокировки звука. */
  unlock(): void {
    this.ensureContext()
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.35, this.ctx.currentTime, 0.02)
    }
  }

  isMuted(): boolean {
    return this.muted
  }

  zap(): void {
    this.tone(720, 0.08, 'sawtooth', 0.18, 220)
    this.tone(1280, 0.05, 'square', 0.08, 640)
  }

  pickup(): void {
    this.tone(880, 0.07, 'sine', 0.12, 1320)
  }

  hit(): void {
    this.tone(140, 0.16, 'triangle', 0.22, 70)
    this.noise(0.12, 0.12, 900)
  }

  levelUp(): void {
    this.sequence([523, 659, 784, 1047], 0.08, 'triangle', 0.12)
  }

  chest(): void {
    this.sequence([660, 880, 1100, 1320], 0.07, 'sine', 0.1)
  }

  correct(): void {
    this.sequence([588, 784, 988], 0.1, 'sine', 0.14)
  }

  wrong(): void {
    this.sequence([320, 240, 170], 0.12, 'sawtooth', 0.1)
  }

  bossSpawn(): void {
    this.tone(70, 0.7, 'sawtooth', 0.22, 40)
    this.tone(120, 0.5, 'triangle', 0.12, 60)
    this.noise(0.5, 0.1, 300)
  }

  gameOver(): void {
    this.sequence([392, 330, 262, 196], 0.16, 'triangle', 0.14)
  }

  victory(): void {
    this.sequence([523, 659, 784, 1047, 1319], 0.13, 'triangle', 0.15)
  }

  dash(): void {
    this.noise(0.14, 0.1, 1800)
    this.tone(300, 0.12, 'sine', 0.08, 900)
  }

  click(): void {
    this.tone(520, 0.04, 'sine', 0.06, 640)
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null

    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      this.ctx = new Ctor()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.35
      this.master.connect(this.ctx.destination)
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private tone(
    frequency: number,
    duration: number,
    type: OscType,
    volume: number,
    slideTo?: number,
  ): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.master || this.muted) return

    const now = ctx.currentTime
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, now)
    if (slideTo !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    oscillator.connect(gain)
    gain.connect(this.master)
    oscillator.start(now)
    oscillator.stop(now + duration + 0.03)
  }

  private sequence(
    frequencies: number[],
    step: number,
    type: OscType,
    volume: number,
  ): void {
    frequencies.forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, step * 1.4, type, volume), index * step * 1000)
    })
  }

  private noise(duration: number, volume: number, filterFrequency: number): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.master || this.muted) return

    const now = ctx.currentTime
    const frames = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < frames; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames)
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = filterFrequency
    const gain = ctx.createGain()
    gain.gain.value = volume
    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    source.start(now)
  }
}

export const sound = new SoundEngine()
