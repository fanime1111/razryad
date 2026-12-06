// Локации матча: свой фон, декор, набор волн и врагов.
// Данные лежат рядом, чтобы меню и движок читали один источник правды.

import type { WaveDef } from '../game/types'

export type LocationId = 'apartment' | 'basement' | 'roof' | 'circuit'

export type GroundStyle = 'planks' | 'concrete' | 'roof' | 'circuit'

export type PropKind =
  | 'rug'
  | 'papers'
  | 'box'
  | 'socket'
  | 'cable'
  | 'toolbox'
  | 'crate'
  | 'pipe'
  | 'puddle'
  | 'barrel'
  | 'pallet'
  | 'vent'
  | 'antenna'
  | 'chip'
  | 'capacitor'
  | 'resistor'
  | 'connector'
  | 'drain'
  | 'lamp'

export interface LocationTheme {
  style: GroundStyle
  base: string
  slabA: string
  slabB: string
  seam: string
  grain: string
  decor: {
    cableA: string
    cableB: string
    speckA: string
    speckB: string
    glowA: string
    glowB: string
  }
  prop: {
    wood: string
    woodLight: string
    metal: string
    metalLight: string
    fabric: string
    fabricLight: string
    dark: string
    glow: string
  }
  props: PropKind[]
}

export interface LocationDef {
  id: LocationId
  name: string
  nameBe: string
  tagline: string
  taglineBe: string
  enemiesHint: string
  enemiesHintBe: string
  waves: WaveDef[]
  theme: LocationTheme
}

const APARTMENT_WAVES: WaveDef[] = [
  { startSec: 0, endSec: 45, types: ['charger'], spawnRate: 1.25, eliteChance: 0 },
  {
    startSec: 45,
    endSec: 90,
    types: ['charger', 'incandescent'],
    spawnRate: 1.5,
    eliteChance: 0,
  },
  {
    startSec: 90,
    endSec: 135,
    types: ['charger', 'incandescent', 'standby_tv'],
    spawnRate: 2,
    eliteChance: 0.01,
  },
  {
    startSec: 135,
    endSec: 180,
    types: ['charger', 'incandescent', 'standby_tv', 'kettle_scale'],
    spawnRate: 2.5,
    eliteChance: 0.02,
  },
  {
    startSec: 180,
    endSec: 240,
    types: ['charger', 'incandescent', 'standby_tv', 'kettle_scale', 'open_fridge'],
    spawnRate: 3.2,
    eliteChance: 0.06,
  },
  {
    startSec: 240,
    endSec: Number.POSITIVE_INFINITY,
    types: ['charger', 'incandescent', 'standby_tv', 'kettle_scale', 'open_fridge'],
    spawnRate: 3.5,
    eliteChance: 0.08,
  },
]

const BASEMENT_WAVES: WaveDef[] = [
  {
    startSec: 0,
    endSec: 45,
    types: ['charger', 'old_cable'],
    spawnRate: 1.7,
    eliteChance: 0,
  },
  {
    startSec: 45,
    endSec: 90,
    types: ['charger', 'old_cable', 'incandescent'],
    spawnRate: 2,
    eliteChance: 0.01,
  },
  {
    startSec: 90,
    endSec: 135,
    types: ['old_cable', 'incandescent', 'kettle_scale'],
    spawnRate: 2.4,
    eliteChance: 0.02,
  },
  {
    startSec: 135,
    endSec: 180,
    types: ['old_cable', 'kettle_scale', 'boiler', 'standby_tv'],
    spawnRate: 2.7,
    eliteChance: 0.04,
  },
  {
    startSec: 180,
    endSec: 240,
    types: ['old_cable', 'boiler', 'kettle_scale', 'open_fridge'],
    spawnRate: 3.1,
    eliteChance: 0.07,
  },
  {
    startSec: 240,
    endSec: Number.POSITIVE_INFINITY,
    types: ['old_cable', 'boiler', 'kettle_scale', 'open_fridge', 'standby_tv'],
    spawnRate: 3.6,
    eliteChance: 0.09,
  },
]

const ROOF_WAVES: WaveDef[] = [
  {
    startSec: 0,
    endSec: 45,
    types: ['charger', 'transformer'],
    spawnRate: 1.4,
    eliteChance: 0,
  },
  {
    startSec: 45,
    endSec: 90,
    types: ['charger', 'transformer', 'standby_tv'],
    spawnRate: 1.8,
    eliteChance: 0.01,
  },
  {
    startSec: 90,
    endSec: 135,
    types: ['transformer', 'incandescent', 'standby_tv'],
    spawnRate: 2.2,
    eliteChance: 0.02,
  },
  {
    startSec: 135,
    endSec: 180,
    types: ['transformer', 'incandescent', 'kettle_scale', 'old_cable'],
    spawnRate: 2.6,
    eliteChance: 0.04,
  },
  {
    startSec: 180,
    endSec: 240,
    types: ['transformer', 'kettle_scale', 'open_fridge', 'standby_tv'],
    spawnRate: 3,
    eliteChance: 0.07,
  },
  {
    startSec: 240,
    endSec: Number.POSITIVE_INFINITY,
    types: ['transformer', 'kettle_scale', 'open_fridge', 'standby_tv', 'old_cable'],
    spawnRate: 3.5,
    eliteChance: 0.09,
  },
]

const CIRCUIT_WAVES: WaveDef[] = [
  {
    startSec: 0,
    endSec: 45,
    types: ['charger', 'old_cable'],
    spawnRate: 1.5,
    eliteChance: 0,
  },
  {
    startSec: 45,
    endSec: 90,
    types: ['old_cable', 'transformer'],
    spawnRate: 1.9,
    eliteChance: 0.01,
  },
  {
    startSec: 90,
    endSec: 135,
    types: ['old_cable', 'transformer', 'standby_tv'],
    spawnRate: 2.3,
    eliteChance: 0.02,
  },
  {
    startSec: 135,
    endSec: 180,
    types: ['transformer', 'standby_tv', 'incandescent', 'charger'],
    spawnRate: 2.7,
    eliteChance: 0.04,
  },
  {
    startSec: 180,
    endSec: 240,
    types: ['transformer', 'standby_tv', 'incandescent', 'old_cable'],
    spawnRate: 3.1,
    eliteChance: 0.07,
  },
  {
    startSec: 240,
    endSec: Number.POSITIVE_INFINITY,
    types: ['transformer', 'standby_tv', 'incandescent', 'old_cable', 'kettle_scale'],
    spawnRate: 3.6,
    eliteChance: 0.09,
  },
]

export const LOCATIONS: LocationDef[] = [
  {
    id: 'apartment',
    name: 'Ночная квартира',
    nameBe: 'Начная кватэра',
    tagline: 'Скрипучий паркет, забытые зарядки и техника в режиме ожидания.',
    taglineBe: 'Скрыпучы паркет, забытыя зарадкі і тэхніка ў рэжыме чакання.',
    enemiesHint: 'Зарядки, лампы, телевизоры и холодильник',
    enemiesHintBe: 'Зарадкі, лямпы, тэлевізары і халадзільнік',
    waves: APARTMENT_WAVES,
    theme: {
      style: 'planks',
      base: '#1c150f',
      slabA: '#3b2b1d',
      slabB: '#342619',
      seam: '#120c07',
      grain: '#241a11',
      decor: {
        cableA: 'rgba(92, 70, 46, 0.6)',
        cableB: 'rgba(24, 17, 11, 0.72)',
        speckA: 'rgba(140, 108, 70, 0.32)',
        speckB: 'rgba(8, 5, 3, 0.5)',
        glowA: 'rgba(242, 184, 75, 0.28)',
        glowB: 'rgba(94, 234, 212, 0.2)',
      },
      prop: {
        wood: '#5a4227',
        woodLight: '#7d5c35',
        metal: '#4a5563',
        metalLight: '#96a3b3',
        fabric: '#5a2f3a',
        fabricLight: '#8a4a58',
        dark: '#0a0704',
        glow: 'rgba(242, 184, 75, 0.45)',
      },
      props: ['rug', 'lamp', 'papers', 'box', 'socket', 'cable', 'toolbox'],
    },
  },
  {
    id: 'basement',
    name: 'Подвал',
    nameBe: 'Склеп',
    tagline: 'Сырой бетон, трубы и кабели под напряжением. Здесь пахнет озоном.',
    taglineBe: 'Вільготны бетон, трубы і кабелі пад напругай. Тут пахне азонам.',
    enemiesHint: 'Оголённые кабели, бойлер, чайники и зарядки',
    enemiesHintBe: 'Аголеныя кабелі, бойлер, чайнікі і зарадкі',
    waves: BASEMENT_WAVES,
    theme: {
      style: 'concrete',
      base: '#10171b',
      slabA: '#2b353a',
      slabB: '#252f34',
      seam: '#090f12',
      grain: '#192227',
      decor: {
        cableA: 'rgba(78, 94, 100, 0.6)',
        cableB: 'rgba(18, 26, 30, 0.75)',
        speckA: 'rgba(132, 146, 142, 0.28)',
        speckB: 'rgba(2, 6, 9, 0.5)',
        glowA: 'rgba(163, 230, 53, 0.28)',
        glowB: 'rgba(94, 234, 212, 0.22)',
      },
      prop: {
        wood: '#4a3826',
        woodLight: '#6a5236',
        metal: '#46535b',
        metalLight: '#8b9aa2',
        fabric: '#2d3a40',
        fabricLight: '#46575e',
        dark: '#04080a',
        glow: 'rgba(163, 230, 53, 0.4)',
      },
      props: ['crate', 'pipe', 'drain', 'puddle', 'barrel', 'papers', 'cable', 'pallet'],
    },
  },
  {
    id: 'roof',
    name: 'Крыша',
    nameBe: 'Дах',
    tagline: 'Ветер, антенны и гудящая подстанция над спящим городом.',
    taglineBe: 'Вецер, антэны і гудзячая падстанцыя над спячым горадам.',
    enemiesHint: 'Трансформаторы, телевизоры, холодильники и кабели',
    enemiesHintBe: 'Трансфарматары, тэлевізары, халадзільнікі і кабелі',
    waves: ROOF_WAVES,
    theme: {
      style: 'roof',
      base: '#0f151d',
      slabA: '#232d38',
      slabB: '#1d2731',
      seam: '#070c11',
      grain: '#151d26',
      decor: {
        cableA: 'rgba(60, 78, 94, 0.6)',
        cableB: 'rgba(8, 14, 20, 0.8)',
        speckA: 'rgba(150, 168, 186, 0.28)',
        speckB: 'rgba(3, 7, 12, 0.45)',
        glowA: 'rgba(147, 197, 253, 0.32)',
        glowB: 'rgba(242, 184, 75, 0.22)',
      },
      prop: {
        wood: '#4a3c2a',
        woodLight: '#6b573c',
        metal: '#4c5a68',
        metalLight: '#93a6b8',
        fabric: '#2b3644',
        fabricLight: '#46586c',
        dark: '#04080d',
        glow: 'rgba(147, 197, 253, 0.42)',
      },
      props: ['vent', 'antenna', 'pipe', 'puddle', 'cable', 'pallet', 'box'],
    },
  },
  {
    id: 'circuit',
    name: 'Плата',
    nameBe: 'Плата',
    tagline: 'Гигантская печатная плата: медные дорожки, чипы и разъёмы под напряжением.',
    taglineBe: 'Гіганцкая друкаваная плата: медныя дарожкі, чыпы і раздымы пад напругай.',
    enemiesHint: 'Трансформаторы, кабели, телевизоры и зарядки',
    enemiesHintBe: 'Трансфарматары, кабелі, тэлевізары і зарадкі',
    waves: CIRCUIT_WAVES,
    theme: {
      style: 'circuit',
      base: '#0c2b1a',
      slabA: '#0f3522',
      slabB: '#0d301e',
      seam: '#04120a',
      grain: '#082315',
      decor: {
        cableA: '#d8a94a',
        cableB: '#b08a35',
        speckA: 'rgba(216, 169, 74, 0.42)',
        speckB: 'rgba(2, 10, 6, 0.55)',
        glowA: 'rgba(94, 234, 212, 0.5)',
        glowB: 'rgba(242, 184, 75, 0.55)',
      },
      prop: {
        wood: '#123324',
        woodLight: '#1d4a35',
        metal: '#26323d',
        metalLight: '#9aa7b5',
        fabric: '#0e2a1e',
        fabricLight: '#1a4433',
        dark: '#030806',
        glow: 'rgba(242, 184, 75, 0.7)',
      },
      props: ['chip', 'chip', 'capacitor', 'resistor', 'connector', 'cable', 'vent'],
    },
  },
]

export const LOCATION_BY_ID: Record<LocationId, LocationDef> = Object.fromEntries(
  LOCATIONS.map((item) => [item.id, item]),
) as Record<LocationId, LocationDef>

export function locationName(def: LocationDef, lang: 'ru' | 'be'): string {
  return lang === 'be' ? def.nameBe : def.name
}

export function locationTagline(def: LocationDef, lang: 'ru' | 'be'): string {
  return lang === 'be' ? def.taglineBe : def.tagline
}

export function locationHint(def: LocationDef, lang: 'ru' | 'be'): string {
  return lang === 'be' ? def.enemiesHintBe : def.enemiesHint
}
