import { motion } from 'framer-motion'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { upgradeDescription, upgradeFact, upgradeName } from '../data/localize'
import { SYNERGIES } from '../data/synergies'
import type { SynergyDef } from '../data/synergies'
import type { UpgradeOffer } from '../game/types'
import { useI18n } from '../i18n'
import type { Lang } from '../i18n/ui'
import { ContentIcon } from './ContentIcon'

interface UpgradeModalProps {
  offer: UpgradeOffer[] | null
  levels: Record<string, number>
  onChoose: (id: string) => void
}

function levelWord(level: number, lang: Lang): string {
  const mod10 = level % 10
  const mod100 = level % 100
  if (lang === 'be') {
    if (mod10 === 1 && mod100 !== 11) return 'узровень'
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'узроўні'
    return 'узроўняў'
  }
  if (mod10 === 1 && mod100 !== 11) return 'уровень'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'уровня'
  return 'уровней'
}

function synergyName(def: SynergyDef, lang: Lang): string {
  return lang === 'be' ? def.nameBe : def.name
}

interface PreviewState {
  activates: SynergyDef[]
  next: { def: SynergyDef; missing: number } | null
}

function previewFor(upgradeId: string, levels: Record<string, number>): PreviewState {
  const nextLevels = { ...levels, [upgradeId]: (levels[upgradeId] ?? 0) + 1 }
  const activates: SynergyDef[] = []
  let next: { def: SynergyDef; missing: number } | null = null

  for (const def of SYNERGIES) {
    if (!def.requires.some(([id]) => id === upgradeId)) continue
    const wasActive = def.requires.every(([id, level]) => (levels[id] ?? 0) >= level)
    if (wasActive) continue
    const isActive = def.requires.every(([id, level]) => (nextLevels[id] ?? 0) >= level)
    if (isActive) {
      activates.push(def)
      continue
    }
    const missing = def.requires.reduce(
      (sum, [id, level]) => sum + Math.max(0, level - (nextLevels[id] ?? 0)),
      0,
    )
    if (!next || missing < next.missing) next = { def, missing }
  }

  return { activates, next }
}

export function UpgradeModal({ offer, levels, onChoose }: UpgradeModalProps) {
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
            const preview = previewFor(item.def.id, levels)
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

                {(preview.activates.length > 0 || preview.next) && (
                  <div className="mt-2.5 flex flex-col gap-1">
                    {preview.activates.map((def) => (
                      <span
                        key={def.id}
                        className="inline-flex items-center gap-1 self-start rounded-full border border-violet-400/35 bg-violet-400/12 px-2 py-1 text-[10px] font-semibold text-violet-200"
                      >
                        <span aria-hidden>{def.icon}</span>
                        {t('synergyUnlocks', { name: synergyName(def, lang) })}
                      </span>
                    ))}
                    {preview.activates.length === 0 && preview.next && (
                      <span className="inline-flex items-center gap-1 self-start rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-medium text-slate-400">
                        <span aria-hidden>{preview.next.def.icon}</span>
                        {t('synergyUntil', {
                          name: synergyName(preview.next.def, lang),
                          level: `${preview.next.missing} ${levelWord(preview.next.missing, lang)}`,
                        })}
                      </span>
                    )}
                  </div>
                )}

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
