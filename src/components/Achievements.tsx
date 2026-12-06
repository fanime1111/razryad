import { motion } from 'framer-motion'
import { ArrowLeft, Check, Lock, Trophy } from 'lucide-react'
import { ACHIEVEMENTS } from '../data/achievements'
import { useI18n } from '../i18n'

interface AchievementsProps {
  unlocked: string[]
  onBack: () => void
}

export function Achievements({ unlocked, onBack }: AchievementsProps) {
  const { lang, t } = useI18n()
  const have = new Set(unlocked)

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-50" />
      <div className="noise pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 py-6 sm:px-8 sm:py-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-2 text-[12px] font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          {t('achBack')}
        </button>

        <header className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
              <Trophy className="h-3 w-3 text-ember" aria-hidden />
              {t('achievements')}
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.03em] text-white sm:text-4xl">
              {t('achTitle')}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{t('achSubtitle')}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-center">
            <div className="text-lg font-bold tabular-nums text-ember">
              {unlocked.length}/{ACHIEVEMENTS.length}
            </div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-slate-500">
              {t('achProgress', { count: unlocked.length, total: ACHIEVEMENTS.length })}
            </div>
          </div>
        </header>

        <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
          {ACHIEVEMENTS.map((item, index) => {
            const done = have.has(item.id)
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03, duration: 0.24 }}
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${
                  done
                    ? 'border-ember/25 bg-ember/[0.055]'
                    : 'border-white/[0.07] bg-white/[0.02]'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg ${
                    done
                      ? 'border-ember/30 bg-ember/10'
                      : 'border-white/10 bg-white/[0.03] grayscale opacity-55'
                  }`}
                >
                  {item.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2
                      className={`truncate text-sm font-bold ${
                        done ? 'text-slate-100' : 'text-slate-400'
                      }`}
                    >
                      {lang === 'be' ? item.nameBe : item.name}
                    </h2>
                    {done ? (
                      <Check className="h-3 w-3 shrink-0 text-ember" aria-hidden />
                    ) : (
                      <Lock className="h-3 w-3 shrink-0 text-slate-600" aria-hidden />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    {lang === 'be' ? item.descriptionBe : item.description}
                  </p>
                  {!done && (
                    <span className="mt-1 inline-block text-[9px] uppercase tracking-[0.14em] text-slate-600">
                      {t('achLocked')}
                    </span>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
