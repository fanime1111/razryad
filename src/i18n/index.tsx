// Язык интерфейса: RU/BE, выбор сохраняется в localStorage.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { readStorage, writeStorage } from '../lib/storage'
import { BE, RU } from './ui'
import type { Lang, Translation, UiKey } from './ui'

export type { Lang } from './ui'

const LANG_KEY = 'razryad_lang_v1'
const DICTS: Record<Lang, Translation> = { ru: RU, be: BE }

interface I18nValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: UiKey, vars?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nValue | null>(null)

function loadLang(): Lang {
  return readStorage<string>(LANG_KEY, 'ru') === 'be' ? 'be' : 'ru'
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = lang === 'be' ? 'РАЗРАД — Энергамарафон' : 'РАЗРЯД — Энергомарафон'
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    writeStorage(LANG_KEY, next)
  }, [])

  const t = useCallback(
    (key: UiKey, vars?: Record<string, string | number>) =>
      interpolate(DICTS[lang][key] ?? DICTS.ru[key], vars),
    [lang],
  )

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n должен использоваться внутри LanguageProvider')
  return value
}
