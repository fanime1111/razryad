// Клавиатура + виртуальный джойстик. Ввод отдаёт только оси и запрос рывка.

const PREVENT_DEFAULT = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
])

export class InputController {
  private readonly keys = new Set<string>()
  private virtualX = 0
  private virtualY = 0
  private dashQueued = false

  constructor() {
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
  }

  get axisX(): number {
    if (Math.abs(this.virtualX) > 0.05) return this.virtualX
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight')
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft')
    return (right ? 1 : 0) - (left ? 1 : 0)
  }

  get axisY(): number {
    if (Math.abs(this.virtualY) > 0.05) return this.virtualY
    const down = this.keys.has('KeyS') || this.keys.has('ArrowDown')
    const up = this.keys.has('KeyW') || this.keys.has('ArrowUp')
    return (down ? 1 : 0) - (up ? 1 : 0)
  }

  setVirtualAxis(x: number, y: number): void {
    this.virtualX = Math.max(-1, Math.min(1, x))
    this.virtualY = Math.max(-1, Math.min(1, y))
  }

  requestDash(): void {
    this.dashQueued = true
  }

  consumeDash(): boolean {
    if (!this.dashQueued) return false
    this.dashQueued = false
    return true
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
    this.keys.clear()
    this.virtualX = 0
    this.virtualY = 0
    this.dashQueued = false
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.code === 'Space' && !event.repeat) this.dashQueued = true
    this.keys.add(event.code)
    if (PREVENT_DEFAULT.has(event.code)) event.preventDefault()
  }

  private onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code)
  }

  private onBlur = (): void => {
    this.keys.clear()
    this.virtualX = 0
    this.virtualY = 0
  }
}
