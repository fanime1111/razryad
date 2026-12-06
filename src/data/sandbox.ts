// Песочница: что можно выдать игроку одним нажатием.

export type SandboxItemId =
  | 'heal'
  | 'charge'
  | 'chest'
  | 'shield'
  | 'night'
  | 'fury'
  | 'upgrade'

export interface SandboxItemDef {
  id: SandboxItemId
  name: string
  nameBe: string
  description: string
  descriptionBe: string
  icon: string
  accent: string
}

export const SANDBOX_ITEMS: SandboxItemDef[] = [
  {
    id: 'heal',
    name: 'Полный заряд',
    nameBe: 'Поўны зарад',
    description: 'Восстанавливает здоровье до максимума',
    descriptionBe: 'Аднаўляе здароўе да максімуму',
    icon: '🔋',
    accent: '#5eead4',
  },
  {
    id: 'charge',
    name: 'Пачка искр',
    nameBe: 'Пачка іскраў',
    description: '+18 опыта, может дать новый уровень',
    descriptionBe: '+18 вопыту, можа даць новы ўзровень',
    icon: '✨',
    accent: '#22d3ee',
  },
  {
    id: 'chest',
    name: 'Сундук',
    nameBe: 'Куфар',
    description: 'Спавнит сундук с энерго-дилеммой рядом',
    descriptionBe: 'Спаўніць куфар з энерга-дылемай побач',
    icon: '🎁',
    accent: '#facc15',
  },
  {
    id: 'shield',
    name: 'Щит',
    nameBe: 'Шчыт',
    description: 'Поглощает следующий удар',
    descriptionBe: 'Паглынае наступны ўдар',
    icon: '🛡️',
    accent: '#5eead4',
  },
  {
    id: 'night',
    name: 'Ночной тариф',
    nameBe: 'Начны тарыф',
    description: 'Опыт ×2 на 20 секунд',
    descriptionBe: 'Вопыт ×2 на 20 секунд',
    icon: '🌙',
    accent: '#93c5fd',
  },
  {
    id: 'fury',
    name: 'Ярость',
    nameBe: 'Ярасць',
    description: 'Скорость атаки ×2 на 20 секунд',
    descriptionBe: 'Хуткасць атакі ×2 на 20 секунд',
    icon: '⚡',
    accent: '#f2b84b',
  },
  {
    id: 'upgrade',
    name: 'Случайное улучшение',
    nameBe: 'Выпадковае паляпшэнне',
    description: 'Выдаёт один уровень случайного улучшения',
    descriptionBe: 'Выдае адзін узровень выпадковага паляпшэння',
    icon: '⬆️',
    accent: '#a78bfa',
  },
]
