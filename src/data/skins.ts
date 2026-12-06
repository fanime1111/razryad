export interface SkinDef {
  id: string
  name: string
  nameBe: string
  price: number
  filter: string
  aura: [string, string, string]
  glow: string
  accent: string
}

export const SKINS: SkinDef[] = [
  {
    id: 'classic',
    name: 'Классический разряд',
    nameBe: 'Класічны разрад',
    price: 0,
    filter: 'none',
    aura: [
      'rgba(34, 211, 238, 0.035)',
      'rgba(34, 211, 238, 0.055)',
      'rgba(103, 232, 249, 0.08)',
    ],
    glow: 'rgba(34, 211, 238, 0.65)',
    accent: '#67e8f9',
  },
  {
    id: 'emerald',
    name: 'Зелёный контур',
    nameBe: 'Зялёны контур',
    price: 400,
    filter: 'hue-rotate(105deg) saturate(1.25)',
    aura: [
      'rgba(52, 211, 153, 0.035)',
      'rgba(52, 211, 153, 0.055)',
      'rgba(110, 231, 183, 0.085)',
    ],
    glow: 'rgba(52, 211, 153, 0.65)',
    accent: '#6ee7b7',
  },
  {
    id: 'sunset',
    name: 'Закатный разряд',
    nameBe: 'Закатны разрад',
    price: 900,
    filter: 'hue-rotate(300deg) saturate(1.45)',
    aura: [
      'rgba(244, 114, 182, 0.04)',
      'rgba(244, 114, 182, 0.06)',
      'rgba(251, 146, 60, 0.09)',
    ],
    glow: 'rgba(251, 146, 60, 0.7)',
    accent: '#fdba74',
  },
  {
    id: 'gold',
    name: 'Золотой разряд',
    nameBe: 'Залаты разрад',
    price: 1600,
    filter: 'sepia(1) saturate(2.4) hue-rotate(-12deg) brightness(1.08)',
    aura: [
      'rgba(242, 184, 75, 0.04)',
      'rgba(242, 184, 75, 0.06)',
      'rgba(253, 224, 71, 0.09)',
    ],
    glow: 'rgba(242, 184, 75, 0.7)',
    accent: '#fde047',
  },
  {
    id: 'ghost',
    name: 'Призрачный контур',
    nameBe: 'Прывідны контур',
    price: 2400,
    filter: 'grayscale(0.75) brightness(1.55) saturate(0.6)',
    aura: [
      'rgba(226, 232, 240, 0.03)',
      'rgba(226, 232, 240, 0.05)',
      'rgba(148, 163, 184, 0.08)',
    ],
    glow: 'rgba(226, 232, 240, 0.65)',
    accent: '#e2e8f0',
  },
]

export const SKIN_BY_ID: Record<string, SkinDef> = Object.fromEntries(
  SKINS.map((skin) => [skin.id, skin]),
)

export const DEFAULT_SKIN_ID = 'classic'
