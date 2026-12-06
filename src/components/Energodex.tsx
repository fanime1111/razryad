import { useState } from 'react'
import { ArrowLeft, BookOpen, Lock } from 'lucide-react'
import { FACTS } from '../data/facts'
import { factContent } from '../data/localize'
import type { FactEntry } from '../game/types'
import { useI18n } from '../i18n'
import { CategoryIcon, ContentIcon } from './ContentIcon'
import { LanguageSwitch } from './LanguageSwitch'

interface EnergodexProps {
  opened: string[]
  onBack: () => void
}

export function Energodex({ opened, onBack }: EnergodexProps) {
  const { lang, t } = useI18n()
  const [tab, setTab] = useState<FactEntry['category']>('enemy')
  const openedSet = new Set(opened)
  const visibleFacts = FACTS.filter((fact) => fact.category === tab)
  const openedCount = FACTS.filter((fact) => openedSet.has(fact.id)).length

  const tabs: { id: FactEntry['category']; label: string }[] = [
    { id: 'enemy', label: t('dexTabEnemy') },
    { id: 'tech', label: t('dexTabTech') },
    { id: 'habit', label: t('dexTabHabit') },
  ]

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-40" />
      <div className="noise pointer-events-none absolute inset-0" />

      <header className="relative z-10 border-b border-white/[0.06] bg-[#080b10]/55 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            aria-label={t('backToMenu')}
          >
            <ArrowLeft className="h-4.5 w-4.5" aria-hidden />
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-mint/10 text-mint sm:flex">
              <BookOpen className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-100 sm:text-xl">
                {t('dexTitle')}
              </h1>
              <p className="text-[11px] text-slate-500">{t('dexSubtitle')}</p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <LanguageSwitch />
            <div className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[11px] text-slate-400">
              {t('dexOpened')}{' '}
              <span className="font-semibold text-slate-200">{openedCount}</span> / {FACTS.length}
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-5xl flex-1 overflow-y-auto px-4 py-5 soft-scroll sm:px-6 sm:py-6">
        <div className="flex w-fit gap-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1">
          {tabs.map((item) => {
            const total = FACTS.filter((fact) => fact.category === item.id).length
            const seen = FACTS.filter(
              (fact) => fact.category === item.id && openedSet.has(fact.id),
            ).length
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 ${
                  tab === item.id
                    ? 'bg-white/[0.09] text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <CategoryIcon category={item.id} className="h-3.5 w-3.5" />
                {item.label}
                <span className="text-[10px] tabular-nums text-slate-600">
                  {seen}/{total}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFacts.map((fact) => {
            const isOpened = openedSet.has(fact.id)
            if (!isOpened) {
              return (
                <div
                  key={fact.id}
                  className="panel flex min-h-40 flex-col justify-between rounded-2xl p-4 opacity-70"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] text-slate-600">
                      <Lock className="h-4 w-4" aria-hidden />
                    </div>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-slate-700">
                      {t('dexLocked')}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold tracking-[0.2em] text-slate-600">
                      ???
                    </div>
                    <div className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {t('dexLockedHint')}
                    </div>
                  </div>
                </div>
              )
            }

            const content = factContent(fact, lang)
            return (
              <article key={fact.id} className="panel rounded-2xl p-4">
                <h2 className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.05] text-mint">
                    <ContentIcon name={fact.id} className="h-4 w-4" />
                  </span>
                  {content.title}
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">{content.text}</p>
                {content.tip && (
                  <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[11px] leading-relaxed text-mint/90">
                    {t('dexTip', { tip: content.tip })}
                  </p>
                )}
              </article>
            )
          })}
        </div>

        <p className="mt-6 text-center text-[11px] text-slate-600">{t('dexFooter')}</p>
      </div>
    </div>
  )
}
