import { motion } from 'framer-motion'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { upgradeDescription, upgradeFact, upgradeName } from '../data/localize'
import type { UpgradeOffer } from '../game/types'
import { useI18n } from '../i18n'
import { ContentIcon } from './ContentIcon'

interface UpgradeModalProps {
  offer: UpgradeOffer[] | null
  onChoose: (id: string) => void
}

export function UpgradeModal({ offer, onChoose }: UpgradeModalProps) {
  const { lang, t } = useI18n()
  if (!offer || offer.length === 0) return null

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#04070b]/78 px-4 py-6 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="panel w-full max-w-4xl rounded-[28px] p-5 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-ember-soft">
              <Sparkles className="h-3 w-3" aria-hidden />
              {t('upgradeBadge')}
            </div>
            <h2 className="mt-3 text-2xl font-black tracking-[-0.02em] text-white sm:text-3xl">
              {t('upgradeTitle')}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
              {t('upgradeSubtitle')}
            </p>
          </div>
          <div className="hidden rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 text-right sm:block">
            <div className="text-[9px] uppercase tracking-[0.16em] text-slate-600">
              {t('upgradeChoice')}
            </div>
            <div className="text-sm font-bold tabular-nums text-slate-300">
              {t('upgradeOf', { count: offer.length })}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {offer.map((item, index) => {
            const nextLevel = item.level + 1
            return (
              <motion.button
                key={item.def.id}
                type="button"
                onClick={() => onChoose(item.def.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + index * 0.05, duration: 0.25 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                className="group flex h-full flex-col rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition-colors hover:border-ember/35 hover:bg-ember/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-ember/15 bg-gradient-to-br from-ember/20 to-ember/[0.04] text-ember">
                    <ContentIcon name={item.def.id} className="h-5 w-5" />
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-slate-600 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember"
                    aria-hidden
                  />
                </div>

                <h3 className="mt-3 text-sm font-bold text-slate-100">
                  {upgradeName(item.def, lang)}
                </h3>

                <div
                  className="mt-1.5 flex gap-1"
                  aria-label={t('upgradeLevelAria', { level: nextLevel })}
                >
                  {Array.from({ length: item.def.maxLevel }, (_, pip) => (
                    <span
                      key={pip}
                      className={`h-1 flex-1 rounded-full ${
                        pip < nextLevel ? 'bg-ember' : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
                  {upgradeDescription(item.def, nextLevel, lang)}
                </p>

                <p className="mt-auto border-t border-white/[0.06] pt-2.5 text-[10px] leading-relaxed text-slate-500">
                  {upgradeFact(item.def, lang)}
                </p>
              </motion.button>
            )
          })}
        </div>

        <p className="mt-4 text-center text-[10px] text-slate-600">{t('upgradePaused')}</p>
      </motion.div>
    </div>
  )
}
