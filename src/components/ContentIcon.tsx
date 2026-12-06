// Единая карта иконок контента: апгрейды, враги и записи Энергодекса.
// Эмодзи в данных остаются для canvas, но в интерфейсе рисуем аккуратные SVG.

import {
  BadgeCheck,
  BatteryCharging,
  Cable,
  Coffee,
  CookingPot,
  Cpu,
  HousePlus,
  Laptop,
  Leaf,
  Lightbulb,
  Magnet,
  Microwave,
  Moon,
  Power,
  PlugZap,
  Recycle,
  Refrigerator,
  ScanEye,
  ShowerHead,
  Skull,
  Smartphone,
  Snowflake,
  Soup,
  Sun,
  ThermometerSun,
  Tv,
  Utensils,
  UtilityPole,
  WashingMachine,
  Wind,
  Zap,
  ZapOff,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const CONTENT_ICONS: Record<string, LucideIcon> = {
  // Враги
  charger: PlugZap,
  incandescent: Lightbulb,
  standby_tv: Tv,
  kettle_scale: Coffee,
  open_fridge: Refrigerator,
  old_cable: Cable,
  boiler: ShowerHead,
  transformer: UtilityPole,
  overload_boss: ZapOff,
  boss_blackout: ZapOff,
  miniboss_shortcircuit: Zap,
  miniboss_surge: UtilityPole,
  miniboss_phantom: ScanEye,
  miniboss_brownout: Lightbulb,
  // Технологии
  chain_lightning: Zap,
  led_matrix: Lightbulb,
  smart_strip: Power,
  class_a: BadgeCheck,
  eco_wash: WashingMachine,
  night_tariff: Moon,
  motion_sensor: ScanEye,
  solar_panel: Sun,
  magnet: Magnet,
  capacitors: BatteryCharging,
  recuperation: Recycle,
  insulation: HousePlus,
  // Привычки
  kettle: Coffee,
  soup: Soup,
  radiator: ThermometerSun,
  pasta: CookingPot,
  charger_dil: Smartphone,
  light: Lightbulb,
  wash: WashingMachine,
  fridge_pos: Refrigerator,
  freezer: Snowflake,
  window: Wind,
  bulb: Lightbulb,
  pc: Laptop,
  oven: Microwave,
  dishwasher: Utensils,
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  enemy: Skull,
  tech: Cpu,
  habit: Leaf,
}

interface ContentIconProps {
  name: string
  className?: string
}

/** Иконка записи/апгрейда по id. Неизвестный id не ломает интерфейс. */
export function ContentIcon({ name, className }: ContentIconProps) {
  const Icon = CONTENT_ICONS[name] ?? Zap
  return <Icon className={className} aria-hidden />
}

/** Иконка категории Энергодекса. */
export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = CATEGORY_ICONS[category] ?? Leaf
  return <Icon className={className} aria-hidden />
}
