import {
  Clock3,
  Gauge,
  MapPin,
  Moon,
  Shield,
  TrendingUp,
  TriangleAlert,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import type { BossHud, Buffs, GameMode } from '../game/types'
import type { SynergyDef } from '../data/synergies'
import { useI18n } from '../i18n'

interface HUDProps {
  hp: number
  maxHp: number
  xp: number
  xpToNext: number
  timeLeftSec: number
  level: number
  boss: BossHud | null
  buffs: Buffs
  synergies: SynergyDef[]
  location: string
  difficulty: string
  mode: GameMode
  muted: boolean
  onToggleMute: () => void
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function HUD({
  hp,
  maxHp,
  xp,
  xpToNext,
  timeLeftSec,
  level,
  boss,
  buffs,
  synergies,
  location,
  difficulty,
  mode,
  muted,
  onToggleMute,
}: HUDProps) {
  const { t, lang } = useI18n()
  const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100))
  const xpPercent = Math.max(0, Math.min(100, (xp / Math.max(1, xpToNext)) * 100))
  const bossPercent = boss ? Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)) : 0

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-5xl items-start justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-5">
        <div className="w-36 sm:w-56">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b1119]/85 px-3 py-2.5 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md sm:px-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-mint/10 text-mint">
                <Zap className="h-3.5 w-3.5 fill-current" aria-hidden />
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-[10px]">
                {t('hudCharge')}
              </span>
              <span className="ml-auto text-xs font-bold tabular-nums text-slate-100 sm:text-sm">
                {Math.round(hpPercent)}%
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full shadow-[0_0_10px_rgba(94,234,212,0.55)] transition-[width] duration-200 ${
                  hpPercent <= 25
                    ? 'bg-gradient-to-r from-rose to-orange-400'
                    : 'bg-gradient-to-r from-mint to-sky-400'
                }`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {buffs.nightSec > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/25 bg-sky-400/10 px-2 py-1 text-[9px] font-semibold text-sky-300 backdrop-blur-md">
                <Moon className="h-2.5 w-2.5" aria-hidden />
                {t('hudNight', { sec: Math.ceil(buffs.nightSec) })}
              </span>
            )}
            {buffs.shield && (
              <span className="inline-flex items-center gap-1 rounded-full border border-mint/25 bg-mint/10 px-2 py-1 text-[9px] font-semibold text-mint backdrop-blur-md">
                <Shield className="h-2.5 w-2.5" aria-hidden />
                {t('hudShield')}
              </span>
            )}
          </div>

          {synergies.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {synergies.map((def) => (
                <span
                  key={def.id}
                  title={lang === 'be' ? def.descriptionBe : def.description}
                  className="inline-flex max-w-full items-center gap-1 rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-1 text-[9px] font-semibold text-violet-200 backdrop-blur-md"
                >
                  <span aria-hidden>{def.icon}</span>
                  <span className="max-w-24 truncate">{lang === 'be' ? def.nameBe : def.name}</span>
                </span>
              ))}
            </div>
          )}

          <div className="mt-1.5 flex max-w-full items-center gap-1.5 overflow-hidden rounded-full border border-white/[0.07] bg-[#0b1119]/70 px-2 py-1 text-[9px] font-medium text-slate-400 backdrop-blur-md">
            <MapPin className="h-2.5 w-2.5 shrink-0 text-mint" aria-hidden />
            <span className="truncate">{location}</span>
            <span className="text-slate-700">·</span>
            <Gauge className="h-2.5 w-2.5 shrink-0 text-ember" aria-hidden />
            <span className="shrink-0">{difficulty}</span>
            {mode === 'sandbox' && (
              <>
                <span className="text-slate-700">·</span>
                <span className="shrink-0 text-violet-300">{t('hudSandbox')}</span>
              </>
            )}
            {mode === 'endless' && (
              <>
                <span className="text-slate-700">·</span>
                <span className="shrink-0 text-rose-300">{t('hudEndless')}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b1119]/85 px-3.5 py-2 text-center shadow-[0_16px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md sm:px-5">
            <div className="flex items-center justify-center gap-1 whitespace-nowrap text-[8px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-[9px]">
              <Clock3 className="h-2.5 w-2.5 text-ember" aria-hidden />
              {mode === 'endless' ? (
                <span>{t('hudEndlessTime')}</span>
              ) : (
                <>
                  <span className="hidden sm:inline">{t('hudDawn')}</span>
                  <span className="sm:hidden">{t('hudDawnShort')}</span>
                </>
              )}
            </div>
            <div className="mt-0.5 text-lg font-bold leading-none tabular-nums text-slate-100 sm:text-xl">
              {formatTime(timeLeftSec)}
            </div>
          </div>

          {boss && (
            <div className="w-36 rounded-xl border border-rose/25 bg-[#140d12]/90 px-2.5 py-1.5 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md sm:w-64">
              <div className="flex items-center justify-between gap-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-rose/90">
                <span className="inline-flex min-w-0 items-center gap-1">
                  <TriangleAlert className="h-2.5 w-2.5 shrink-0" aria-hidden />
                  <span className="truncate">{boss.name || t('hudBoss')}</span>
                  <span className="shrink-0 text-[7px] text-slate-500">
                    {boss.tier === 'miniboss' ? t('hudMiniBoss') : ''}
                  </span>
                </span>
                <span className={`shrink-0 ${boss.enraged ? 'text-ember' : 'text-slate-500'}`}>
                  {boss.enraged ? t('hudBossPeak') : `${Math.round(bossPercent)}%`}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-[width] duration-150 ${
                    boss.enraged
                      ? 'bg-gradient-to-r from-ember to-rose'
                      : 'bg-gradient-to-r from-rose to-rose/70'
                  }`}
                  style={{ width: `${bossPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-start gap-1.5">
          <div className="w-24 rounded-2xl border border-white/[0.08] bg-[#0b1119]/85 px-3 py-2.5 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md sm:w-32 sm:px-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:text-[10px]">
                <TrendingUp className="h-2.5 w-2.5 text-ember" aria-hidden />
                {t('hudLevel')}
              </span>
              <span className="text-sm font-bold tabular-nums text-ember sm:text-base">
                {level}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ember to-ember-soft transition-[width] duration-150"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <div className="mt-1 text-right text-[8px] tabular-nums text-slate-600">
              {Math.floor(xp)} / {xpToNext}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t('soundOn') : t('soundOff')}
            className="pointer-events-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0b1119]/85 text-slate-400 backdrop-blur-md transition-colors hover:border-white/20 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
