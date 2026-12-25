import { describe, expect, it } from 'vitest'
import {
  ALL_SEED_DISHES,
  DISH_MAP,
  SEED_COMBO_DISHES,
  SEED_MAIN_DISHES,
  SEED_PRESETS,
  SEED_SUB_DISHES
} from '~/data/seed'
import type { ShiftSheet } from '~/types/ttk'
import {
  calculateDish,
  calculateMeatSummary,
  calculateVegetablesReception,
  calculateVegetablesSummary,
  formatKg
} from '~/utils/calculator'

describe('Seed catalog integrity', () => {
  it('contains 18 combo dishes, 20 main dishes, and 2 sauce sub-dishes', () => {
    expect(SEED_COMBO_DISHES).toHaveLength(18)
    expect(SEED_MAIN_DISHES).toHaveLength(20)
    expect(ALL_SEED_DISHES).toHaveLength(38)
    expect(SEED_SUB_DISHES).toHaveLength(2)
  })

  it('has unique dish IDs and valid preset dish references', () => {
    const ids = ALL_SEED_DISHES.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const preset of SEED_PRESETS) {
      expect(preset.dishIds.length).toBeGreaterThan(0)
      expect(preset.dishIds.length).toBeLessThanOrEqual(3)
      for (const dishId of preset.dishIds) {
        expect(DISH_MAP[dishId], `Preset ${preset.id} references missing dish ${dishId}`).toBeDefined()
      }
    }
  })
})

describe('formatKg', () => {
  it('formats standard weights up to 3 decimals without trailing zeros', () => {
    expect(formatKg(2.888)).toBe('2.888')
    expect(formatKg(1.52)).toBe('1.52')
    expect(formatKg(0.76)).toBe('0.76')
    expect(formatKg(10)).toBe('10')
    expect(formatKg(0)).toBe('0')
    expect(formatKg(-0)).toBe('0')
  })

  it('formats micro additives with 4-5 decimals', () => {
    expect(formatKg(0.00456, 5)).toBe('0.00456')
    expect(formatKg(0.0114, 5)).toBe('0.0114')
    expect(formatKg(0.00152, 5)).toBe('0.00152')
  })
})

describe('Excel golden verification — Main kitchen', () => {
  it('matches Борщ (main) for 40 portions', () => {
    const res = calculateDish(DISH_MAP['main-borsch']!, 40)
    expect(res.yieldKg).toBeCloseTo(10, 6)
    expect(res.hasBrutto).toBe(true)
    expect(res.hasNetto).toBe(true)
    expect(res.hasCooked).toBe(true)

    const byId = Object.fromEntries(res.ingredients.map((i) => [i.spec.id, i]))
    expect(byId.onion!.bruttoKg).toBeCloseTo(0.76, 6)
    expect(byId.onion!.nettoKg).toBeCloseTo(0.48, 6)
    expect(byId.carrot!.bruttoKg).toBeCloseTo(0.92, 6)
    expect(byId.potato!.bruttoKg).toBeCloseTo(1.44, 6)
    expect(byId.beetroot!.bruttoKg).toBeCloseTo(1.2, 6)
    expect(byId.cabbage!.bruttoKg).toBeCloseTo(1.12, 6)
    expect(byId.tenderloin!.nettoKg).toBeCloseTo(1.76, 6)
    expect(byId.tenderloin!.cookedKg).toBeCloseTo(1, 6)
    expect(byId.ketchup!.bruttoKg).toBeCloseTo(0.272, 6)
    expect(byId.sorbate!.bruttoKg).toBeCloseTo(0.004, 6)
    expect(byId.water!.bruttoKg).toBeCloseTo(9.6, 6)
  })

  it('matches Биточки (main, 10 portions) and Шницель (main, 34 portions) with separate sauces', () => {
    const bitochki = calculateDish(DISH_MAP['main-bitochki']!, 10)
    expect(bitochki.yieldKg).toBeCloseTo(2.8, 6)
    expect(bitochki.extraYields[0]?.kg).toBeCloseTo(1.26, 6)
    expect(bitochki.subDishes).toHaveLength(1)
    expect(bitochki.subDishes[0]!.yieldKg).toBeCloseTo(0.6, 6)

    const schnitzel = calculateDish(DISH_MAP['main-schnitzel']!, 34)
    expect(schnitzel.yieldKg).toBeCloseTo(10.2, 6)
    expect(schnitzel.subDishes).toHaveLength(1)
    expect(schnitzel.subDishes[0]!.yieldKg).toBeCloseTo(1.36, 6)

    // Sum of both separate sauce yields matches Excel K8 = 1.96
    const combinedSauceYield = bitochki.subDishes[0]!.yieldKg + schnitzel.subDishes[0]!.yieldKg
    expect(combinedSauceYield).toBeCloseTo(1.96, 6)

    // Check sauce butter (main uses 0.06 per 1 kg yield)
    const bSauceIng = Object.fromEntries(bitochki.subDishes[0]!.ingredients.map((i) => [i.spec.id, i]))
    const sSauceIng = Object.fromEntries(schnitzel.subDishes[0]!.ingredients.map((i) => [i.spec.id, i]))
    expect(bSauceIng.butter!.bruttoKg! + sSauceIng.butter!.bruttoKg!).toBeCloseTo(0.1176, 6)
    expect(bSauceIng.onion!.bruttoKg! + sSauceIng.onion!.bruttoKg!).toBeCloseTo(0.2352, 6)
    expect(bSauceIng.sorbate!.bruttoKg! + sSauceIng.sorbate!.bruttoKg!).toBeCloseTo(0.00196, 6)
  })

  it('matches Котлета + картофель (main) for 86 portions', () => {
    const res = calculateDish(DISH_MAP['main-cutlet-potato']!, 86)
    expect(res.yieldKg).toBeCloseTo(21.5, 6)
    const extraByLabel = Object.fromEntries(res.extraYields.map((e) => [e.label, e.kg]))
    expect(extraByLabel['Выход фарша']).toBeCloseTo(9.632, 6)
    expect(extraByLabel['Выход приготовленной котлеты']).toBeCloseTo(7.74, 6)
    expect(extraByLabel['Выход картофеля сырого']).toBeCloseTo(22.188, 6)
    expect(extraByLabel['Выход приготовленного картофеля']).toBeCloseTo(13.76, 6)
  })

  it('matches Паста карбонара (main) for 55 portions', () => {
    const res = calculateDish(DISH_MAP['main-carbonara']!, 55)
    expect(res.yieldKg).toBeCloseTo(13.75, 6)
    const byId = Object.fromEntries(res.ingredients.map((i) => [i.spec.id, i]))
    expect(byId.bacon!.bruttoKg).toBeCloseTo(4.4, 6)
    expect(byId.bacon!.nettoKg).toBeCloseTo(2.86, 6)
    expect(byId.parmesan!.nettoKg).toBeCloseTo(0.4785, 6)
  })
})

describe('Excel golden verification — Combo & Vegetables summary', () => {
  it('matches КОМБО Винегрет + Солянка + Болоньезе (76 portions each) and Vegetables summary', () => {
    const v = calculateDish(DISH_MAP['combo-vinaigrette']!, 76)
    const s = calculateDish(DISH_MAP['combo-solyanka']!, 76)
    const b = calculateDish(DISH_MAP['combo-bolognese']!, 76)

    expect(v.yieldKg).toBeCloseTo(8.36, 6)
    expect(s.yieldKg).toBeCloseTo(15.2, 6)
    expect(b.yieldKg).toBeCloseTo(7.98, 6)
    expect(b.extraYields[0]!.kg).toBeCloseTo(4.256, 6)

    const summary = calculateVegetablesSummary([v, s, b])
    const byKey = Object.fromEntries(summary.map((r) => [r.key, r]))

    expect(byKey.onion!.bruttoKg).toBeCloseTo(1.824, 6)
    expect(byKey.onion!.nettoKg).toBeCloseTo(1.52, 6)
    expect(byKey.carrot!.bruttoKg).toBeCloseTo(3.8, 6)
    expect(byKey.carrot!.nettoKg).toBeCloseTo(2.888, 6)
    expect(byKey.potato!.bruttoKg).toBeCloseTo(3.952, 6)
    expect(byKey.potato!.nettoKg).toBeCloseTo(2.584, 6)
    expect(byKey.beetroot!.bruttoKg).toBeCloseTo(2.888, 6)
    expect(byKey.beetroot!.nettoKg).toBeCloseTo(2.128, 6)
  })

  it('matches 2 Пт Неделя Пятница (Борщ 100, Оливье 100, Шницель 76 + Соус) and Vegetables summary', () => {
    const borsch = calculateDish(DISH_MAP['combo-borsch']!, 100)
    const olivier = calculateDish(DISH_MAP['combo-olivier']!, 100)
    const schnitzel = calculateDish(DISH_MAP['combo-schnitzel']!, 76)

    expect(borsch.yieldKg).toBeCloseTo(20, 6)
    expect(olivier.yieldKg).toBeCloseTo(10, 6)
    expect(schnitzel.yieldKg).toBeCloseTo(15.2, 6)
    expect(schnitzel.subDishes[0]!.yieldKg).toBeCloseTo(1.52, 6)

    const summary = calculateVegetablesSummary([borsch, olivier, schnitzel])
    const byKey = Object.fromEntries(summary.map((r) => [r.key, r]))

    expect(byKey.onion!.bruttoKg).toBeCloseTo(1.6824, 6)
    expect(byKey.onion!.nettoKg).toBeCloseTo(1.352, 6)
    expect(byKey.carrot!.bruttoKg).toBeCloseTo(3.7005333, 5)
    expect(byKey.carrot!.nettoKg).toBeCloseTo(2.6216, 6)
    expect(byKey.potato!.bruttoKg).toBeCloseTo(6.1333333, 5)
    expect(byKey.potato!.nettoKg).toBeCloseTo(4, 6)
    expect(byKey.beetroot!.bruttoKg).toBeCloseTo(4, 6)
    expect(byKey.beetroot!.nettoKg).toBeCloseTo(2.6, 6)
    expect(byKey.cabbage!.bruttoKg).toBeCloseTo(2.2, 6)
    expect(byKey.cabbage!.nettoKg).toBeCloseTo(1.9, 6)
  })
})

describe('Excel golden verification — Meat & Spices and Vegetables Reception (Овощи (3).xlsx)', () => {
  const excelMainShift: ShiftSheet[] = [
    {
      id: 's-salads-1',
      title: 'Салаты 1',
      pool: 'main',
      showVegetablesSummary: false,
      items: [
        { dishId: 'main-shuba', portions: 50 },
        { dishId: 'main-mimosa', portions: 50 }
      ]
    },
    {
      id: 's-combo',
      title: 'Комбо Пн',
      pool: 'combo',
      showVegetablesSummary: false,
      items: [
        { dishId: 'combo-borsch', portions: 100 },
        { dishId: 'combo-bitochki', portions: 100 },
        { dishId: 'combo-plov', portions: 100 }
      ]
    },
    {
      id: 's-soups-1',
      title: 'Супы 1',
      pool: 'main',
      showVegetablesSummary: false,
      items: [
        { dishId: 'main-borsch', portions: 40 },
        { dishId: 'main-noodle-soup', portions: 25 },
        { dishId: 'main-mushroom-cream-soup', portions: 25 }
      ]
    },
    {
      id: 's-soups-2',
      title: 'Супы 2',
      pool: 'main',
      showVegetablesSummary: false,
      items: [
        { dishId: 'main-solyanka', portions: 20 },
        { dishId: 'main-meatball-soup', portions: 30 }
      ]
    },
    {
      id: 's-hot-1',
      title: 'Вторые 1',
      pool: 'main',
      showVegetablesSummary: false,
      items: [
        { dishId: 'main-bolognese', portions: 20 },
        { dishId: 'main-plov', portions: 25 },
        { dishId: 'main-carbonara', portions: 50 }
      ]
    },
    {
      id: 's-hot-2',
      title: 'Вторые 2',
      pool: 'main',
      showVegetablesSummary: false,
      items: [
        { dishId: 'main-bitochki', portions: 35 },
        { dishId: 'main-schnitzel', portions: 35 },
        { dishId: 'main-podzharka', portions: 20 }
      ]
    },
    {
      id: 's-cutlet',
      title: 'Котлета + картофель',
      pool: 'main',
      showVegetablesSummary: false,
      items: [
        { dishId: 'main-cutlet-potato', portions: 55 }
      ]
    }
  ]

  it('matches Sheet 28 «Мясо» (Обеды Липецк only, ignores combo & salads)', () => {
    const meat = calculateMeatSummary(excelMainShift)

    expect(meat.podzharka.tenderloinKg).toBeCloseTo(2, 6)
    expect(meat.noodleSoup.filletNettoKg).toBeCloseTo(1.5875, 6)
    expect(meat.noodleSoup.filletCookedKg).toBeCloseTo(1, 6)
    expect(meat.borsch.tenderloinNettoKg).toBeCloseTo(1.76, 6)
    expect(meat.borsch.tenderloinCookedKg).toBeCloseTo(1, 6)

    // Биточки (35 порц.) — обновлённые коэффициенты + лук + вода
    expect(meat.bitochki.karbonadKg).toBeCloseTo(1.785, 6)
    expect(meat.bitochki.beefKg).toBeCloseTo(0.735, 6)
    expect(meat.bitochki.onionNettoKg).toBeCloseTo(0.294, 6)
    expect(meat.bitochki.meatAndOnionKg).toBeCloseTo(2.814, 6)
    expect(meat.bitochki.breadKg).toBeCloseTo(0.7, 6)
    expect(meat.bitochki.eggKg).toBeCloseTo(0.21, 6)
    expect(meat.bitochki.waterKg).toBeCloseTo(0.7, 6)
    expect(meat.bitochki.minceYieldKg).toBeCloseTo(4.424, 6)

    // Шницель (35 порц.) + Всего яиц
    expect(meat.schnitzel.filletKg).toBeCloseTo(3.5, 6)
    expect(meat.schnitzel.eggKg).toBeCloseTo(0.56, 6)
    expect(meat.bitochkiSchnitzelEggsKg).toBeCloseTo(0.77, 6)

    // Плов (25 порц.)
    expect(meat.plov.chickenThighBruttoKg).toBeCloseTo(2.825, 6)
    expect(meat.plov.chickenThighNettoKg).toBeCloseTo(1.75, 6)

    // Болоньезе (20 порц.)
    expect(meat.bolognese.beefKg).toBeCloseTo(0.72, 6)
    expect(meat.bolognese.porkKg).toBeCloseTo(0.84, 6)
    expect(meat.bolognese.minceYieldKg).toBeCloseTo(1.56, 6)

    // Солянка (20 порц.)
    expect(meat.solyanka.tenderloinBruttoKg).toBeCloseTo(0.94, 6)
    expect(meat.solyanka.tenderloinNettoKg).toBeCloseTo(0.78, 6)

    // Фрикадельки (30 порц.)
    expect(meat.meatballSoup.karbonadNettoKg).toBeCloseTo(0.9, 6)
    expect(meat.meatballSoup.beefNettoKg).toBeCloseTo(0.3, 6)
    expect(meat.meatballSoup.onionNettoKg).toBeCloseTo(0.18, 6)
    expect(meat.meatballSoup.eggNettoKg).toBeCloseTo(0.12, 6)
    expect(meat.meatballSoup.minceYieldKg).toBeCloseTo(1.5, 6)
    expect(meat.meatballSoup.piecesCount).toBe(150)

    // Приправы: Плов, Болоньезе, Паста карбонара
    expect(meat.spices.plov.plovSpiceKg).toBeCloseTo(0.025, 6)
    expect(meat.spices.plov.waterKg).toBeCloseTo(3, 6)
    expect(meat.spices.bolognese.parmesanKg).toBeCloseTo(0.2, 6)
    expect(meat.spices.carbonara.baconBruttoKg).toBeCloseTo(4, 6)
    expect(meat.spices.carbonara.baconPacks).toBeCloseTo(22.222222, 4)
    expect(meat.spices.carbonara.half.baconPacks).toBeCloseTo(11.111111, 4)
    expect(meat.spices.carbonara.half.creamKg).toBeCloseTo(0.875, 6)
  })

  it('matches Sheet 29 «Приемка овощей» (main soups & hot only; excludes salads and combo for both vegetables and eggs)', () => {
    const rec = calculateVegetablesReception(excelMainShift)
    const byKey = Object.fromEntries(rec.vegetables.map((r) => [r.key, r]))

    // Овощи (брутто) — салаты (50 шубы + 50 мимозы) и комбо (100 борща + 100 биточков + 100 плова) НЕ учитываются!
    expect(byKey.onion!.bruttoKg).toBeCloseTo(6.52, 6)
    // Морковь: 0.92 + 0.325 + 0.4 + 1.325 + 0.385 (соус) + 0.3 (солянка) + 0.54 (фрикадельки) = 4.195
    expect(byKey.carrot!.bruttoKg).toBeCloseTo(4.195, 6)
    // Картофель: 1.44 + 1.575 + 0.46 + 13.53 + 0.81 (фрикадельки) = 17.815
    expect(byKey.potato!.bruttoKg).toBeCloseTo(17.815, 6)
    expect(byKey.beetroot!.bruttoKg).toBeCloseTo(1.2, 6)
    expect(byKey.cabbage!.bruttoKg).toBeCloseTo(1.12, 6)
    expect(byKey.mushrooms!.bruttoKg).toBeCloseTo(3, 6)

    // Яйца: ТОЛЬКО по супам и вторым (Биточки 0.21 + Шницель 0.56 + Котлета 0.33 + Фрикадельки 0.12 = 1.22 кг)
    // Салаты (Шуба + Мимоза) НЕ входят!
    expect(rec.eggsKg).toBeCloseTo(1.22, 6)
    expect(rec.eggsPieces).toBe(23)
  })
})
