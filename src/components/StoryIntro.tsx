import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, SkipForward, Zap } from 'lucide-react'
import { drawSprite } from '../game/sprites'
import { sound } from '../game/sound'
import { useI18n } from '../i18n'

type Speaker = 'razryad' | 'voice'

interface StoryScene {
  speaker: Speaker
  text: string
  textBe: string
}

interface StoryIntroProps {
  onFinish: () => void
}

const ACCENT: Record<Speaker, string> = {
  razryad: '#5eead4',
  voice: '#f2b84b',
}

const SPEAKER: Record<Speaker, { ru: string; be: string }> = {
  razryad: { ru: 'Разряд', be: 'Разрад' },
  voice: { ru: 'Голос в темноте', be: 'Голас у цемры' },
}

const SCENES: StoryScene[] = [
  {
    speaker: 'razryad',
    text: 'Полночь. В старой проводке щёлкнуло — и я открыл глаза. Точнее, зажёгся. Шаровая молния размером с лампочку, с характером и без инструкции.',
    textBe: 'Поўнач. У старой праводцы пстрыкнула — і я расплюшчыў вочы. Дакладней, загарэўся. Шаравая маланка памерам з лямпачку, з характарам і без інструкцыі.',
  },
  {
    speaker: 'voice',
    text: 'Не дёргайся. Свет в доме гаснет, а ты — последняя искра, которая ещё держится.',
    textBe: 'Не тузайся. Святло ў доме гасне, а ты — апошняя іскра, якая яшчэ трымаецца.',
  },
  {
    speaker: 'razryad',
    text: 'Кто здесь? Я тебя не вижу. Только чёрный силуэт в темноте — и голос, будто из старого счётчика.',
    textBe: 'Хто тут? Я цябе не бачу. Толькі чорны сілуэт у цемры — і голас, быццам са старога лічыльніка.',
  },
  {
    speaker: 'voice',
    text: 'Меня и не нужно видеть. Я тот, кто считает. Каждый забытый прибор тянет ток из розетки: зарядки, спящие экраны, открытый холодильник.',
    textBe: 'Мяне і не трэба бачыць. Я той, хто лічыць. Кожны забыты прыбор цягне ток з разеткі: зарадкі, спячыя экраны, адчынены халадзільнік.',
  },
  {
    speaker: 'razryad',
    text: 'И к утру от дома останется тёмная коробка. А у меня нет ни рук, ни плана — только заряд.',
    textBe: 'І да раніцы ад дома застанецца цёмная скрынка. А ў мяне няма ні рук, ні плана — толькі зарад.',
  },
  {
    speaker: 'voice',
    text: 'Зато у тебя есть искры. Беги, бейся, отключай лишнее. Пять минут до рассвета — и дом снова вспыхнет.',
    textBe: 'Зато ў цябе ёсць іскры. Бяжы, біся, адключай лішняе. Пяць хвілін да світання — і дом зноў успыхне.',
  },
  {
    speaker: 'razryad',
    text: 'Пять минут. Не самый плохой контракт. Не отставай, голос, — расскажешь, когда всё пойдёт не по плану.',
    textBe: 'Пяць хвілін. Не самы дрэнны кантракт. Не адставай, голас, — раскажаш, калі ўсё пойдзе не па плане.',
  },
]

function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const size = 280
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)
    drawSprite(ctx, 'player', size / 2, size / 2, size * 0.62)
  }, [])

  return <canvas ref={ref} className="h-full w-full [image-rendering:pixelated]" />
}

function BlackFigure() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" role="img" aria-label="Тёмный силуэт">
      <defs>
        <radialGradient id="figureGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#f2b84b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#f2b84b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="56" r="46" fill="url(#figureGlow)" />

      <path
        d="M60 20 C45 20 34 32 34 47 C34 58 40 66 48 70 C30 77 18 93 16 118 L104 118 C102 93 90 77 72 70 C80 66 86 58 86 47 C86 32 75 20 60 20 Z"
        fill="#05080c"
      />

      <path
        d="M36 45 C36 31 46 22 60 22 C74 22 84 31 84 45"
        stroke="#f2b84b"
        strokeOpacity="0.16"
        strokeWidth="0.8"
        fill="none"
      />
      <path
        d="M22 116 C26 96 40 84 60 82 C80 84 94 96 98 116"
        stroke="#f2b84b"
        strokeOpacity="0.12"
        strokeWidth="0.8"
        fill="none"
      />
    </svg>
  )
}

export function StoryIntro({ onFinish }: StoryIntroProps) {
  const { lang, t } = useI18n()
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(0)

  const scene = SCENES[index]
  const fullText = lang === 'be' ? scene.textBe : scene.text
  const speaker = SPEAKER[scene.speaker][lang]
  const accent = ACCENT[scene.speaker]

  useEffect(() => {
    setShown(0)
  }, [index, lang])

  useEffect(() => {
    if (shown >= fullText.length) return
    const timer = window.setTimeout(() => setShown((value) => value + 1), 22)
    return () => window.clearTimeout(timer)
  }, [shown, fullText])

  const advance = useCallback(() => {
    if (shown < fullText.length) {
      setShown(fullText.length)
      return
    }
    sound.click()
    if (index < SCENES.length - 1) {
      setIndex(index + 1)
    } else {
      onFinish()
    }
  }, [shown, fullText, index, onFinish])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowRight') {
        event.preventDefault()
        advance()
      } else if (event.key === 'Escape') {
        onFinish()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance, onFinish])

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-y-auto bg-ink px-4 py-6 sm:px-6">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-50" />
      <div className="noise pointer-events-none absolute inset-0" />

      <div className="relative z-10 w-full max-w-4xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            <Zap className="h-3.5 w-3.5 text-ember" aria-hidden />
            {t('story')}
          </div>
          <button
            type="button"
            onClick={onFinish}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <SkipForward className="h-3 w-3" aria-hidden />
            {t('storySkip')}
          </button>
        </div>

        <div className="grid overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0a0f16]/95 shadow-[0_48px_120px_-48px_rgba(0,0,0,0.95)] lg:grid-cols-[0.85fr_1.15fr]">
          <div
            className="relative flex min-h-[250px] items-center justify-center overflow-hidden p-6 lg:min-h-[440px]"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${accent}22, transparent 62%), linear-gradient(180deg,#0c131c,#080c12)`,
            }}
          >
            <div className="grid-faint absolute inset-0 opacity-40" />
            <motion.div
              className="absolute h-64 w-64 rounded-full border sm:h-80 sm:w-80"
              style={{ borderColor: `${accent}1f` }}
              animate={{ opacity: scene.speaker === 'voice' ? [0.35, 0.7, 0.35] : 0.16 }}
              transition={
                scene.speaker === 'voice'
                  ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.4 }
              }
            />
            <div
              className="absolute h-48 w-48 rounded-full border sm:h-60 sm:w-60"
              style={{ borderColor: `${accent}33` }}
            />
            <motion.div
              key={`${index}-${scene.speaker}`}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="relative h-52 w-52 sm:h-64 sm:w-64"
            >
              {scene.speaker === 'razryad' ? <Portrait /> : <BlackFigure />}
            </motion.div>
            <div
              className="absolute bottom-4 left-4 rounded-full border bg-black/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur"
              style={{ borderColor: `${accent}44`, color: accent }}
            >
              {speaker}
            </div>
          </div>

          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-[0.18em]">
              <span style={{ color: accent }}>{speaker}</span>
              <span className="text-slate-600">
                {index + 1} / {SCENES.length}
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
              <p className="min-h-[8rem] text-[15px] leading-relaxed text-slate-300 sm:min-h-[9rem] sm:text-base">
                {fullText.slice(0, shown)}
                {shown < fullText.length && (
                  <span className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-mint align-middle" />
                )}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {SCENES.map((item, dot) => (
                  <span
                    key={`${item.speaker}-${dot}`}
                    className={`h-1.5 rounded-full transition-all ${
                      dot === index ? 'w-5 bg-ember' : 'w-1.5 bg-white/15'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={advance}
                className="group inline-flex items-center gap-2 rounded-xl bg-ember px-5 py-2.5 text-[13px] font-bold text-[#1a1205] shadow-[0_14px_34px_-16px_rgba(242,184,75,0.75)] transition-colors hover:bg-ember-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                {index === SCENES.length - 1 ? t('storyStart') : t('storyNext')}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
