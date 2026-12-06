import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Timer, X, Zap } from 'lucide-react'
import type { Dilemma, DilemmaResult } from '../game/types'
import { useI18n } from '../i18n'

interface DilemmaModalProps {
  dilemma: Dilemma | null
  result: DilemmaResult | null
  timeLimitSec: number
  onAnswer: (index: number) => void
  onClose: () => void
}

export function DilemmaModal({
  dilemma,
  result,
  timeLimitSec,
  onAnswer,
  onClose,
}: DilemmaModalProps) {
  const { t } = useI18n()
  const [remaining, setRemaining] = useState(timeLimitSec)
  const [selected, setSelected] = useState<number | null>(null)
  const answeredRef = useRef(false)
  const answerRef = useRef(onAnswer)
  answerRef.current = onAnswer

  useEffect(() => {
    if (!dilemma || result) return
    answeredRef.current = false
    setSelected(null)
    setRemaining(timeLimitSec)
    const startedAt = performance.now()

    const timer = window.setInterval(() => {
      if (answeredRef.current) return
      const left = Math.max(0, timeLimitSec - (performance.now() - startedAt) / 1000)
      setRemaining(left)
      if (left <= 0) {
        answeredRef.current = true
        window.clearInterval(timer)
        answerRef.current(-1)
      }
    }, 100)

    return () => window.clearInterval(timer)
  }, [dilemma?.id, timeLimitSec, result])

  useEffect(() => {
    if (result) answeredRef.current = true
  }, [result])

  if (!dilemma) return null

  const choose = (index: number) => {
    if (result || answeredRef.current) return
    answeredRef.current = true
    setSelected(index)
    onAnswer(index)
  }

  const percent = Math.max(0, Math.min(100, (remaining / timeLimitSec) * 100))

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#04070b]/80 px-4 py-6 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="panel w-full max-w-xl rounded-[28px] p-5 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-ember-soft">
            <Zap className="h-3 w-3" aria-hidden />
            {t('dilemmaBadge')}
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] tabular-nums text-slate-400">
            <Timer className={`h-3.5 w-3.5 ${remaining <= 3 && !result ? 'text-rose' : ''}`} aria-hidden />
            {result ? t('dilemmaSolved') : t('dilemmaSeconds', { sec: remaining.toFixed(1) })}
          </div>
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-[width] duration-100 ${
              remaining <= 3 && !result ? 'bg-rose' : 'bg-ember'
            }`}
            style={{ width: `${result ? 0 : percent}%` }}
          />
        </div>

        <h2 className="mt-5 text-lg font-bold leading-snug text-white sm:text-xl">
          {dilemma.situation}
        </h2>

        <div className="mt-4 grid gap-2.5">
          {dilemma.options.map((option, index) => {
            const isCorrect = Boolean(result) && option.correct
            const isWrongPick = Boolean(result) && !option.correct && selected === index
            return (
              <button
                key={`${dilemma.id}-${index}`}
                type="button"
                disabled={Boolean(result)}
                onClick={() => choose(index)}
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                  isCorrect
                    ? 'border-mint/45 bg-mint/10 text-mint'
                    : isWrongPick
                      ? 'border-rose/45 bg-rose/10 text-rose'
                      : result
                        ? 'border-white/[0.06] bg-white/[0.02] text-slate-500'
                        : 'border-white/[0.09] bg-white/[0.03] text-slate-200 hover:border-ember/35 hover:bg-ember/[0.06]'
                }`}
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.06] text-[10px] font-bold text-slate-400">
                  {isCorrect ? (
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  ) : isWrongPick ? (
                    <X className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    String.fromCharCode(65 + index)
                  )}
                </span>
                <span className="leading-relaxed">{option.text}</span>
              </button>
            )
          })}
        </div>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 rounded-2xl border px-4 py-3 ${
              result.correct
                ? 'border-mint/25 bg-mint/[0.07]'
                : 'border-rose/25 bg-rose/[0.07]'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {result.correct ? (
                <>
                  <Check className="h-4 w-4 text-mint" aria-hidden />
                  <span className="text-mint">{t('dilemmaCorrect')}</span>
                </>
              ) : (
                <>
                  <X className="h-4 w-4 text-rose" aria-hidden />
                  <span className="text-rose">
                    {result.timedOut ? t('dilemmaTimeout') : t('dilemmaMiss')}
                  </span>
                </>
              )}
              <span className="ml-auto rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                {result.rewardText}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {result.explanation}
            </p>
          </motion.div>
        )}

        {result ? (
          <button
            type="button"
            onClick={onClose}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-ember px-5 py-3 text-sm font-bold text-[#1a1205] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            {t('dilemmaNext')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <p className="mt-4 text-center text-[11px] text-slate-600">
            {t('dilemmaPauseHint')}
          </p>
        )}
      </motion.div>
    </div>
  )
}
