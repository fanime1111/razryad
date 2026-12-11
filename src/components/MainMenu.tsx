import { motion } from 'framer-motion'
import {
  ArrowRight,
  BatteryCharging,
  BookOpen,
  Check,
  ChevronRight,
  CircuitBoard,
  Clock3,
  FlaskConical,
  Gauge,
  Gamepad2,
  House,
  Infinity as InfinityIcon,
  Keyboard,
  Lock,
  MapPin,
  Play,
  RadioTower,
  ScrollText,
  Sparkles,
  Sunrise,
  Swords,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  Warehouse,
  Zap,
} from 'lucide-react'
import {
  CAMPAIGN_ACCENT,
  CAMPAIGN_CHAPTERS,
  CAMPAIGN_LENGTH,
  campaignLocationAt,
  campaignProgress,
  chapterStage,
} from '../data/campaign'
import { FACTS } from '../data/facts'
import {
  DIFFICULTIES,
  DIFFICULTY_BY_ID,
  difficultyHint,
  difficultyName,
} from '../game/difficulty'
import {
  LOCATIONS,
  LOCATION_BY_ID,
  locationHint,
  locationName,
  locationTagline,
} from '../game/locations'
import type { Records } from '../game/types'
import { useI18n } from '../i18n'
import type { MatchSetup } from '../lib/progress'
import { LanguageSwitch } from './LanguageSwitch'

interface MainMenuProps {
  records: Records
  openedCount: number
  muted: boolean
  sparks: number
  setup: MatchSetup
  campaignStage: number
  campaignComplete: boolean
  onSetupChange: (setup: MatchSetup) => void
  onPlay: () => void
  onStory: () => void
  onCampaignContinue: () => void
  onEnergodex: () => void
  onShop: () => void
  onAchievements: () => void
  onToggleMute: () => void
}

const LOCATION_ICON = {
  apartment: House,
  basement: Warehouse,
  roof: RadioTower,
  circuit: CircuitBoard,
} as const

const DIFFICULTY_ACCENT = {
  easy: '#5eead4',
  normal: '#f2b84b',
  hard: '#fb7185',
} as const

function formatTime(totalSeconds: number): string {
  if (totalSeconds <= 0) return '—'
  const safe = Math.floor(totalSeconds)
  return `${Math.floor(safe / 60)}:${(safe % 60).toString().padStart(2, '0')}`
}

export function MainMenu({
  records,
  openedCount,
  muted,
  sparks,
  setup,
  campaignStage,
  campaignComplete,
  onSetupChange,
  onPlay,
  onStory,
  onCampaignContinue,
  onEnergodex,
  onShop,
  onAchievements,
  onToggleMute,
}: MainMenuProps) {
  const { t, lang } = useI18n()
  const stats = [
    { value: formatTime(records.bestTimeSec), label: t('bestTime'), Icon: Clock3 },
    { value: String(records.bestKills), label: t('bestKills'), Icon: Swords },
    { value: formatTime(records.bestEndlessSec), label: t('endlessRecord'), Icon: InfinityIcon },
    { value: `${openedCount}/${FACTS.length}`, label: t('inDex'), Icon: BookOpen },
  ]
  const locationDef = LOCATION_BY_ID[setup.location] ?? LOCATION_BY_ID.apartment
  const difficultyDef = DIFFICULTY_BY_ID[setup.difficulty] ?? DIFFICULTY_BY_ID.normal
  const progress = campaignProgress(campaignStage)
  const currentChapter = campaignLocationAt(campaignStage)
  const freePlay = setup.unlockAll
  // Глава открыта, если её номер не больше текущего рубежа маршрута,
  // либо если включён свободный режим — там доступно всё сразу.
  const canPickLocation = (id: (typeof LOCATIONS)[number]['id']) =>
    freePlay || chapterStage(id) <= progress + 1

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-60" />
      <div className="noise pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 py-5 sm:px-8 sm:py-7">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-ember-soft to-ember text-[#201603] shadow-[0_10px_30px_-10px_rgba(242,184,75,0.8)]">
              <Zap className="h-5 w-5 fill-current" aria-hidden />
            </div>
            <div>
              <div className="text-[13px] font-extrabold tracking-[0.24em] text-slate-100">
                {t('brandName')}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                {t('brandTagline')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-slate-400 sm:flex">
              <Clock3 className="h-3.5 w-3.5 text-ember" aria-hidden />
              {t('matchFiveMin')}
            </div>
            <button
              type="button"
              onClick={onShop}
              className="inline-flex items-center gap-1.5 rounded-full border border-ember/25 bg-ember/10 px-3 py-1.5 text-[11px] font-bold text-ember transition-colors hover:border-ember/45 hover:bg-ember/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              <span className="tabular-nums">{sparks.toLocaleString(lang === 'be' ? 'be-BY' : 'ru-RU')}</span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ember/70">
                {t('sparksLabel')}
              </span>
            </button>
            <LanguageSwitch />
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? t('soundOn') : t('soundOff')}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden />
              )}
            </button>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:py-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h1 className="text-[44px] leading-[0.95] font-black tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
              {t('headlinePre')} <span className="text-ember">{t('headlineAccent')}</span>
              <br />
              {t('headlinePost')}
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              {t('intro')}
            </p>

            <div className="mt-6">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                <ScrollText className="h-3.5 w-3.5 text-mint" aria-hidden />
                {t('playModeLabel')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onSetupChange({ ...setup, unlockAll: false, mode: 'classic' })
                  }
                  aria-pressed={!freePlay}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    !freePlay
                      ? 'border-mint/40 bg-mint/10 text-mint'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <ScrollText className="h-3.5 w-3.5" aria-hidden />
                  {t('playModeStory')}
                </button>
                <button
                  type="button"
                  onClick={() => onSetupChange({ ...setup, unlockAll: true })}
                  aria-pressed={freePlay}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    freePlay
                      ? 'border-violet-400/40 bg-violet-400/10 text-violet-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <Unlock className="h-3.5 w-3.5" aria-hidden />
                  {t('playModeFree')}
                </button>
              </div>
              <p className="mt-1.5 min-h-5 text-[10px] leading-relaxed text-slate-500">
                {freePlay ? t('playModeFreeHint') : t('playModeStoryHint')}
              </p>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                {t('modeLabel')}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetupChange({ ...setup, mode: 'classic' })}
                  aria-pressed={setup.mode === 'classic'}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    setup.mode === 'classic'
                      ? 'border-ember/40 bg-ember/10 text-ember'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <Swords className="h-3.5 w-3.5" aria-hidden />
                  {t('modeClassic')}
                </button>
                <button
                  type="button"
                  onClick={() => onSetupChange({ ...setup, mode: 'endless', unlockAll: true })}
                  aria-pressed={setup.mode === 'endless'}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    setup.mode === 'endless'
                      ? 'border-rose/40 bg-rose/10 text-rose-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <InfinityIcon className="h-3.5 w-3.5" aria-hidden />
                  {t('modeEndless')}
                </button>
                <button
                  type="button"
                  onClick={() => onSetupChange({ ...setup, mode: 'sandbox', unlockAll: true })}
                  aria-pressed={setup.mode === 'sandbox'}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    setup.mode === 'sandbox'
                      ? 'border-violet-400/40 bg-violet-400/10 text-violet-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                  {t('modeSandbox')}
                </button>
              </div>
              <p className="mt-1.5 min-h-5 text-[10px] leading-relaxed text-slate-500">
                {setup.mode === 'sandbox'
                  ? t('modeSandboxHint')
                  : setup.mode === 'endless'
                    ? t('modeEndlessHint')
                    : t('modeClassicHint')}
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <Gauge className="h-3.5 w-3.5 text-ember" aria-hidden />
                  {t('difficultyLabel')}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {DIFFICULTIES.map((def) => {
                    const active = def.id === setup.difficulty
                    const accent = DIFFICULTY_ACCENT[def.id]
                    return (
                      <button
                        key={def.id}
                        type="button"
                        onClick={() => onSetupChange({ ...setup, difficulty: def.id })}
                        aria-pressed={active}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                          active
                            ? 'text-slate-100'
                            : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                        }`}
                        style={
                          active
                            ? {
                                borderColor: `${accent}66`,
                                backgroundColor: `${accent}16`,
                                color: accent,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: accent }}
                        />
                        {difficultyName(def, lang)}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-1.5 min-h-5 text-[10px] leading-relaxed text-slate-500">
                  {difficultyHint(difficultyDef, lang)}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-mint" aria-hidden />
                  {t('locationLabel')}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {LOCATIONS.map((def) => {
                    const active = def.id === setup.location
                    const unlocked = canPickLocation(def.id)
                    const Icon = LOCATION_ICON[def.id]
                    return (
                      <button
                        key={def.id}
                        type="button"
                        disabled={!unlocked}
                        aria-pressed={active}
                        title={unlocked ? undefined : t('campaignLocked')}
                        onClick={() => {
                          if (!unlocked) return
                          onSetupChange({ ...setup, location: def.id })
                        }}
                        className={`relative flex flex-col items-center gap-1 rounded-xl border px-1.5 py-2 text-[10px] font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                          !unlocked
                            ? 'cursor-not-allowed border-white/[0.06] bg-white/[0.015] text-slate-600'
                            : active
                              ? 'border-mint/40 bg-mint/10 text-mint'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                        }`}
                      >
                        {!unlocked ? (
                          <Lock className="h-4 w-4" aria-hidden />
                        ) : (
                          <Icon className="h-4 w-4" aria-hidden />
                        )}
                        <span className="text-center">{locationName(def, lang)}</span>
                        {!unlocked && (
                          <span className="text-[8px] uppercase tracking-[0.12em] text-slate-600">
                            {t('campaignSubtitle', {
                              stage: Math.min(chapterStage(def.id), CAMPAIGN_LENGTH),
                              total: CAMPAIGN_LENGTH,
                            })}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-1.5 min-h-5 text-[10px] leading-relaxed text-slate-500">
                  {canPickLocation(locationDef.id)
                    ? locationHint(locationDef, lang)
                    : t('campaignLocked')}
                </p>
              </div>
            </div>

            {freePlay ? (
              <div className="mt-5 rounded-2xl border border-violet-400/20 bg-violet-400/[0.05] px-3.5 py-3">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300">
                  <Unlock className="h-3.5 w-3.5" aria-hidden />
                  {t('playModeFreePanelTitle')}
                </div>
                <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">
                  {t('playModeFreePanelText')}
                </p>
                <ol className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {CAMPAIGN_CHAPTERS.map((chapter) => {
                    const active = chapter.id === setup.location
                    const DefIcon = LOCATION_ICON[chapter.id]
                    return (
                      <li key={chapter.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSetupChange({ ...setup, location: chapter.id })}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                            active
                              ? 'border-violet-300/50 bg-violet-400/15 text-violet-100'
                              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                          }`}
                        >
                          <DefIcon className="h-3 w-3" aria-hidden />
                          {locationName(chapter.location, lang)}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <ScrollText className="h-3.5 w-3.5" style={{ color: CAMPAIGN_ACCENT }} aria-hidden />
                  {t('campaignLabel')}
                  <span className="text-slate-600">
                    {t('campaignProgress', { done: progress, total: CAMPAIGN_LENGTH })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCampaignContinue}
                  className="group inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                  style={{
                    borderColor: `${CAMPAIGN_ACCENT}44`,
                    backgroundColor: `${CAMPAIGN_ACCENT}12`,
                    color: CAMPAIGN_ACCENT,
                  }}
                >
                  {campaignComplete ? t('goNoChapter') : t('campaignContinue')}
                  <ChevronRight
                    className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </button>
              </div>
              <ol className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {CAMPAIGN_CHAPTERS.map((chapter, index) => {
                  const done = chapter.stage <= progress
                  const available = chapter.stage <= progress + 1
                  const isCurrent = chapter.id === currentChapter.id
                  const DefIcon = LOCATION_ICON[chapter.id]
                  return (
                    <li key={chapter.id} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!available}
                        title={available ? undefined : t('campaignLocked')}
                        onClick={() =>
                          onSetupChange({
                            ...setup,
                            location: chapter.id,
                            mode: setup.mode === 'sandbox' ? 'classic' : setup.mode,
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors ${
                          done
                            ? 'border-mint/25 bg-mint/[0.07] text-mint/90 hover:border-mint/40'
                            : available
                              ? isCurrent
                                ? 'border-ember/40 bg-ember/10 text-ember'
                                : 'border-ember/25 bg-ember/[0.06] text-ember/80 hover:border-ember/40'
                              : 'cursor-not-allowed border-white/[0.06] bg-white/[0.02] text-slate-600'
                        }`}
                      >
                        {done ? (
                          <Check className="h-3 w-3" aria-hidden />
                        ) : available ? (
                          <Zap className="h-3 w-3" aria-hidden />
                        ) : (
                          <Lock className="h-3 w-3" aria-hidden />
                        )}
                        <DefIcon className="h-3 w-3" aria-hidden />
                        {locationName(chapter.location, lang)}
                      </button>
                      {index < CAMPAIGN_CHAPTERS.length - 1 && (
                        <ChevronRight className="h-3 w-3 text-slate-700" aria-hidden />
                      )}
                    </li>
                  )
                })}
              </ol>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <motion.button
                type="button"
                onClick={onPlay}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="group inline-flex items-center justify-center gap-3 whitespace-nowrap rounded-2xl bg-ember px-6 py-4 text-[15px] font-bold text-[#1a1205] shadow-[0_18px_44px_-18px_rgba(242,184,75,0.75)] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden />
                {t('startMatch')}
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </motion.button>

              <motion.button
                type="button"
                onClick={onEnergodex}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.035] px-6 py-4 text-[15px] font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <BookOpen className="h-4 w-4 text-slate-400" aria-hidden />
                {t('energodex')}
              </motion.button>

              <motion.button
                type="button"
                onClick={onStory}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-4 text-[15px] font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <ScrollText className="h-4 w-4 text-slate-400" aria-hidden />
                {t('story')}
              </motion.button>

              <motion.button
                type="button"
                onClick={onShop}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl border border-ember/20 bg-ember/[0.06] px-5 py-4 text-[15px] font-semibold text-ember transition-colors hover:border-ember/40 hover:bg-ember/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <Sparkles className="h-4 w-4" aria-hidden />
                {t('shop')}
              </motion.button>

              <motion.button
                type="button"
                onClick={onAchievements}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-4 text-[15px] font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <Trophy className="h-4 w-4 text-slate-400" aria-hidden />
                {t('achievements')}
              </motion.button>
            </div>

            <div className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="border-l border-white/10 pl-3">
                  <div className="flex items-center gap-1.5">
                    <stat.Icon className="h-3.5 w-3.5 text-slate-500" aria-hidden />
                    <span className="text-lg font-bold tabular-nums text-slate-100">
                      {stat.value}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-4 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                {t('controlsMove')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-ember" aria-hidden />
                {t('controlsAuto')}
              </span>
              <span className="inline-flex items-center gap-1.5 sm:hidden">
                <Gamepad2 className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                {t('controlsTouch')}
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.08 }}
            className="relative hidden aspect-[4/5] w-full max-w-[420px] justify-self-center overflow-hidden rounded-[32px] border border-white/[0.08] bg-[#0a0f16] shadow-[0_48px_120px_-48px_rgba(0,0,0,0.95)] lg:block"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(94,234,212,0.14),transparent_48%),radial-gradient(circle_at_85%_2%,rgba(242,184,75,0.12),transparent_38%),linear-gradient(180deg,#0d141d,#090d13)]" />
            <div className="grid-faint absolute inset-0 opacity-70" />
            <div className="noise absolute inset-0" />

            <div className="relative flex items-center justify-between p-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                {locationName(locationDef, lang)}
              </div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-slate-600">
                {t('sector')}
              </div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative flex h-64 w-64 items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-white/[0.05]" />
                <div className="orb-pulse absolute inset-5 rounded-full border border-mint/15" />
                <div
                  className="orb-pulse absolute inset-14 rounded-full border border-mint/20"
                  style={{ animationDelay: '1.1s' }}
                />
                <div className="orb-orbit absolute inset-0">
                  <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-ember shadow-[0_0_14px_rgba(242,184,75,0.8)]" />
                </div>
                <div className="orb-orbit-reverse absolute inset-8">
                  <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-mint shadow-[0_0_12px_rgba(94,234,212,0.8)]" />
                </div>
                <div className="orb-float relative h-24 w-24 rounded-full bg-[radial-gradient(circle_at_34%_28%,#ffffff,#cffafe_28%,#67e8f9_58%,#0891b2_100%)] shadow-[0_0_70px_18px_rgba(34,211,238,0.28)]">
                  <div className="absolute left-5 top-4 h-4 w-3 -rotate-[24deg] rounded-full bg-white/80 blur-[1px]" />
                </div>
              </div>
            </div>

            <div className="absolute left-5 top-20 w-36 rounded-2xl border border-white/10 bg-black/25 p-3 backdrop-blur-md">
              <div className="flex items-center justify-between text-[8px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <BatteryCharging className="h-2.5 w-2.5 text-mint" aria-hidden />
                  {t('charge')}
                </span>
                <span className="text-mint">100%</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-full rounded-full bg-gradient-to-r from-mint to-sky-400" />
              </div>
            </div>

            <div className="absolute bottom-24 right-5 rounded-2xl border border-white/10 bg-black/25 px-3.5 py-2.5 text-right backdrop-blur-md">
              <div className="flex items-center justify-end gap-1.5">
                <Sunrise className="h-3.5 w-3.5 text-ember" aria-hidden />
                <span className="text-lg font-bold tabular-nums text-slate-100">5:00</span>
              </div>
              <div className="text-[8px] uppercase tracking-[0.18em] text-slate-500">
                {t('untilDawn')}
              </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 border-t border-white/[0.06] bg-black/25 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-100">
                  {locationName(locationDef, lang)}
                </div>
                <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {difficultyName(difficultyDef, lang)}
                </div>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                {locationTagline(locationDef, lang)}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
