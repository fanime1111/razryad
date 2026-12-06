import { motion } from 'framer-motion'
import { ArrowLeft, Check, Lock, Sparkles, Zap } from 'lucide-react'
import { SKINS } from '../data/skins'
import { useI18n } from '../i18n'
import { LanguageSwitch } from './LanguageSwitch'

interface ShopProps {
  sparks: number
  owned: string[]
  active: string
  onBuy: (skinId: string) => void
  onEquip: (skinId: string) => void
  onBack: () => void
}

export function Shop({ sparks, owned, active, onBuy, onEquip, onBack }: ShopProps) {
  const { lang, t } = useI18n()

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <div className="app-bg pointer-events-none absolute inset-0" />
      <div className="grid-faint pointer-events-none absolute inset-0 opacity-50" />
      <div className="noise pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-2 text-[12px] font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            {t('shopBack')}
          </button>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-ember/25 bg-ember/10 px-3.5 py-1.5 text-sm font-bold text-ember">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {sparks.toLocaleString(lang === 'be' ? 'be-BY' : 'ru-RU')}
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ember/70">
                {t('shopBalance')}
              </span>
            </div>
            <LanguageSwitch />
          </div>
        </div>

        <header className="mt-7 max-w-xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
            <Zap className="h-3 w-3 text-ember" aria-hidden />
            {t('shop')}
          </div>
          <h1 className="mt-3 text-3xl font-black tracking-[-0.03em] text-white sm:text-4xl">
            {t('shopTitle')}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{t('shopSubtitle')}</p>
        </header>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SKINS.map((skin, index) => {
            const isOwned = owned.includes(skin.id)
            const isActive = active === skin.id
            const canBuy = sparks >= skin.price
            return (
              <motion.div
                key={skin.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04, duration: 0.28 }}
                className={`relative overflow-hidden rounded-2xl border p-4 ${
                  isActive
                    ? 'border-ember/45 bg-ember/[0.07]'
                    : 'border-white/[0.08] bg-white/[0.025]'
                }`}
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl"
                  style={{ backgroundColor: `${skin.accent}22` }}
                />
                <div className="relative flex items-start justify-between">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-full"
                    style={{
                      background: `radial-gradient(circle at 34% 28%, #ffffff, ${skin.accent} 58%, ${skin.aura[2]} 100%)`,
                      boxShadow: `0 0 34px 8px ${skin.glow.replace('0.65', '0.28').replace('0.7', '0.3')}`,
                      filter: skin.filter,
                    }}
                  >
                    <span className="h-9 w-9 rounded-full bg-white/80 blur-[1px]" />
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-ember/35 bg-ember/15 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ember">
                      <Check className="h-2.5 w-2.5" aria-hidden />
                      {t('shopEquipped')}
                    </span>
                  )}
                  {!isActive && isOwned && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-mint/30 bg-mint/10 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-mint">
                      {t('shopOwned')}
                    </span>
                  )}
                </div>

                <h2 className="relative mt-4 text-sm font-bold text-slate-100">
                  {lang === 'be' ? skin.nameBe : skin.name}
                </h2>

                <div className="relative mt-3">
                  {isActive ? (
                    <div className="rounded-xl border border-ember/25 bg-ember/10 px-3 py-2 text-center text-[11px] font-semibold text-ember">
                      {t('shopEquipped')}
                    </div>
                  ) : isOwned ? (
                    <button
                      type="button"
                      onClick={() => onEquip(skin.id)}
                      className="w-full rounded-xl border border-mint/30 bg-mint/10 px-3 py-2 text-[11px] font-bold text-mint transition-colors hover:border-mint/50 hover:bg-mint/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                    >
                      {t('shopEquip')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBuy(skin.id)}
                      disabled={!canBuy}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                        canBuy
                          ? 'bg-ember text-[#1a1205] hover:bg-ember-soft'
                          : 'cursor-not-allowed border border-white/10 bg-white/[0.03] text-slate-500'
                      }`}
                    >
                      {canBuy ? (
                        <Sparkles className="h-3 w-3" aria-hidden />
                      ) : (
                        <Lock className="h-3 w-3" aria-hidden />
                      )}
                      {canBuy ? t('shopBuy') : t('shopNotEnough')}
                      <span className={canBuy ? 'text-[#1a1205]/70' : 'text-slate-600'}>
                        {skin.price}
                      </span>
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        <p className="mt-6 text-center text-[11px] text-slate-500">{t('shopEarnHint')}</p>
      </div>
    </div>
  )
}
