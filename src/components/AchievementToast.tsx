import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import type { AchievementDef } from '../data/achievements'
import { useI18n } from '../i18n'

interface AchievementToastProps {
  achievement: AchievementDef | null
}

export function AchievementToast({ achievement }: AchievementToastProps) {
  const { lang, t } = useI18n()
  if (!achievement) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.97 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="pointer-events-none absolute left-1/2 top-3 z-[60] -translate-x-1/2"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-ember/35 bg-[#141008]/95 px-4 py-2.5 shadow-[0_18px_50px_-18px_rgba(242,184,75,0.55)] backdrop-blur-md">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ember/30 bg-ember/15 text-lg">
          {achievement.icon}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.18em] text-ember">
            <Trophy className="h-2.5 w-2.5" aria-hidden />
            {t('achToast')}
          </div>
          <div className="truncate text-xs font-bold text-slate-100">
            {lang === 'be' ? achievement.nameBe : achievement.name}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
