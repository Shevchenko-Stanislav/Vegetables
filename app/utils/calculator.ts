import type {
  Dish,
  IngredientSpec,
  ShiftSheet,
  SubDish,
  VegetableSummaryKey
} from '~/types/ttk'
import { DISH_MAP, SUB_DISH_MAP } from '~/data/seed'

export interface CalculatedIngredient {
  spec: IngredientSpec
  bruttoKg?: number
  nettoKg?: number
  cookedKg?: number
  precision: 3 | 4 | 5
}

export interface CalculatedExtraYield {
  label: string
  kg: number
}

export interface CalculatedSubDish {
  subDish: SubDish
  yieldKg: number
  ingredients: CalculatedIngredient[]
  hasBrutto: boolean
  hasNetto: boolean
}

export interface CalculatedDish {
  dish: Dish
  portions: number
  isPortionsSet: boolean
  yieldKg: number
  yieldLabel: string
  extraYields: CalculatedExtraYield[]
  ingredients: CalculatedIngredient[]
  hasBrutto: boolean
  hasNetto: boolean
  hasCooked: boolean
  subDishes: CalculatedSubDish[]
}

export interface VegetableSummaryRow {
  key: VegetableSummaryKey
  label: string
  bruttoKg: number
  nettoKg: number
}

const VEGETABLE_ORDER: { key: VegetableSummaryKey; label: string }[] = [
  { key: 'onion', label: 'Лук' },
  { key: 'carrot', label: 'Морковь' },
  { key: 'potato', label: 'Картофель' },
  { key: 'beetroot', label: 'Свекла' },
  { key: 'cabbage', label: 'Капуста' },
  { key: 'mushrooms', label: 'Грибы' },
  { key: 'bell_pepper', label: 'Перец болгарский' }
]

export function inferPrecision(spec: IngredientSpec): 3 | 4 | 5 {
  if (spec.precision) return spec.precision
  const vals = [spec.bruttoPerPortion, spec.nettoPerPortion, spec.cookedPerPortion]
    .filter((v): v is number => typeof v === 'number' && v > 0)
  const minVal = vals.length > 0 ? Math.min(...vals) : 1
  if (minVal < 0.0001) return 5
  if (minVal < 0.001) return 4
  return 3
}

/**
 * Форматирует вес в килограммах: до `precision` знаков после запятой, без лишних нулей.
 */
export function formatKg(value: number | undefined | null, precision: 3 | 4 | 5 = 3): string {
  if (value === undefined || value === null || Number.isNaN(value)) return '—'
  const factor = 10 ** precision
  const rounded = Math.round((value + Math.sign(value) * Number.EPSILON) * factor) / factor
  if (Object.is(rounded, -0) || rounded === 0) return '0'
  return rounded.toFixed(precision).replace(/\.?0+$/, '')
}

function calcIngredient(spec: IngredientSpec, multiplier: number): CalculatedIngredient {
  return {
    spec,
    bruttoKg: spec.bruttoPerPortion !== undefined ? spec.bruttoPerPortion * multiplier : undefined,
    nettoKg: spec.nettoPerPortion !== undefined ? spec.nettoPerPortion * multiplier : undefined,
    cookedKg: spec.cookedPerPortion !== undefined ? spec.cookedPerPortion * multiplier : undefined,
    precision: inferPrecision(spec)
  }
}

export function calculateDish(
  dish: Dish,
  portions: number | null | undefined,
  subDishMap: Record<string, SubDish> = SUB_DISH_MAP
): CalculatedDish {
  const isPortionsSet = typeof portions === 'number' && !Number.isNaN(portions) && portions > 0
  const safePortions = isPortionsSet ? portions : 0

  const ingredients = dish.ingredients.map((spec) => calcIngredient(spec, safePortions))
  const hasBrutto = ingredients.some((i) => i.bruttoKg !== undefined)
  const hasNetto = ingredients.some((i) => i.nettoKg !== undefined)
  const hasCooked = ingredients.some((i) => i.cookedKg !== undefined)

  const extraYields: CalculatedExtraYield[] = (dish.extraYields ?? []).map((ey) => ({
    label: ey.label,
    kg: ey.perPortion * safePortions
  }))

  const subDishes: CalculatedSubDish[] = (dish.subDishes ?? [])
    .map((link) => {
      const subDish = subDishMap[link.subDishId]
      if (!subDish) return null
      const yieldKg = link.yieldPerPortion * safePortions
      const subIngredients = subDish.ingredients.map((spec) => calcIngredient(spec, yieldKg))
      return {
        subDish,
        yieldKg,
        ingredients: subIngredients,
        hasBrutto: subIngredients.some((i) => i.bruttoKg !== undefined),
        hasNetto: subIngredients.some((i) => i.nettoKg !== undefined)
      }
    })
    .filter((s): s is CalculatedSubDish => s !== null)

  return {
    dish,
    portions: safePortions,
    isPortionsSet,
    yieldKg: dish.yieldPerPortion * safePortions,
    yieldLabel: dish.yieldLabel ?? 'Выход',
    extraYields,
    ingredients,
    hasBrutto,
    hasNetto,
    hasCooked,
    subDishes
  }
}

export function calculateVegetablesSummary(
  calculatedDishes: CalculatedDish[]
): VegetableSummaryRow[] {
  const totals = new Map<VegetableSummaryKey, { bruttoKg: number; nettoKg: number }>()

  const accumulate = (items: CalculatedIngredient[]) => {
    for (const item of items) {
      const key = item.spec.vegetableKey
      if (!key) continue
      const current = totals.get(key) ?? { bruttoKg: 0, nettoKg: 0 }
      current.bruttoKg += item.bruttoKg ?? 0
      current.nettoKg += item.nettoKg ?? 0
      totals.set(key, current)
    }
  }

  for (const cd of calculatedDishes) {
    accumulate(cd.ingredients)
    for (const sd of cd.subDishes) {
      accumulate(sd.ingredients)
    }
  }

  return VEGETABLE_ORDER
    .filter((entry) => totals.has(entry.key))
    .map((entry) => {
      const t = totals.get(entry.key)!
      return {
        key: entry.key,
        label: entry.label,
        bruttoKg: t.bruttoKg,
        nettoKg: t.nettoKg
      }
    })
}

/**
 * Суммирует порции блюд «Обеды Липецк» (pool === 'main') по всем листам текущей смены.
 * Комбо-обеды в сводки «Мясо и приправы» и «Приемка овощей» не входят.
 */
export function aggregateMainShiftPortions(
  sheets: ShiftSheet[],
  dishMap: Record<string, Dish> = DISH_MAP
): Map<string, number> {
  const portionsByDish = new Map<string, number>()
  for (const sheet of sheets) {
    for (const item of sheet.items) {
      const dish = dishMap[item.dishId]
      if (!dish || dish.pool !== 'main') continue
      const p = typeof item.portions === 'number' && !Number.isNaN(item.portions) && item.portions > 0
        ? item.portions
        : 0
      portionsByDish.set(dish.id, (portionsByDish.get(dish.id) ?? 0) + p)
    }
  }
  return portionsByDish
}

export interface VegetablesReceptionSummary {
  vegetables: VegetableSummaryRow[]
  eggsKg: number
  eggsPieces: number
  hasAnyPortions: boolean
}

const RECEPTION_BASE_VEGETABLES: VegetableSummaryKey[] = [
  'onion',
  'carrot',
  'potato',
  'beetroot',
  'cabbage',
  'mushrooms'
]

/**
 * Сводная таблица «Приемка овощей» (аналог листа 29 «Овощи» в Excel).
 * Учитываются только основные обеды (pool === 'main'), только супы и вторые блюда (включая подблюдо «Соус»).
 * Салаты полностью исключены — ни овощи, ни яйца из салатов не считаются.
 */
export function calculateVegetablesReception(
  sheets: ShiftSheet[],
  dishMap: Record<string, Dish> = DISH_MAP,
  subDishMap: Record<string, SubDish> = SUB_DISH_MAP
): VegetablesReceptionSummary {
  const portionsByDish = aggregateMainShiftPortions(sheets, dishMap)
  const calculatedDishes: CalculatedDish[] = []
  let hasAnyPortions = false

  for (const [dishId, portions] of portionsByDish.entries()) {
    const dish = dishMap[dishId]
    if (!dish || dish.dishType === 'salad') continue
    if (portions > 0) hasAnyPortions = true
    calculatedDishes.push(calculateDish(dish, portions, subDishMap))
  }

  const vegTotals = new Map<VegetableSummaryKey, { bruttoKg: number; nettoKg: number }>()
  for (const key of RECEPTION_BASE_VEGETABLES) {
    vegTotals.set(key, { bruttoKg: 0, nettoKg: 0 })
  }

  let eggsKg = 0

  const accumulate = (items: CalculatedIngredient[]) => {
    for (const item of items) {
      if (item.spec.vegetableKey) {
        const current = vegTotals.get(item.spec.vegetableKey) ?? { bruttoKg: 0, nettoKg: 0 }
        current.bruttoKg += item.bruttoKg ?? 0
        current.nettoKg += item.nettoKg ?? 0
        vegTotals.set(item.spec.vegetableKey, current)
      }
      if (item.spec.category === 'egg') {
        // В Excel для яиц берётся нетто (Котлета, Фрикадельки) или брутто (Биточки, Шницель, где нетто не задано)
        eggsKg += item.nettoKg ?? item.bruttoKg ?? 0
      }
    }
  }

  for (const cd of calculatedDishes) {
    accumulate(cd.ingredients)
    for (const sd of cd.subDishes) {
      accumulate(sd.ingredients)
    }
  }

  const vegetables: VegetableSummaryRow[] = VEGETABLE_ORDER
    .filter((entry) => {
      if (RECEPTION_BASE_VEGETABLES.includes(entry.key)) return true
      const t = vegTotals.get(entry.key)
      return Boolean(t && (t.bruttoKg > 0 || t.nettoKg > 0))
    })
    .map((entry) => {
      const t = vegTotals.get(entry.key) ?? { bruttoKg: 0, nettoKg: 0 }
      return {
        key: entry.key,
        label: entry.label,
        bruttoKg: t.bruttoKg,
        nettoKg: t.nettoKg
      }
    })

  const eggsPieces = eggsKg > 0 ? Math.ceil((eggsKg - 1e-9) / 0.055) : 0

  return {
    vegetables,
    eggsKg,
    eggsPieces,
    hasAnyPortions
  }
}

export interface MeatTotalRow {
  id: string
  label: string
  kg: number
  note?: string
}

export interface MeatAndSpicesSummary {
  hasAnyPortions: boolean
  podzharka: {
    portions: number
    tenderloinKg: number
  }
  noodleSoup: {
    portions: number
    filletNettoKg: number
    filletCookedKg: number
  }
  borsch: {
    portions: number
    tenderloinNettoKg: number
    tenderloinCookedKg: number
  }
  bitochki: {
    portions: number
    karbonadKg: number
    beefKg: number
    onionNettoKg: number
    meatAndOnionKg: number
    breadKg: number
    eggKg: number
    waterKg: number
    minceYieldKg: number
  }
  schnitzel: {
    portions: number
    filletKg: number
    eggKg: number
    breadcrumbsKg: number
  }
  bitochkiSchnitzelEggsKg: number
  plov: {
    portions: number
    chickenThighBruttoKg: number
    chickenThighNettoKg: number
  }
  bolognese: {
    portions: number
    beefKg: number
    porkKg: number
    minceYieldKg: number
  }
  solyanka: {
    portions: number
    tenderloinBruttoKg: number
    tenderloinNettoKg: number
    sausagesBruttoKg: number
  }
  meatballSoup: {
    portions: number
    karbonadNettoKg: number
    beefNettoKg: number
    onionNettoKg: number
    eggNettoKg: number
    minceYieldKg: number
    piecesCount: number
  }
  cutletPotato: {
    portions: number
    karbonadBruttoKg: number
    karbonadNettoKg: number
    beefBruttoKg: number
    beefNettoKg: number
    onionNettoKg: number
    breadBruttoKg: number
    eggNettoKg: number
    minceYieldKg: number
  }
  meatTotals: MeatTotalRow[]
  spices: {
    plov: {
      portions: number
      plovSpiceKg: number
      garlicKg: number
      blackPepperKg: number
      saltKg: number
      waterKg: number
    }
    bolognese: {
      portions: number
      garlicKg: number
      blackPepperKg: number
      italianHerbsKg: number
      saltKg: number
      parmesanKg: number
    }
    carbonara: {
      portions: number
      baconBruttoKg: number
      baconPacks: number
      creamKg: number
      garlicKg: number
      blackPepperKg: number
      parmesanKg: number
      half: {
        baconPacks: number
        creamKg: number
        garlicKg: number
        blackPepperKg: number
        parmesanKg: number
      }
    }
  }
}

function getIng(cd: CalculatedDish | null, id: string): CalculatedIngredient | undefined {
  return cd?.ingredients.find((i) => i.spec.id === id)
}

/**
 * Сводная таблица «Мясо и приправы» (аналог листа 28 «Мясо» в Excel).
 * Учитываются только основные обеды (pool === 'main'), супы и вторые блюда.
 */
export function calculateMeatSummary(
  sheets: ShiftSheet[],
  dishMap: Record<string, Dish> = DISH_MAP,
  subDishMap: Record<string, SubDish> = SUB_DISH_MAP
): MeatAndSpicesSummary {
  const portionsByDish = aggregateMainShiftPortions(sheets, dishMap)

  const calcById = (dishId: string): CalculatedDish | null => {
    const dish = dishMap[dishId]
    if (!dish) return null
    const portions = portionsByDish.get(dishId) ?? 0
    return calculateDish(dish, portions, subDishMap)
  }

  const podzharkaCd = calcById('main-podzharka')
  const noodleCd = calcById('main-noodle-soup')
  const borschCd = calcById('main-borsch')
  const bitochkiCd = calcById('main-bitochki')
  const schnitzelCd = calcById('main-schnitzel')
  const plovCd = calcById('main-plov')
  const bologneseCd = calcById('main-bolognese')
  const solyankaCd = calcById('main-solyanka')
  const meatballCd = calcById('main-meatball-soup')
  const cutletCd = calcById('main-cutlet-potato')
  const carbonaraCd = calcById('main-carbonara')

  const podzharka = {
    portions: podzharkaCd?.portions ?? 0,
    tenderloinKg: getIng(podzharkaCd, 'tenderloin')?.bruttoKg ?? 0
  }

  const noodleSoup = {
    portions: noodleCd?.portions ?? 0,
    filletNettoKg: getIng(noodleCd, 'chicken-fillet')?.nettoKg ?? 0,
    filletCookedKg: getIng(noodleCd, 'chicken-fillet')?.cookedKg ?? 0
  }

  const borsch = {
    portions: borschCd?.portions ?? 0,
    tenderloinNettoKg: getIng(borschCd, 'tenderloin')?.nettoKg ?? 0,
    tenderloinCookedKg: getIng(borschCd, 'tenderloin')?.cookedKg ?? 0
  }

  const bitKarbonad = getIng(bitochkiCd, 'karbonad')?.bruttoKg ?? 0
  const bitBeef = getIng(bitochkiCd, 'beef')?.bruttoKg ?? 0
  const bitOnionNetto = getIng(bitochkiCd, 'onion')?.nettoKg ?? 0
  const bitBread = getIng(bitochkiCd, 'bread')?.bruttoKg ?? 0
  const bitEgg = getIng(bitochkiCd, 'egg')?.bruttoKg ?? 0
  const bitWater = getIng(bitochkiCd, 'water-mince')?.bruttoKg ?? 0
  const bitochki = {
    portions: bitochkiCd?.portions ?? 0,
    karbonadKg: bitKarbonad,
    beefKg: bitBeef,
    onionNettoKg: bitOnionNetto,
    meatAndOnionKg: bitKarbonad + bitBeef + bitOnionNetto,
    breadKg: bitBread,
    eggKg: bitEgg,
    waterKg: bitWater,
    minceYieldKg: bitKarbonad + bitBeef + bitOnionNetto + bitBread + bitEgg + bitWater
  }

  const schnitzel = {
    portions: schnitzelCd?.portions ?? 0,
    filletKg: getIng(schnitzelCd, 'chicken-breast')?.bruttoKg ?? 0,
    eggKg: getIng(schnitzelCd, 'egg')?.bruttoKg ?? 0,
    breadcrumbsKg: getIng(schnitzelCd, 'breadcrumbs')?.bruttoKg ?? 0
  }

  const plov = {
    portions: plovCd?.portions ?? 0,
    chickenThighBruttoKg: getIng(plovCd, 'chicken-thigh')?.bruttoKg ?? 0,
    chickenThighNettoKg: getIng(plovCd, 'chicken-thigh')?.nettoKg ?? 0
  }

  const bolBeef = getIng(bologneseCd, 'beef')?.bruttoKg ?? 0
  const bolPork = getIng(bologneseCd, 'pork')?.bruttoKg ?? 0
  const bolognese = {
    portions: bologneseCd?.portions ?? 0,
    beefKg: bolBeef,
    porkKg: bolPork,
    minceYieldKg: bolBeef + bolPork
  }

  const solyanka = {
    portions: solyankaCd?.portions ?? 0,
    tenderloinBruttoKg: getIng(solyankaCd, 'pork-tenderloin')?.bruttoKg ?? 0,
    tenderloinNettoKg: getIng(solyankaCd, 'pork-tenderloin')?.nettoKg ?? 0,
    sausagesBruttoKg: getIng(solyankaCd, 'sausages')?.bruttoKg ?? 0
  }

  const mbKarbonad = getIng(meatballCd, 'karbonad')?.nettoKg ?? 0
  const mbBeef = getIng(meatballCd, 'beef')?.nettoKg ?? 0
  const mbOnion = getIng(meatballCd, 'onion-mince')?.nettoKg ?? 0
  const mbEgg = getIng(meatballCd, 'egg')?.nettoKg ?? 0
  const mbPortions = meatballCd?.portions ?? 0
  const meatballSoup = {
    portions: mbPortions,
    karbonadNettoKg: mbKarbonad,
    beefNettoKg: mbBeef,
    onionNettoKg: mbOnion,
    eggNettoKg: mbEgg,
    minceYieldKg: mbKarbonad + mbBeef + mbOnion + mbEgg,
    piecesCount: mbPortions * 5
  }

  const cutletPortions = cutletCd?.portions ?? 0
  const cutletPotato = {
    portions: cutletPortions,
    karbonadBruttoKg: getIng(cutletCd, 'karbonad')?.bruttoKg ?? 0,
    karbonadNettoKg: getIng(cutletCd, 'karbonad')?.nettoKg ?? 0,
    beefBruttoKg: getIng(cutletCd, 'beef')?.bruttoKg ?? 0,
    beefNettoKg: getIng(cutletCd, 'beef')?.nettoKg ?? 0,
    onionNettoKg: getIng(cutletCd, 'onion')?.nettoKg ?? 0,
    breadBruttoKg: getIng(cutletCd, 'bread')?.bruttoKg ?? 0,
    eggNettoKg: getIng(cutletCd, 'egg')?.nettoKg ?? 0,
    minceYieldKg: cutletPortions * 0.112
  }

  const carbonaraPortions = carbonaraCd?.portions ?? 0
  const carbonaraBaconBrutto = getIng(carbonaraCd, 'bacon')?.bruttoKg ?? 0
  const carbonaraBaconPacks = carbonaraBaconBrutto / 0.18
  const carbonaraCream = getIng(carbonaraCd, 'cream-20')?.bruttoKg ?? 0
  const carbonaraGarlic = getIng(carbonaraCd, 'garlic')?.bruttoKg ?? 0
  const carbonaraPepper = getIng(carbonaraCd, 'black-pepper')?.bruttoKg ?? 0
  const carbonaraParmesan = getIng(carbonaraCd, 'parmesan')?.bruttoKg ?? 0

  const spices = {
    plov: {
      portions: plov.portions,
      plovSpiceKg: getIng(plovCd, 'plov-spice')?.bruttoKg ?? 0,
      garlicKg: getIng(plovCd, 'garlic')?.bruttoKg ?? 0,
      blackPepperKg: getIng(plovCd, 'black-pepper')?.bruttoKg ?? 0,
      saltKg: getIng(plovCd, 'salt')?.bruttoKg ?? 0,
      waterKg: getIng(plovCd, 'water')?.bruttoKg ?? 0
    },
    bolognese: {
      portions: bolognese.portions,
      garlicKg: getIng(bologneseCd, 'garlic')?.bruttoKg ?? 0,
      blackPepperKg: getIng(bologneseCd, 'black-pepper')?.bruttoKg ?? 0,
      italianHerbsKg: getIng(bologneseCd, 'italian-herbs')?.bruttoKg ?? 0,
      saltKg: getIng(bologneseCd, 'salt')?.bruttoKg ?? 0,
      parmesanKg: getIng(bologneseCd, 'parmesan')?.bruttoKg ?? 0
    },
    carbonara: {
      portions: carbonaraPortions,
      baconBruttoKg: carbonaraBaconBrutto,
      baconPacks: carbonaraBaconPacks,
      creamKg: carbonaraCream,
      garlicKg: carbonaraGarlic,
      blackPepperKg: carbonaraPepper,
      parmesanKg: carbonaraParmesan,
      half: {
        baconPacks: carbonaraBaconPacks / 2,
        creamKg: carbonaraCream / 2,
        garlicKg: carbonaraGarlic / 2,
        blackPepperKg: carbonaraPepper / 2,
        parmesanKg: carbonaraParmesan / 2
      }
    }
  }

  const totalTenderloin = podzharka.tenderloinKg + borsch.tenderloinNettoKg + solyanka.tenderloinBruttoKg
  const totalKarbonad = bitochki.karbonadKg + meatballSoup.karbonadNettoKg + cutletPotato.karbonadBruttoKg
  const totalBeef = bitochki.beefKg + bolognese.beefKg + meatballSoup.beefNettoKg + cutletPotato.beefBruttoKg
  const totalPork = bolognese.porkKg
  const totalChickenFillet = noodleSoup.filletNettoKg + schnitzel.filletKg
  const totalChickenThigh = plov.chickenThighBruttoKg
  const totalSausages = solyanka.sausagesBruttoKg

  const meatTotals: MeatTotalRow[] = [
    { id: 'tenderloin', label: 'Вырезка свиная', kg: totalTenderloin, note: 'Поджарка, Борщ, Солянка' },
    { id: 'karbonad', label: 'Карбонад', kg: totalKarbonad, note: 'Биточки, Фрикадельки, Котлета' },
    { id: 'beef', label: 'Говядина', kg: totalBeef, note: 'Биточки, Болоньезе, Фрикадельки, Котлета' },
    { id: 'pork', label: 'Свинина (фарш)', kg: totalPork, note: 'Болоньезе' },
    { id: 'chicken-fillet', label: 'Филе куриное', kg: totalChickenFillet, note: 'Суп-лапша, Шницель' },
    { id: 'chicken-thigh', label: 'Бедро куриное (брутто)', kg: totalChickenThigh, note: 'Плов' },
    { id: 'sausages', label: 'Колбаски', kg: totalSausages, note: 'Солянка' },
    {
      id: 'bacon',
      label: 'Бекон сырокопчёный',
      kg: carbonaraBaconBrutto,
      note: carbonaraBaconBrutto > 0 ? `≈ ${carbonaraBaconPacks.toFixed(2)} пач. по 180 г` : 'Паста карбонара'
    }
  ]

  const hasAnyPortions = [
    podzharka.portions,
    noodleSoup.portions,
    borsch.portions,
    bitochki.portions,
    schnitzel.portions,
    plov.portions,
    bolognese.portions,
    solyanka.portions,
    meatballSoup.portions,
    cutletPotato.portions,
    carbonaraPortions
  ].some((p) => p > 0)

  return {
    hasAnyPortions,
    podzharka,
    noodleSoup,
    borsch,
    bitochki,
    schnitzel,
    bitochkiSchnitzelEggsKg: bitochki.eggKg + schnitzel.eggKg,
    plov,
    bolognese,
    solyanka,
    meatballSoup,
    cutletPotato,
    meatTotals,
    spices
  }
}
