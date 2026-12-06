import { useEffect, useRef } from 'react'
import type { DifficultyId } from '../game/difficulty'
import { Game } from '../game/engine'
import type { LocationId } from '../game/locations'
import type { GameMode } from '../game/types'
import type { Lang } from '../i18n/ui'

interface GameCanvasProps {
  /** Отдаём готовый движок наверх: React подписывается на события сам. */
  onReady?: (game: Game | null) => void
  className?: string
  /** Язык контента на момент старта матча. */
  lang?: Lang
  /** Выбранная локация и сложность на момент старта матча. */
  location?: LocationId
  difficulty?: DifficultyId
  mode?: GameMode
}

export function GameCanvas({
  onReady,
  className,
  lang = 'ru',
  location = 'apartment',
  difficulty = 'normal',
  mode = 'classic',
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady
  const langRef = useRef(lang)
  langRef.current = lang
  const locationRef = useRef(location)
  locationRef.current = location
  const difficultyRef = useRef(difficulty)
  difficultyRef.current = difficulty
  const modeRef = useRef(mode)
  modeRef.current = mode

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const game = new Game(canvas, {
      lang: langRef.current,
      location: locationRef.current,
      difficulty: difficultyRef.current,
      mode: modeRef.current,
    })
    // В dev-режиме движок доступен из консоли для ручной проверки механик.
    if (import.meta.env.DEV) {
      ;(window as unknown as { __game?: Game }).__game = game
    }
    onReadyRef.current?.(game)
    game.start()

    return () => {
      // Сначала отписываем React, потом гасим цикл и наблюдатель размеров.
      onReadyRef.current?.(null)
      game.destroy()
      if (import.meta.env.DEV) {
        delete (window as unknown as { __game?: Game }).__game
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full touch-none select-none ${className ?? ''}`}
    />
  )
}
