import type { SheetPreset } from '~/types/ttk'

const SEED_TS = 1735000000000

export const SEED_PRESETS: SheetPreset[] = [
  // === Обеды Липецк (8 пресетов, как в листах 20–27 Excel) ===
  {
    id: 'preset-main-salads-1',
    name: 'Салаты 1',
    pool: 'main',
    dishIds: ['main-shuba', 'main-mimosa'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-salads-2',
    name: 'Салаты 2',
    pool: 'main',
    dishIds: ['main-crab', 'main-vinaigrette', 'main-olivier'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-soups-1',
    name: 'Супы 1',
    pool: 'main',
    dishIds: ['main-borsch', 'main-noodle-soup', 'main-mushroom-cream-soup'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-soups-2',
    name: 'Супы 2',
    pool: 'main',
    dishIds: ['main-solyanka', 'main-meatball-soup'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-hot-1',
    name: 'Вторые 1',
    pool: 'main',
    dishIds: ['main-bolognese', 'main-plov', 'main-carbonara'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-hot-2',
    name: 'Вторые 2',
    pool: 'main',
    dishIds: ['main-bitochki', 'main-schnitzel', 'main-podzharka'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-cutlet',
    name: 'Котлета + картофель',
    pool: 'main',
    dishIds: ['main-cutlet-potato'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-main-cold-soups',
    name: 'Холодные супы',
    pool: 'main',
    dishIds: ['main-svekolnik', 'main-okroshka', 'main-gazpacho'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },

  // === Комбо-обеды (2-недельное меню из Excel) ===
  {
    id: 'preset-combo-w1-mon-1',
    name: '1 нед. Пн (Борщ, Оливье, Шницель)',
    pool: 'combo',
    dishIds: ['combo-borsch', 'combo-olivier', 'combo-schnitzel'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-mon-2',
    name: '1 нед. Пн вар. 2 (Шуба, Поджарка, Фрикадельки)',
    pool: 'combo',
    dishIds: ['combo-shuba', 'combo-podzharka', 'combo-meatball-soup'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-tue-1',
    name: '1 нед. Вт (Мимоза, Лапша, Биточки)',
    pool: 'combo',
    dishIds: ['combo-mimosa', 'combo-noodle-soup', 'combo-bitochki'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-tue-2',
    name: '1 нед. Вт вар. 2 (Борщ, Метёлка, Биточки)',
    pool: 'combo',
    dishIds: ['combo-borsch', 'combo-metelka', 'combo-bitochki'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-wed-1',
    name: '1 нед. Ср (Винегрет, Солянка, Поджарка)',
    pool: 'combo',
    dishIds: ['combo-vinaigrette', 'combo-solyanka', 'combo-podzharka'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-wed-2',
    name: '1 нед. Ср вар. 2 (Витаминный, Солянка, Плов)',
    pool: 'combo',
    dishIds: ['combo-vitamin', 'combo-solyanka', 'combo-plov'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-thu-1',
    name: '1 нед. Чт (Крабовый, Солянка, Биточки)',
    pool: 'combo',
    dishIds: ['combo-crab', 'combo-solyanka', 'combo-bitochki'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-thu-2',
    name: '1 нед. Чт вар. 2 (Лапша, Болоньезе, Морковь по-кор.)',
    pool: 'combo',
    dishIds: ['combo-noodle-soup', 'combo-bolognese', 'combo-korean-carrot'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-fri-1',
    name: '1 нед. Пт (Винегрет, Лапша, Плов)',
    pool: 'combo',
    dishIds: ['combo-vinaigrette', 'combo-noodle-soup', 'combo-plov'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w1-fri-2',
    name: '1 нед. Пт вар. 2 (Оливье, Фрикадельки, Шницель)',
    pool: 'combo',
    dishIds: ['combo-olivier', 'combo-meatball-soup', 'combo-schnitzel'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w2-wed',
    name: '2 нед. Ср (Шуба, Борщ, Поджарка)',
    pool: 'combo',
    dishIds: ['combo-shuba', 'combo-borsch', 'combo-podzharka'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-w2-thu',
    name: '2 нед. Чт (Мимоза, Лапша, Болоньезе)',
    pool: 'combo',
    dishIds: ['combo-mimosa', 'combo-noodle-soup', 'combo-bolognese'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-extra-1',
    name: 'Комбо: Винегрет, Солянка, Болоньезе',
    pool: 'combo',
    dishIds: ['combo-vinaigrette', 'combo-solyanka', 'combo-bolognese'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-extra-2',
    name: 'Комбо: Свекольный с орехом, Солянка, Болоньезе',
    pool: 'combo',
    dishIds: ['combo-beetroot-walnut', 'combo-solyanka', 'combo-bolognese'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-extra-3',
    name: 'Комбо: Винегрет, Борщ, Болоньезе',
    pool: 'combo',
    dishIds: ['combo-vinaigrette', 'combo-borsch', 'combo-bolognese'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  },
  {
    id: 'preset-combo-extra-4',
    name: 'Комбо: Лапша, Шницель, Витаминный',
    pool: 'combo',
    dishIds: ['combo-noodle-soup', 'combo-schnitzel', 'combo-vitamin'],
    showVegetablesSummary: false,
    isSystem: true,
    updatedAt: SEED_TS,
    deletedAt: null
  }
]
