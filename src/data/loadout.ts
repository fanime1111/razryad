// Состав боковых панелей: активные предметы и пассивные усиления.
// Порядок фиксирован, чтобы слоты не прыгали во время матча.

export const ITEM_UPGRADES = [
  'chain_lightning',
  'smart_strip',
  'eco_wash',
  'motion_sensor',
  'solar_panel',
  'capacitors',
] as const

export const BOOST_UPGRADES = [
  'led_matrix',
  'class_a',
  'night_tariff',
  'magnet',
  'recuperation',
  'insulation',
] as const
