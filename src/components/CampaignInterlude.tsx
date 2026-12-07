import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Lock,
  MapPin,
  SkipForward,
  Sparkles,
  Zap,
} from 'lucide-react'
import {
  CAMPAIGN_ACCENT,
  CAMPAIGN_CHAPTERS,
  campaignProgress,
  nextChapterAfter,
} from '../data/campaign'
import type { StoryScene } from '../data/campaign'
import { LOCATION_BY_ID, locationName } from '../game/locations'
import type { LocationId } from '../game/locations'
import { drawSprite } from '../game/sprites'
import { sound } from '../game/sound'
import { useI18n } from '../i18n'

export type InterludeMode = 'ending' | 'opening'

interface CampaignInterludeProps {
  scene: StoryScene
  mode: InterludeMode
  /** Текущий рубеж маршрута после этой сцены (для карточки итогов). */
  routeStage: number
  /** Маршрут пройден целиком. */
  routeComplete: boolean
  location: LocationId
  onFinish: () => void
  onLocations: () => void
}

function HeroSprite({ location }: { location: LocationId }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const size = 320
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)
    drawSprite(ctx, 'player', size / 2, size / 2, size * 0.58)
  }, [location])

  return (
    <canvas
      ref={ref}
      className="h-36 w-36 [image-rendering:pixelated] sm:h-48 sm:w-48"
      aria-hidden
    />
  )
}

function RouteMap({ routeStage }: { routeStage: number }) {
  const { lang } = useI18n()
  const progress = campaignProgress(routeStage)

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {CAMPAIGN_CHAPTERS.map((chapter) => {
        const done = chapter.stage <= progress
        const available = chapter.stage <= progress + 1
        return (
          <span
            key={chapter.id}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold ${
              done
                ? 'border-mint/30 bg-mint/10 text-mint'
                : available
                  ? 'border-ember/40 bg-ember/10 text-ember'
                  : 'border-white/10 bg-white/[0.03] text-slate-500'
            }`}
          >
            {done ? (
              <Check className="h-3 w-3" aria-hidden />
            ) : available ? (
              <Zap className="h-3 w-3" aria-hidden />
            ) : (
              <Lock className="h-3 w-3" aria-hidden />
            )}
            {locationName(chapter.location, lang)}
          </span>
        )
      })}
    </div>
  )
}

function EndCard({
  location,
  routeStage,
  complete,
  onFinish,
  onLocations,
}: {
  location: LocationId
  routeStage: number
  complete: boolean
  onFinish: () => void
  onLocations: () => void
}) {
  const { lang, t } = useI18n()
  const next = nextChapterAfter(location)
  const progress = campaignProgress(routeStage)

  return (
    <div className="flex h-full flex-col justify-center gap-4">
      <div>
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em]"
          style={{ borderColor: `${CAMPAIGN_ACCENT}55`, color: CAMPAIGN_ACCENT }}
        >
          <Sparkles className="h-3 w-3" aria-hidden />
          {complete
            ? lang === 'be'
              ? 'Маршрут пройдзены'
              : 'Маршрут пройден'
            : lang === 'be'
              ? 'Новая глава адкрыта'
              : 'Новая глава открыта'}
        </div>

        <h2 className="mt-3 text-2xl font-black tracking-[-0.02em] text-white sm:text-3xl">
          {t('campaignEndTitle')}
        </h2>

        <div className="mt-3">
          <RouteMap routeStage={routeStage} />
        </div>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
          {complete
            ? lang === 'be'
              ? 'Маршрут пройдзены. Цяпер можна пачаць зноў з кватэры — ці зайсці ў любы эпізод.'
              : 'Маршрут пройден. Теперь можно начать заново с квартиры — или зайти в любой эпизод.'
            : next
              ? progress < next.stage
                ? lang === 'be'
                  ? `Адкрыта лакацыя «${next.location.nameBe}». Далей — наступная глава.`
                  : `Открыта локация «${next.location.name}». Дальше — следующая глава.`
                : lang === 'be'
                  ? 'Глава пройдзена. Можна працягнуць маршрут або перайграць эпізод.'
                  : 'Глава пройдена. Можно продолжить маршрут или переиграть эпизод.'
              : t('campaignEndHint')}
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-ember px-5 py-3 text-sm font-bold text-[#1a1205] shadow-[0_14px_34px_-16px_rgba(242,184,75,0.75)] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          {complete ? t('campaignBack') : t('campaignContinue')}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onLocations}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-xs font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <MapPin className="h-3.5 w-3.5" aria-hidden />
          {t('campaignLocations')}
        </button>
      </div>
    </div>
  )
}

export function CampaignInterlude({
  scene,
  mode,
  routeStage,
  routeComplete,
  location,
  onFinish,
  onLocations,
}: CampaignInterludeProps) {
  const { lang, t } = useI18n()
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(0)

  const lines = scene.lines
  const lastLine = lines.length - 1
  const line = lines[Math.min(index, lastLine)]
  const fullText = lang === 'be' ? line.textBe : line.text
  const showEndCard = mode === 'ending' && index > lastLine

  useEffect(() => {
    setShown(0)
  }, [index, lang])

  useEffect(() => {
    if (showEndCard || shown >= fullText.length) return
    const timer = window.setTimeout(() => setShown((value) => value + 1), 20)
    return () => window.clearTimeout(timer)
  }, [shown, fullText, showEndCard])

  const advance = useCallback(() => {
    sound.click()
    if (showEndCard) {
      onFinish()
      return
    }
    if (shown < fullText.length) {
      setShown(fullText.length)
      return
    }
    if (index < lastLine) {
      setIndex(index + 1)
      return
    }
    // Вступление завершается сразу, финал главы уходит на карточку итогов.
    if (mode === 'opening') onFinish()
    else setIndex(index + 1)
  }, [showEndCard, shown, fullText.length, index, lastLine, mode, onFinish])

  const jumpToEnd = useCallback(() => {
    sound.click()
    if (mode === 'opening') {
      onFinish()
      return
    }
    setIndex(lines.length)
  }, [mode, lines.length, onFinish])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowRight') {
        event.preventDefault()
        advance()
      } else if (event.key === 'Escape') {
        event.preventDefault()
        mode === 'opening' ? onFinish() : jumpToEnd()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance, jumpToEnd, mode, onFinish])

  const accent = showEndCard ? CAMPAIGN_ACCENT : line.accent
  const locationDef = LOCATION_BY_ID[location] ?? LOCATION_BY_ID.apartment

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto bg-ink px-4 py-6 sm:px-6">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-50" />
      <div className="noise pointer-events-none absolute inset-0" />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px]"
        style={{ background: `${accent}14` }}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-4xl"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: accent }}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            {lang === 'be' ? scene.captionBe : scene.caption}
          </div>
          <button
            type="button"
            onClick={jumpToEnd}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <SkipForward className="h-3 w-3" aria-hidden />
            {t('storySkip')}
          </button>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0a0f16]/95 shadow-[0_48px_120px_-48px_rgba(0,0,0,0.95)]">
          <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
            <div
              className="relative flex min-h-[220px] items-center justify-center overflow-hidden p-6 lg:min-h-[420px]"
              style={{
                background: `radial-gradient(circle at 50% 44%, ${accent}22, transparent 62%), linear-gradient(180deg,#0c131c,#080c12)`,
              }}
            >
              <div className="grid-faint absolute inset-0 opacity-40" />
              <motion.div
                className="absolute h-56 w-56 rounded-full border sm:h-72 sm:w-72"
                style={{ borderColor: `${accent}22` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                key={showEndCard ? 'end' : `${index}-${line.speaker}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="relative flex flex-col items-center gap-3"
              >
                <HeroSprite location={location} />
                <div className="rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400 backdrop-blur">
                  {lang === 'be' ? 'Разрад' : 'Разряд'}
                </div>
              </motion.div>
              <div
                className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border bg-black/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur"
                style={{ borderColor: `${accent}44`, color: accent }}
              >
                <MapPin className="h-3 w-3" aria-hidden />
                {locationName(locationDef, lang)}
              </div>
            </div>

            <div className="flex flex-col p-5 sm:p-7">
              <AnimatePresence mode="wait">
                {showEndCard ? (
                  <motion.div
                    key="end"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-1"
                  >
                    <EndCard
                      location={location}
                      routeStage={routeStage}
                      complete={routeComplete}
                      onFinish={onFinish}
                      onLocations={onLocations}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="dialog"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-1 flex-col"
                  >
                    <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.2em]">
                      <span style={{ color: accent }}>{line.speaker}</span>
                      <span className="tabular-nums text-slate-600">
                        {index + 1} / {lines.length}
                      </span>
                    </div>

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={advance}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') advance()
                      }}
                      className="mt-4 flex-1 cursor-pointer select-none focus-visible:outline-none"
                    >
                      <p className="min-h-[7rem] text-[15px] leading-relaxed text-slate-300 sm:min-h-[8rem] sm:text-base">
                        {fullText.slice(0, shown)}
                        {shown < fullText.length && (
                          <span className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-mint align-middle" />
                        )}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {lines.map((item, dot) => (
                          <span
                            key={`${item.speaker}-${dot}`}
                            className={`h-1.5 rounded-full transition-all ${
                              dot === index ? 'w-5 bg-ember' : 'w-1.5 bg-white/15'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={jumpToEnd}
                          aria-label={t('campaignSkipToEnd')}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100"
                        >
                          <SkipForward className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={advance}
                          className="group inline-flex items-center gap-2 rounded-xl bg-ember px-5 py-2.5 text-[13px] font-bold text-[#1a1205] shadow-[0_14px_34px_-16px_rgba(242,184,75,0.75)] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                        >
                          {index === lastLine && mode === 'opening'
                            ? t('storyStart')
                            : index === lastLine
                              ? t('campaignFinale')
                              : t('storyNext')}
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                          />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" aria-hidden />
            {lang === 'be' ? 'Прабел / Esc — далей' : 'Пробел / Esc — дальше'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-3 w-3" aria-hidden />
            {mode === 'ending'
              ? lang === 'be'
                ? 'Канец главы'
                : 'Финал главы'
              : lang === 'be'
                ? 'Пачатак главы'
                : 'Начало главы'}
          </span>
        </div>
      </motion.div>
    </div>
  )
}
