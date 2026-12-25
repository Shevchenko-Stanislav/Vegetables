export type DishPool = 'combo' | 'main'

export const MAX_DISHES_PER_SHEET = 5
export const SUMMARY_SHEET_MEAT_ID = 'summary-meat'
export const SUMMARY_SHEET_VEGETABLES_ID = 'summary-vegetables'

export type IngredientCategory =
  | 'vegetable'
  | 'meat'
  | 'egg'
  | 'dairy'
  | 'grocery'
  | 'spice'
  | 'water'
  | 'other'

export type VegetableSummaryKey =
  | 'onion'
  | 'carrot'
  | 'potato'
  | 'beetroot'
  | 'cabbage'
  | 'mushrooms'
  | 'bell_pepper'

export interface IngredientSpec {
  id: string
  name: string
  category: IngredientCategory
  /** Ключ для мини-сводки «Овощи по листу» */
  vegetableKey?: VegetableSummaryKey
  /** кг брутто (или единый расход) на 1 порцию (или на 1 кг выхода для подблюда) */
  bruttoPerPortion?: number
  /** кг нетто на 1 порцию (или на 1 кг выхода для подблюда) */
  nettoPerPortion?: number
  /** кг готового продукта на 1 порцию (напр. мясо в борще / супе-лапше) */
  cookedPerPortion?: number
  /** Точность округления: 3 (обычные) или 4–5 (специи/сорбат) */
  precision?: 3 | 4 | 5
  /** Примечание (напр. «в фарш», «на поджарку») */
  note?: string
  /** Пометка спорного коэффициента из аудита Excel */
  auditNote?: string
}

export interface SubDishLink {
  subDishId: string
  /** кг выхода подблюда на 1 порцию родительского блюда */
  yieldPerPortion: number
}

export interface ExtraYieldSpec {
  label: string
  perPortion: number
}

export interface SubDish {
  id: string
  pool: DishPool
  name: string
  /** Коэффициенты ингредиентов заданы на 1 кг выхода подблюда */
  ingredients: IngredientSpec[]
}

export interface Dish {
  id: string
  pool: DishPool
  name: string
  /** Категория для удобной фильтрации в конструкторе */
  dishType: 'salad' | 'soup' | 'hot'
  /** Флаг блюд «по заявкам» (для pool === 'main', задел на Этап 2) */
  isOnDemand?: boolean
  /** Основной выход, кг на 1 порцию */
  yieldPerPortion: number
  /** Подпись основного выхода (по умолчанию «Выход») */
  yieldLabel?: string
  /** Дополнительные выходы (напр. «Выход фарша», «Выход макарон») */
  extraYields?: ExtraYieldSpec[]
  ingredients: IngredientSpec[]
  subDishes?: SubDishLink[]
}

export interface SheetPreset {
  id: string
  name: string
  pool: DishPool | 'mixed'
  dishIds: string[]
  showVegetablesSummary: boolean
  isSystem: boolean
  updatedAt: number
  deletedAt: number | null
}

export interface ShiftSheetItem {
  dishId: string
  portions: number | null
}

export interface ShiftSheet {
  id: string
  title: string
  pool: DishPool | 'mixed'
  presetId?: string
  items: ShiftSheetItem[]
  showVegetablesSummary: boolean
}

export interface ActiveShift {
  id: string
  name: string
  sheets: ShiftSheet[]
  updatedAt: number
  deletedAt: number | null
}

/** Задел на Этап 2: локальные правки рецептов поверх seed */
export interface RecipeOverride {
  id: string
  dishId: string
  patch: Partial<Dish>
  updatedAt: number
  deletedAt: number | null
}

export interface ExportBundle {
  version: 1
  exportedAt: number
  shift: ActiveShift | null
  userPresets: SheetPreset[]
}
