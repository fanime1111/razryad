import { motion } from 'framer-motion'
import {
  BadgeCheck,
  BatteryCharging,
  BookOpen,
  Gift,
  Home,
  Leaf,
  RotateCcw,
  Skull,
  Timer,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Zap,
} from 'lucide-react'
import { EQUIVALENTS } from '../data/equivalents'
import { FACTS } from '../data/facts'
import { factContent } from '../data/localize'
import type { Records, RunStats } from '../game/types'
import { useI18n } from '../i18n'
import { ContentIcon } from './ContentIcon'
import { LanguageSwitch } from './LanguageSwitch'

interface GameOverProps {
  result: 'blackout' | 'victory'
  stats: RunStats | null
  records: Records
  newFactIds: string[]
  onRestart: () => void
  onMenu: () => void
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function formatEnergy(value: number): string {
  if (value <= 0) return '0'
  if (value < 0.01) return value.toFixed(3)
  return value.toFixed(2)
}

export function GameOver({
  result,
  stats,
  records,
  newFactIds,
  onRestart,
  onMenu,
}: GameOverProps) {
  const { lang, t } = useI18n()
  const victory = result === 'victory'
  const energy = stats?.energySavedKwh ?? 0
  const phoneCharges = Math.round(energy / EQUIVALENTS.phoneChargeKwh)
  const teaCups = Math.round(energy / EQUIVALENTS.teaCupKwh)
  const co2 = energy * EQUIVALENTS.kgCo2PerKwh
  const newFacts = newFactIds
    .map((id) => FACTS.find((fact) => fact.id === id))
    .filter((fact): fact is (typeof FACTS)[number] => Boolean(fact))

  const detailedStats = [
    { label: t('goKills'), value: stats?.kills ?? 0, Icon: Skull },
    { label: t('goLevel'), value: stats?.level ?? 1, Icon: TrendingUp },
    { label: t('goChests'), value: stats?.chests ?? 0, Icon: Gift },
    { label: t('goErrors'), value: stats?.wrongAnswers ?? 0, Icon: TriangleAlert },
  ]

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto px-4 py-8">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-40" />
      <div className="noise pointer-events-none absolute inset-0" />
      <div
        className={`pointer-events-none absolute top-1/3 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px] ${
          victory ? 'bg-mint/[0.07]' : 'bg-rose/[0.06]'
        }`}
      />

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="panel relative z-10 w-full max-w-xl rounded-[28px] p-5 sm:p-7"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            {victory ? (
              <Trophy className="h-3 w-3 text-mint" aria-hidden />
            ) : (
              <Zap className="h-3 w-3 text-rose" aria-hidden />
            )}
            {victory ? t('goWinBadge') : t('goLoseBadge')}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[9px] uppercase tracking-[0.2em] text-slate-600 sm:inline">
              {t('brandName')}
            </span>
            <LanguageSwitch />
          </div>
        </div>

        <div className="mt-6 text-center">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
              victory
                ? 'border-mint/25 bg-mint/10 text-mint'
                : 'border-rose/25 bg-rose/10 text-rose'
            }`}
          >
            {victory ? (
              <Trophy className="h-6 w-6" aria-hidden />
            ) : (
              <Zap className="h-6 w-6" aria-hidden />
            )}
          </div>

          <h1 className="mt-4 text-4xl font-black tracking-[-0.03em] text-white sm:text-5xl">
            {victory ? t('goVictory') : t('goDefeat')}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            {victory ? t('goVictoryText') : t('goDefeatText')}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          <div className="panel-soft rounded-2xl px-2 py-3 text-center">
            <BatteryCharging className="mx-auto h-3.5 w-3.5 text-mint" aria-hidden />
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-100 sm:text-xl">
              {formatEnergy(energy)}
            </div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-slate-600">
              {t('goKwh')}
            </div>
            <div className="mt-1 text-[10px] leading-tight text-slate-500">{t('goSaved')}</div>
          </div>
          <div className="panel-soft rounded-2xl px-2 py-3 text-center">
            <BadgeCheck className="mx-auto h-3.5 w-3.5 text-mint" aria-hidden />
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-100 sm:text-xl">
              {stats?.correctAnswers ?? 0}
            </div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-slate-600">
              {t('goCorrect')}
            </div>
            <div className="mt-1 text-[10px] leading-tight text-slate-500">
              {t('goDilemmas')}
            </div>
          </div>
          <div className="panel-soft rounded-2xl px-2 py-3 text-center">
            <Timer className="mx-auto h-3.5 w-3.5 text-ember" aria-hidden />
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-100 sm:text-xl">
              {formatTime(stats?.elapsedSec ?? 0)}
            </div>
            <div className="text-[9px] uppercase tracking-[0.14em] text-slate-600">
              {t('goTime')}
            </div>
            <div className="mt-1 text-[10px] leading-tight text-slate-500">{t('goLasted')}</div>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-mint/15 bg-mint/[0.045] px-4 py-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-mint/80">
            <Leaf className="h-3.5 w-3.5" aria-hidden />
            {t('goApprox')}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {t('goEquivalents', {
              phones: phoneCharges,
              tea: teaCups,
              co2: co2.toFixed(2),
            })}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {detailedStats.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2"
            >
              <div className="flex items-center gap-1.5">
                <item.Icon className="h-3 w-3 text-slate-500" aria-hidden />
                <span className="text-sm font-bold tabular-nums text-slate-200">
                  {item.value}
                </span>
              </div>
              <div className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-slate-600">
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {newFacts.length > 0 && (
          <div className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              <BookOpen className="h-3.5 w-3.5 text-mint" aria-hidden />
              {t('goNewEntries', { count: newFacts.length })}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {newFacts.slice(0, 6).map((fact) => (
                <span
                  key={fact.id}
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2 py-1 text-[10px] text-slate-300"
                >
                  <ContentIcon name={fact.id} className="h-3 w-3 text-mint" />
                  {factContent(fact, lang).title}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-[9px] uppercase tracking-[0.12em] text-slate-600">
              <Timer className="h-2.5 w-2.5" aria-hidden />
              {t('goRecord')}
            </div>
            <div className="mt-0.5 text-xs font-bold tabular-nums text-slate-300">
              {formatTime(records.bestTimeSec)}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-[9px] uppercase tracking-[0.12em] text-slate-600">
              <Skull className="h-2.5 w-2.5" aria-hidden />
              {t('goKillsShort')}
            </div>
            <div className="mt-0.5 text-xs font-bold tabular-nums text-slate-300">
              {records.bestKills}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-[9px] uppercase tracking-[0.12em] text-slate-600">
              <Trophy className="h-2.5 w-2.5" aria-hidden />
              {t('goWinsShort')}
            </div>
            <div className="mt-0.5 text-xs font-bold tabular-nums text-slate-300">
              {records.victories}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ember px-5 py-3 text-sm font-bold text-[#1a1205] shadow-[0_18px_40px_-20px_rgba(242,184,75,0.75)] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            {t('goRestart')}
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-3 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <Home className="h-4 w-4" aria-hidden />
            {t('goMenu')}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
