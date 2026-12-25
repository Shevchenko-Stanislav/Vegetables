import type { SubDish } from '~/types/ttk'

/**
 * Подблюда (компоненты).
 * Все коэффициенты заданы на 1 кг выхода подблюда.
 * В Excel формула вида `Выход * 10 * k`, что эквивалентно `Выход * (10 * k)`.
 */
export const SEED_SUB_DISHES: SubDish[] = [
  {
    id: 'sauce-combo',
    pool: 'combo',
    name: 'Соус',
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.12, nettoPerPortion: 0.1 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.11, nettoPerPortion: 0.08 },
      { id: 'ketchup', name: 'Кетчуп', category: 'grocery', bruttoPerPortion: 0.08 },
      { id: 'flour', name: 'Мука', category: 'grocery', bruttoPerPortion: 0.05 },
      {
        id: 'butter',
        name: 'Масло сливочное',
        category: 'dairy',
        bruttoPerPortion: 0.05,
        auditNote: 'В Комбо 0.005 на 100 г выхода, в Обедах Липецк — 0.006'
      },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.001, precision: 5 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 1.0 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.01, precision: 4 }
    ]
  },
  {
    id: 'sauce-main',
    pool: 'main',
    name: 'Соус',
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.12, nettoPerPortion: 0.1 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.11, nettoPerPortion: 0.08 },
      { id: 'ketchup', name: 'Кетчуп', category: 'grocery', bruttoPerPortion: 0.08 },
      { id: 'flour', name: 'Мука', category: 'grocery', bruttoPerPortion: 0.05 },
      {
        id: 'butter',
        name: 'Масло сливочное',
        category: 'dairy',
        bruttoPerPortion: 0.06,
        auditNote: 'В Обедах Липецк 0.006 на 100 г выхода, в Комбо — 0.005'
      },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.001, precision: 5 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 1.0 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.01, precision: 4 }
    ]
  }
]
