import { motion } from 'framer-motion'
import { Home, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useI18n } from '../i18n'

interface PauseOverlayProps {
  open: boolean
  muted: boolean
  onResume: () => void
  onToggleMute: () => void
  onExit: () => void
}

export function PauseOverlay({
  open,
  muted,
  onResume,
  onToggleMute,
  onExit,
}: PauseOverlayProps) {
  const { t } = useI18n()
  if (!open) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-50 flex items-center justify-center bg-[#04070b]/78 px-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="panel w-full max-w-sm rounded-[28px] p-6"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-ember/25 bg-ember/10 text-ember">
            <Pause className="h-5 w-5 fill-current" aria-hidden />
          </span>
          <div>
            <h2 className="text-2xl font-black tracking-[-0.02em] text-white">
              {t('pauseTitle')}
            </h2>
            <p className="text-[11px] text-slate-500">{t('pauseSubtitle')}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ember px-5 py-3 text-sm font-bold text-[#1a1205] shadow-[0_18px_40px_-20px_rgba(242,184,75,0.75)] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden />
            {t('pauseResume')}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-3 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden />
            )}
            {muted ? t('pauseSoundOff') : t('pauseSoundOn')}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose/20 bg-rose/[0.07] px-5 py-3 text-sm font-semibold text-rose-200 transition-colors hover:border-rose/35 hover:bg-rose/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <Home className="h-4 w-4" aria-hidden />
            {t('pauseExit')}
          </button>
        </div>

        <p className="mt-4 text-center text-[10px] text-slate-600">{t('pauseHint')}</p>
      </motion.div>
    </motion.div>
  )
}
