import { Languages } from 'lucide-react'
import { useI18n } from '../i18n'
import type { Lang } from '../i18n/ui'

const LANGS: Lang[] = ['ru', 'be']

/** Компактный переключатель RU/BE. */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('language')}
      className={`inline-flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.035] p-0.5 ${className}`}
    >
      <Languages className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-slate-500" aria-hidden />
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ember ${
            lang === code
              ? 'bg-ember text-[#1a1205]'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          {code === 'ru' ? t('languageRu') : t('languageBe')}
        </button>
      ))}
    </div>
  )
}
