import { upgradeDescription, upgradeName } from '../data/localize'
import { BOOST_UPGRADES, ITEM_UPGRADES } from '../data/loadout'
import { UPGRADE_BY_ID } from '../data/upgrades'
import { useI18n } from '../i18n'
import { ContentIcon } from './ContentIcon'

interface LoadoutPanelsProps {
  levels: Record<string, number>
}

interface SidePanelProps extends LoadoutPanelsProps {
  side: 'left' | 'right'
  title: string
  ids: readonly string[]
  accent: 'mint' | 'ember'
}

function SidePanel({ side, title, ids, accent, levels }: SidePanelProps) {
  const { lang, t } = useI18n()
  const active = ids.filter((id) => (levels[id] ?? 0) > 0)

  return (
    <div
      className={`pointer-events-none absolute top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-1.5 lg:flex ${
        side === 'left' ? 'left-3' : 'right-3'
      }`}
    >
      <div
        className={`px-1 text-[8px] font-bold uppercase tracking-[0.2em] ${
          accent === 'mint' ? 'text-mint/70' : 'text-ember/70'
        } ${side === 'right' ? 'text-right' : ''}`}
      >
        {title}
        <span className="ml-1 text-slate-600">{active.length}/{ids.length}</span>
      </div>

      <div className={`flex flex-col gap-1.5 ${side === 'right' ? 'items-end' : 'items-start'}`}>
        {ids.map((id) => {
          const def = UPGRADE_BY_ID[id]
          const level = levels[id] ?? 0
          const owned = level > 0
          return (
            <div key={id} className="group relative pointer-events-auto">
              <div
                className={`relative flex h-10 w-10 items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
                  owned
                    ? accent === 'mint'
                      ? 'border-mint/35 bg-[#0b1119]/85 text-mint shadow-[0_0_18px_-6px_rgba(94,234,212,0.55)]'
                      : 'border-ember/35 bg-[#0b1119]/85 text-ember shadow-[0_0_18px_-6px_rgba(242,184,75,0.55)]'
                    : 'border-white/[0.07] bg-[#0b1119]/55 text-slate-700'
                }`}
              >
                <ContentIcon name={id} className="h-4 w-4" />
                {owned && (
                  <span
                    className={`absolute -bottom-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-md px-0.5 text-[9px] font-bold tabular-nums ${
                      accent === 'mint'
                        ? 'bg-mint text-[#052a26]'
                        : 'bg-ember text-[#2a1a02]'
                    }`}
                  >
                    {level}
                  </span>
                )}
              </div>

              {owned && (
                <div
                  className={`pointer-events-none absolute top-1/2 hidden w-56 -translate-y-1/2 rounded-xl border border-white/10 bg-[#0b1119]/95 p-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.95)] backdrop-blur-md group-hover:block ${
                    side === 'left' ? 'left-12' : 'right-12'
                  }`}
                >
                  <div className="text-[11px] font-bold text-slate-100">
                    {upgradeName(def, lang)}
                  </div>
                  <div className="mt-1 flex gap-1">
                    {Array.from({ length: def.maxLevel }, (_, pip) => (
                      <span
                        key={pip}
                        className={`h-1 flex-1 rounded-full ${
                          pip < level
                            ? accent === 'mint'
                              ? 'bg-mint'
                              : 'bg-ember'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="mt-1.5 text-[10px] leading-relaxed text-slate-400">
                    {upgradeDescription(def, level, lang)}
                  </div>
                  <div className="mt-1 text-[9px] uppercase tracking-[0.16em] text-slate-600">
                    {t('loadoutLevel')} {level}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Боковые «инвентари» матча: слева предметы, справа усиления. */
export function LoadoutPanels({ levels }: LoadoutPanelsProps) {
  const { t } = useI18n()
  return (
    <>
      <SidePanel
        side="left"
        title={t('loadoutItems')}
        ids={ITEM_UPGRADES}
        accent="mint"
        levels={levels}
      />
      <SidePanel
        side="right"
        title={t('loadoutBoosts')}
        ids={BOOST_UPGRADES}
        accent="ember"
        levels={levels}
      />
    </>
  )
}
