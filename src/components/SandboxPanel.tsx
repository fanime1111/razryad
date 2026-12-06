import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Crown,
  Package,
  Shield,
  ShieldOff,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { ENEMIES } from '../data/enemies'
import { SANDBOX_ITEMS } from '../data/sandbox'
import type { SandboxItemId } from '../data/sandbox'
import type { Game } from '../game/engine'
import type { EnemyDef } from '../game/types'
import { useI18n } from '../i18n'

interface SandboxPanelProps {
  game: Game
  open: boolean
  onClose: () => void
}

type Tab = 'enemies' | 'bosses' | 'items' | 'tools'

const TABS: { id: Tab; icon: typeof Swords }[] = [
  { id: 'enemies', icon: Swords },
  { id: 'bosses', icon: Crown },
  { id: 'items', icon: Package },
  { id: 'tools', icon: Wrench },
]

function enemyName(def: EnemyDef, lang: 'ru' | 'be'): string {
  return lang === 'be' && def.nameBe ? def.nameBe : def.name
}

function EnemyButton({
  def,
  onClick,
  elite,
}: {
  def: EnemyDef
  onClick: () => void
  elite?: boolean
}) {
  const { lang } = useI18n()
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 text-left transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base"
        style={{ backgroundColor: `${def.color}1f`, color: def.color }}
      >
        {def.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-semibold text-slate-200">
          {enemyName(def, lang)}
        </span>
        <span className="block truncate text-[9px] text-slate-500">
          {def.tier === 'boss'
            ? lang === 'be'
              ? 'паўнавартасны бос'
              : 'полноценный босс'
            : def.tier === 'miniboss'
              ? lang === 'be'
                ? 'міні-бос'
                : 'мини-босс'
              : lang === 'be'
                ? 'вораг'
                : 'враг'}
          {elite ? (lang === 'be' ? ' · эліта' : ' · элита') : ''}
        </span>
      </span>
    </button>
  )
}

export function SandboxPanel({ game, open, onClose }: SandboxPanelProps) {
  const { t, lang } = useI18n()
  const [tab, setTab] = useState<Tab>('enemies')
  const [elite, setElite] = useState(false)
  const [god, setGod] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const normalEnemies = useMemo(
    () => ENEMIES.filter((def) => !def.tier || def.tier === 'normal'),
    [],
  )
  const minibosses = useMemo(
    () => ENEMIES.filter((def) => def.tier === 'miniboss'),
    [],
  )
  const fullBosses = useMemo(() => ENEMIES.filter((def) => def.tier === 'boss'), [])

  useEffect(() => {
    return game.on('sandboxToast', (payload) => {
      setToast(payload.text)
    })
  }, [game])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const giveItem = (id: SandboxItemId) => game.sandboxGiveItem(id)

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ x: 380, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 380, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          className="pointer-events-auto absolute inset-y-0 right-0 z-40 flex w-full max-w-[380px] flex-col border-l border-white/10 bg-[#080c12]/95 text-slate-200 shadow-[-30px_0_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {t('sandboxTitle')}
              </div>
              <p className="mt-1 max-w-[270px] text-[10px] leading-relaxed text-slate-500">
                {t('sandboxSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('sandboxClose')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1 border-b border-white/[0.07] px-3 py-2">
            {TABS.map((item) => {
              const active = tab === item.id
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-pressed={active}
                  className={`flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[9px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    active
                      ? 'bg-violet-400/15 text-violet-200'
                      : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {item.id === 'enemies'
                    ? t('sandboxTabEnemies')
                    : item.id === 'bosses'
                      ? t('sandboxTabBosses')
                      : item.id === 'items'
                        ? t('sandboxTabItems')
                        : t('sandboxTabTools')}
                </button>
              )
            })}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
            {tab === 'enemies' && (
              <>
                <button
                  type="button"
                  onClick={() => setElite((prev) => !prev)}
                  aria-pressed={elite}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-[10px] font-semibold transition-colors ${
                    elite
                      ? 'border-ember/40 bg-ember/10 text-ember'
                      : 'border-white/10 bg-white/[0.03] text-slate-400'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Zap className="h-3.5 w-3.5" aria-hidden />
                    {t('sandboxEliteOn')}
                  </span>
                  <span
                    className={`relative h-4 w-7 rounded-full transition-colors ${
                      elite ? 'bg-ember/70' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                        elite ? 'left-3.5' : 'left-0.5'
                      }`}
                    />
                  </span>
                </button>

                <Section title={t('sandboxNormalEnemies')} count={normalEnemies.length}>
                  {normalEnemies.map((def) => (
                    <EnemyButton
                      key={def.id}
                      def={def}
                      elite={elite}
                      onClick={() => game.sandboxSpawnEnemy(def.id, elite)}
                    />
                  ))}
                </Section>
              </>
            )}

            {tab === 'bosses' && (
              <>
                <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.07] px-3 py-2">
                  <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-violet-300">
                    {t('sandboxSchedule')}
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
                    {t('sandboxScheduleText')}
                  </p>
                </div>

                <Section title={t('sandboxMinibosses')} count={minibosses.length}>
                  {minibosses.map((def) => (
                    <EnemyButton
                      key={def.id}
                      def={def}
                      onClick={() => game.sandboxSpawnBoss(def.id)}
                    />
                  ))}
                </Section>

                <Section title={t('sandboxFullBosses')} count={fullBosses.length}>
                  {fullBosses.map((def) => (
                    <EnemyButton
                      key={def.id}
                      def={def}
                      onClick={() => game.sandboxSpawnBoss(def.id)}
                    />
                  ))}
                </Section>
              </>
            )}

            {tab === 'items' && (
              <div className="grid gap-1.5">
                {SANDBOX_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => giveItem(item.id)}
                    className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 text-left transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base"
                      style={{ backgroundColor: `${item.accent}1f`, color: item.accent }}
                    >
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-semibold text-slate-200">
                        {lang === 'be' ? item.nameBe : item.name}
                      </span>
                      <span className="block truncate text-[9px] text-slate-500">
                        {lang === 'be' ? item.descriptionBe : item.description}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {tab === 'tools' && (
              <div className="space-y-1.5">
                <ToolButton
                  icon={god ? Shield : ShieldOff}
                  accent={god ? '#5eead4' : '#94a3b8'}
                  label={t('sandboxGodMode')}
                  hint={god ? t('sandboxGodOn') : t('sandboxGodOff')}
                  onClick={() => {
                    const next = !god
                    setGod(next)
                    game.sandboxSetGodMode(next)
                  }}
                />
                <ToolButton
                  icon={Skull}
                  accent="#fbbf24"
                  label={t('sandboxClearMinions')}
                  hint={lang === 'be' ? 'Босы застануцца' : 'Боссы останутся'}
                  onClick={() => game.sandboxClear(false)}
                />
                <ToolButton
                  icon={Trash2}
                  accent="#fb7185"
                  label={t('sandboxClearAll')}
                  hint={lang === 'be' ? 'Разам з босамі' : 'Вместе с боссами'}
                  onClick={() => {
                    game.sandboxClear(true)
                    setGod(false)
                  }}
                />
                <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[10px] leading-relaxed text-slate-500">
                  {t('sandboxHint')}
                </div>
              </div>
            )}
          </div>

          <div className="min-h-9 border-t border-white/[0.07] px-4 py-2">
            <AnimatePresence mode="wait">
              {toast && (
                <motion.div
                  key={toast}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="truncate text-[10px] font-medium text-violet-200"
                >
                  {t('sandboxToastPrefix')}: {toast}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

function Section({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: ReactNode
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between px-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
        <span>{title}</span>
        <span className="text-slate-600">{count}</span>
      </div>
      <div className="grid gap-1.5">{children}</div>
    </div>
  )
}

function ToolButton({
  icon: Icon,
  accent,
  label,
  hint,
  onClick,
}: {
  icon: typeof Swords
  accent: string
  label: string
  hint: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 text-left transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ backgroundColor: `${accent}1f`, color: accent }}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-semibold text-slate-200">{label}</span>
        <span className="block truncate text-[9px] text-slate-500">{hint}</span>
      </span>
    </button>
  )
}
