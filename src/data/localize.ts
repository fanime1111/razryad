// Локализация контента: данные хранят RU-базу и необязательный BE-перевод.

import type { Lang } from '../i18n/ui'
import type { Dilemma, EnemyDef, FactEntry, UpgradeDef } from '../game/types'

export function factContent(fact: FactEntry, lang: Lang) {
  const be = lang === 'be'
  return {
    title: be ? (fact.titleBe ?? fact.title) : fact.title,
    text: be ? (fact.textBe ?? fact.text) : fact.text,
    tip: be ? (fact.tipBe ?? fact.tip) : fact.tip,
  }
}

export function upgradeName(def: UpgradeDef, lang: Lang): string {
  return lang === 'be' ? (def.nameBe ?? def.name) : def.name
}

export function upgradeDescription(def: UpgradeDef, level: number, lang: Lang): string {
  if (lang === 'be' && def.descriptionBe) return def.descriptionBe(level)
  return def.description(level)
}

export function upgradeFact(def: UpgradeDef, lang: Lang): string {
  return lang === 'be' ? (def.factBe ?? def.fact) : def.fact
}

export function enemyName(def: EnemyDef, lang: Lang): string {
  return lang === 'be' ? (def.nameBe ?? def.name) : def.name
}

/** Возвращает копию дилеммы с текстом на выбранном языке. */
export function localizeDilemma(source: Dilemma, lang: Lang): Dilemma {
  const be = lang === 'be'
  return {
    id: source.id,
    situation: be ? (source.situationBe ?? source.situation) : source.situation,
    explanation: be ? (source.explanationBe ?? source.explanation) : source.explanation,
    factId: source.factId,
    options: [
      {
        text: be ? (source.options[0].textBe ?? source.options[0].text) : source.options[0].text,
        correct: source.options[0].correct,
      },
      {
        text: be ? (source.options[1].textBe ?? source.options[1].text) : source.options[1].text,
        correct: source.options[1].correct,
      },
    ],
  }
}
