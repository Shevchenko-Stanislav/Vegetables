import type { Dish, SheetPreset, SubDish } from '~/types/ttk'
import { SEED_COMBO_DISHES } from './comboDishes'
import { SEED_MAIN_DISHES } from './mainDishes'
import { SEED_SUB_DISHES } from './subDishes'
import { SEED_PRESETS } from './presets'

export { SEED_COMBO_DISHES, SEED_MAIN_DISHES, SEED_SUB_DISHES, SEED_PRESETS }

export const ALL_SEED_DISHES: Dish[] = [...SEED_COMBO_DISHES, ...SEED_MAIN_DISHES]

export const DISH_MAP: Record<string, Dish> = Object.fromEntries(
  ALL_SEED_DISHES.map((d) => [d.id, d])
)

export const SUB_DISH_MAP: Record<string, SubDish> = Object.fromEntries(
  SEED_SUB_DISHES.map((s) => [s.id, s])
)

export const SYSTEM_PRESET_MAP: Record<string, SheetPreset> = Object.fromEntries(
  SEED_PRESETS.map((p) => [p.id, p])
)
