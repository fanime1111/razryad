import { useRef, useState } from 'react'
import { Move, Zap } from 'lucide-react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { useI18n } from '../i18n'

interface TouchJoystickProps {
  dashCooldown: number
  onAxis: (x: number, y: number) => void
  onDash: () => void
}

const BASE_SIZE = 116
const KNOB_SIZE = 48
const RADIUS = (BASE_SIZE - KNOB_SIZE) / 2

export function TouchJoystick({ dashCooldown, onAxis, onDash }: TouchJoystickProps) {
  const { t } = useI18n()
  const baseRef = useRef<HTMLDivElement>(null)
  const pointerId = useRef<number | null>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  const update = (clientX: number, clientY: number) => {
    const base = baseRef.current
    if (!base) return
    const rect = base.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    let dx = clientX - centerX
    let dy = clientY - centerY
    const distance = Math.hypot(dx, dy)
    if (distance > RADIUS) {
      dx = (dx / distance) * RADIUS
      dy = (dy / distance) * RADIUS
    }
    setKnob({ x: dx, y: dy })
    onAxis(dx / RADIUS, dy / RADIUS)
  }

  const release = () => {
    pointerId.current = null
    setKnob({ x: 0, y: 0 })
    onAxis(0, 0)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    pointerId.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    update(event.clientX, event.clientY)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return
    event.preventDefault()
    update(event.clientX, event.clientY)
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return
    release()
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-5 pb-24 md:hidden">
      <div className="flex flex-col items-center gap-1.5">
        <div
          ref={baseRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="pointer-events-auto relative touch-none rounded-full border border-white/15 bg-[#0b1119]/55 backdrop-blur-md"
          style={{ width: BASE_SIZE, height: BASE_SIZE }}
        >
          <div className="absolute inset-0 flex items-center justify-center text-slate-600">
            <Move className="h-7 w-7 opacity-30" aria-hidden />
          </div>
          <div
            className="pointer-events-none absolute rounded-full border border-white/25 bg-gradient-to-br from-white/35 to-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur"
            style={{
              width: KNOB_SIZE,
              height: KNOB_SIZE,
              left: (BASE_SIZE - KNOB_SIZE) / 2 + knob.x,
              top: (BASE_SIZE - KNOB_SIZE) / 2 + knob.y,
            }}
          />
        </div>
        <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
          {t('joyMove')}
        </span>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault()
            onDash()
          }}
          disabled={dashCooldown > 0}
          aria-label={t('joyDash')}
          className={`pointer-events-auto relative flex h-16 w-16 items-center justify-center rounded-full border text-ember backdrop-blur-md transition-colors ${
            dashCooldown > 0
              ? 'border-white/10 bg-[#0b1119]/45 text-slate-600'
              : 'border-ember/40 bg-ember/15 shadow-[0_0_28px_-6px_rgba(242,184,75,0.6)]'
          }`}
        >
          <Zap className="h-6 w-6 fill-current" aria-hidden />
          {dashCooldown > 0 && (
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/35 text-sm font-bold tabular-nums text-slate-300">
              {Math.ceil(dashCooldown)}
            </span>
          )}
        </button>
        <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
          {t('joyDash')}
        </span>
      </div>
    </div>
  )
}
