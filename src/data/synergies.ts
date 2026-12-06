export interface SynergyDef {
  id: string
  name: string
  nameBe: string
  icon: string
  description: string
  descriptionBe: string
  requires: Array<[string, number]>
}

export const SYNERGIES: SynergyDef[] = [
  {
    id: 'overload',
    name: 'Перегрузка сети',
    nameBe: 'Перагрузка сеткі',
    icon: '⚡',
    description: 'Молния получает +1 цель и +25% урона',
    descriptionBe: 'Маланка атрымлівае +1 цэль і +25% шкоды',
    requires: [['chain_lightning', 2], ['led_matrix', 2]],
  },
  {
    id: 'cryo',
    name: 'Криоконтур',
    nameBe: 'Крыяконтур',
    icon: '❄️',
    description: 'Волна холода бьёт больнее и замораживает сильнее',
    descriptionBe: 'Хваля холаду б’е балючэй і замарожвае мацней',
    requires: [['eco_wash', 2], ['smart_strip', 2]],
  },
  {
    id: 'superconduct',
    name: 'Сверхпроводник',
    nameBe: 'Звышправаднік',
    icon: '🧲',
    description: 'Сферы вращаются быстрее, радиус сбора искр +40%',
    descriptionBe: 'Сферы круцяцца хутчэй, радыус збору іскраў +40%',
    requires: [['capacitors', 2], ['magnet', 2]],
  },
  {
    id: 'reserve',
    name: 'Резервный контур',
    nameBe: 'Рэзервовы контур',
    icon: '🛡️',
    description: 'Щит восстанавливается быстрее, рывок лечит почти вдвое сильнее',
    descriptionBe: 'Шчыт аднаўляецца хутчэй, рывок лечыць амаль удвая мацней',
    requires: [['insulation', 2], ['recuperation', 2]],
  },
  {
    id: 'night_grid',
    name: 'Ночная сеть',
    nameBe: 'Начная сетка',
    icon: '🌙',
    description: 'Ночной опыт длится дольше, урон по игроку снижен ещё на 8%',
    descriptionBe: 'Начны вопыт доўжыцца даўжэй, шкода па гульцу зніжана яшчэ на 8%',
    requires: [['night_tariff', 2], ['class_a', 2]],
  },
  {
    id: 'focus',
    name: 'Фокус разряда',
    nameBe: 'Фокус разраду',
    icon: '🎯',
    description: 'Автокрит срабатывает чаще и с большего расстояния, сферы бьют сильнее',
    descriptionBe: 'Аўтакрыт спрацоўвае часцей і з большай адлегласці, сферы б’юць мацней',
    requires: [['motion_sensor', 2], ['capacitors', 2]],
  },
]

export function synergyActive(levels: Record<string, number>, id: string): boolean {
  const def = SYNERGIES.find((item) => item.id === id)
  if (!def) return false
  return def.requires.every(([upgradeId, level]) => (levels[upgradeId] ?? 0) >= level)
}

export function activeSynergies(levels: Record<string, number>): SynergyDef[] {
  return SYNERGIES.filter((def) =>
    def.requires.every(([upgradeId, level]) => (levels[upgradeId] ?? 0) >= level),
  )
}
