import type { Dish } from '~/types/ttk'

export const SEED_COMBO_DISHES: Dish[] = [
  // === Салаты (9) ===
  {
    id: 'combo-vinaigrette',
    pool: 'combo',
    name: 'Винегрет',
    dishType: 'salad',
    yieldPerPortion: 0.11,
    ingredients: [
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.038, nettoPerPortion: 0.028 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.034, nettoPerPortion: 0.022 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.024, nettoPerPortion: 0.017 },
      { id: 'pickles', name: 'Огурцы маринованные', category: 'vegetable', bruttoPerPortion: 0.04, nettoPerPortion: 0.02 },
      { id: 'peas', name: 'Горошек', category: 'grocery', bruttoPerPortion: 0.021, nettoPerPortion: 0.014 },
      { id: 'sunflower-oil', name: 'Масло подсолнечное', category: 'grocery', bruttoPerPortion: 0.01 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00015, precision: 5 }
    ]
  },
  {
    id: 'combo-beetroot-walnut',
    pool: 'combo',
    name: 'Салат свекольный с грецким орехом',
    dishType: 'salad',
    yieldPerPortion: 0.11,
    ingredients: [
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.15, nettoPerPortion: 0.095 },
      { id: 'walnut', name: 'Грецкий орех', category: 'grocery', bruttoPerPortion: 0.005, nettoPerPortion: 0.005 },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.01, nettoPerPortion: 0.01 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00015, precision: 5 }
    ]
  },
  {
    id: 'combo-vitamin',
    pool: 'combo',
    name: 'Салат витаминный',
    dishType: 'salad',
    yieldPerPortion: 0.11,
    ingredients: [
      { id: 'cabbage', name: 'Капуста белокочанная', category: 'vegetable', vegetableKey: 'cabbage', bruttoPerPortion: 0.1, nettoPerPortion: 0.08 },
      { id: 'bell-pepper', name: 'Перец болгарский', category: 'vegetable', vegetableKey: 'bell_pepper', bruttoPerPortion: 0.03, nettoPerPortion: 0.022 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.02, nettoPerPortion: 0.016 },
      { id: 'dill', name: 'Укроп свежий', category: 'vegetable', bruttoPerPortion: 0.003, nettoPerPortion: 0.002 },
      { id: 'sunflower-oil', name: 'Масло подсолнечное', category: 'grocery', bruttoPerPortion: 0.01 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0015, precision: 4 },
      { id: 'sugar', name: 'Сахар', category: 'grocery', bruttoPerPortion: 0.002 },
      { id: 'vinegar', name: 'Уксус', category: 'grocery', bruttoPerPortion: 0.001 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00015, precision: 5 }
    ]
  },
  {
    id: 'combo-olivier',
    pool: 'combo',
    name: 'Оливье',
    dishType: 'salad',
    yieldPerPortion: 0.15 * (2 / 3),
    ingredients: [
      { id: 'ham', name: 'Ветчина', category: 'meat', bruttoPerPortion: 0.033 * (2 / 3), nettoPerPortion: 0.032 * (2 / 3) },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.047 * (2 / 3), nettoPerPortion: 0.03 * (2 / 3) },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.026 * (2 / 3), nettoPerPortion: 0.018 * (2 / 3) },
      { id: 'pickles', name: 'Огурцы маринованные', category: 'vegetable', bruttoPerPortion: 0.064 * (2 / 3), nettoPerPortion: 0.032 * (2 / 3) },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.022 * (2 / 3), nettoPerPortion: 0.02 * (2 / 3) },
      { id: 'peas', name: 'Горошек', category: 'grocery', bruttoPerPortion: 0.028 * (2 / 3), nettoPerPortion: 0.018 * (2 / 3) },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.01 },
      {
        id: 'sorbate',
        name: 'Сорбат калия',
        category: 'spice',
        bruttoPerPortion: 0.0002 * (2 / 3),
        precision: 5,
        auditNote: 'Коэффициенты Оливье (Комбо) заданы как 2/3 от базового + майонез'
      }
    ]
  },
  {
    id: 'combo-shuba',
    pool: 'combo',
    name: 'Сельдь под шубой',
    dishType: 'salad',
    yieldPerPortion: 0.1,
    ingredients: [
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.0305, nettoPerPortion: 0.02, precision: 4 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.026, nettoPerPortion: 0.017 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.027, nettoPerPortion: 0.02 },
      { id: 'herring', name: 'Сельдь', category: 'meat', bruttoPerPortion: 0.03, nettoPerPortion: 0.022 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.013, nettoPerPortion: 0.011 },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.022 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 }
    ]
  },
  {
    id: 'combo-mimosa',
    pool: 'combo',
    name: 'Салат Мимоза',
    dishType: 'salad',
    yieldPerPortion: 0.1,
    ingredients: [
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.047, nettoPerPortion: 0.031 },
      { id: 'saury', name: 'Сайра консервированная', category: 'meat', bruttoPerPortion: 0.031, nettoPerPortion: 0.02 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.022, nettoPerPortion: 0.017 },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.019, nettoPerPortion: 0.019 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.017, nettoPerPortion: 0.014 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0005, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 }
    ]
  },
  {
    id: 'combo-metelka',
    pool: 'combo',
    name: 'Салат Метёлка',
    dishType: 'salad',
    yieldPerPortion: 0.11,
    ingredients: [
      { id: 'cabbage', name: 'Капуста белокочанная', category: 'vegetable', vegetableKey: 'cabbage', bruttoPerPortion: 0.1, nettoPerPortion: 0.08 },
      { id: 'beetroot', name: 'Свекла свежая', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.03, nettoPerPortion: 0.022 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.02, nettoPerPortion: 0.016 },
      { id: 'sunflower-oil', name: 'Масло подсолнечное', category: 'grocery', bruttoPerPortion: 0.01, nettoPerPortion: 0.01 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.015, nettoPerPortion: 0.015 },
      { id: 'sugar', name: 'Сахар', category: 'grocery', bruttoPerPortion: 0.001, nettoPerPortion: 0.001 },
      { id: 'vinegar-9', name: 'Уксус 9%', category: 'grocery', bruttoPerPortion: 0.0015, nettoPerPortion: 0.0015, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00015, nettoPerPortion: 0.00015, precision: 5 }
    ]
  },
  {
    id: 'combo-crab',
    pool: 'combo',
    name: 'Салат с крабовыми палочками',
    dishType: 'salad',
    yieldPerPortion: 0.11,
    ingredients: [
      { id: 'crab-sticks', name: 'Крабовые палочки', category: 'meat', bruttoPerPortion: 0.035, nettoPerPortion: 0.034 },
      { id: 'cucumber-fresh', name: 'Огурец свежий', category: 'vegetable', bruttoPerPortion: 0.03, nettoPerPortion: 0.028 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.016, nettoPerPortion: 0.013 },
      { id: 'corn', name: 'Кукуруза консервированная', category: 'grocery', bruttoPerPortion: 0.053, nettoPerPortion: 0.026 },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.01 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0003, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00002, precision: 5 }
    ]
  },
  {
    id: 'combo-korean-carrot',
    pool: 'combo',
    name: 'Морковь по-корейски',
    dishType: 'salad',
    yieldPerPortion: 0.11,
    ingredients: [
      { id: 'carrot', name: 'Морковь свежая', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.014, nettoPerPortion: 0.0105, precision: 4 },
      { id: 'sunflower-oil', name: 'Масло подсолнечное', category: 'grocery', bruttoPerPortion: 0.01, nettoPerPortion: 0.01 },
      { id: 'korean-carrot-spice', name: 'Приправа для корейской моркови', category: 'spice', bruttoPerPortion: 0.002, nettoPerPortion: 0.002 },
      { id: 'vinegar-9', name: 'Уксус 9%', category: 'grocery', bruttoPerPortion: 0.002, nettoPerPortion: 0.002 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0005, nettoPerPortion: 0.0005, precision: 4 },
      { id: 'sugar', name: 'Сахар', category: 'grocery', bruttoPerPortion: 0.0001, nettoPerPortion: 0.0001, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00015, nettoPerPortion: 0.00015, precision: 5 }
    ]
  },

  // === Супы (4) ===
  {
    id: 'combo-solyanka',
    pool: 'combo',
    name: 'Солянка мясная',
    dishType: 'soup',
    yieldPerPortion: 0.2,
    ingredients: [
      { id: 'pork-tenderloin', name: 'Мясо свинины вырезка', category: 'meat', bruttoPerPortion: 0.038, nettoPerPortion: 0.032 },
      { id: 'sausages', name: 'Колбаски', category: 'meat', bruttoPerPortion: 0.018, nettoPerPortion: 0.016 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.018, nettoPerPortion: 0.012 },
      { id: 'pickles', name: 'Огурцы маринованные', category: 'vegetable', bruttoPerPortion: 0.032, nettoPerPortion: 0.016 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.012, nettoPerPortion: 0.01 },
      { id: 'onion', name: 'Лук репчатый', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.01, nettoPerPortion: 0.008 },
      { id: 'tomato-paste', name: 'Томатная паста', category: 'grocery', bruttoPerPortion: 0.004, nettoPerPortion: 0.004 },
      { id: 'veg-oil', name: 'Масло растительное', category: 'grocery', bruttoPerPortion: 0.004, nettoPerPortion: 0.004 },
      { id: 'olives', name: 'Маслины консервированные', category: 'grocery', bruttoPerPortion: 0.0056, nettoPerPortion: 0.003, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0016, nettoPerPortion: 0.0016, precision: 4 },
      { id: 'chicken-broth', name: 'Приправа бульон куриный', category: 'spice', bruttoPerPortion: 0.0008, nettoPerPortion: 0.0008, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00006, nettoPerPortion: 0.00006, precision: 5 },
      { id: 'water', name: 'Вода для бульона', category: 'water', bruttoPerPortion: 0.192, nettoPerPortion: 0.192 }
    ]
  },
  {
    id: 'combo-borsch',
    pool: 'combo',
    name: 'Борщ',
    dishType: 'soup',
    yieldPerPortion: 0.2,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.015, nettoPerPortion: 0.012 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.018, nettoPerPortion: 0.013 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.03, nettoPerPortion: 0.02 },
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.04, nettoPerPortion: 0.026 },
      { id: 'cabbage', name: 'Капуста', category: 'vegetable', vegetableKey: 'cabbage', bruttoPerPortion: 0.022, nettoPerPortion: 0.019 },
      {
        id: 'karbonad',
        name: 'Карбонад',
        category: 'meat',
        bruttoPerPortion: 0.036,
        nettoPerPortion: 0.03,
        auditNote: 'В Комбо Карбонад, в Обедах Липецк — Вырезка'
      },
      { id: 'sour-cream', name: 'Сметана', category: 'dairy', bruttoPerPortion: 0.02 },
      { id: 'ketchup', name: 'Кетчуп', category: 'grocery', bruttoPerPortion: 0.007 },
      { id: 'vinegar', name: 'Уксус', category: 'grocery', bruttoPerPortion: 0.0016, precision: 4 },
      { id: 'beef-broth', name: 'Бульон говяжий', category: 'spice', bruttoPerPortion: 0.001 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.2 }
    ]
  },
  {
    id: 'combo-noodle-soup',
    pool: 'combo',
    name: 'Суп-лапша',
    dishType: 'soup',
    yieldPerPortion: 0.2,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.0067, nettoPerPortion: 0.0056, precision: 4 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.011, nettoPerPortion: 0.008 },
      { id: 'noodles', name: 'Лапша', category: 'grocery', bruttoPerPortion: 0.0105, precision: 4 },
      { id: 'chicken-fillet', name: 'Филе куриное', category: 'meat', nettoPerPortion: 0.05, cookedPerPortion: 0.033 },
      { id: 'chicken-broth', name: 'Бульон куриный', category: 'spice', bruttoPerPortion: 0.0016, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.15 }
    ]
  },
  {
    id: 'combo-meatball-soup',
    pool: 'combo',
    name: 'Суп с фрикадельками',
    dishType: 'soup',
    yieldPerPortion: 0.2,
    ingredients: [
      { id: 'karbonad', name: 'Карбонад', category: 'meat', bruttoPerPortion: 0.028, nettoPerPortion: 0.024 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.011, nettoPerPortion: 0.008 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.004, nettoPerPortion: 0.003 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.0216, nettoPerPortion: 0.014, precision: 4 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.015, nettoPerPortion: 0.012 },
      {
        id: 'onion',
        name: 'Лук',
        category: 'vegetable',
        vegetableKey: 'onion',
        bruttoPerPortion: 0.16,
        nettoPerPortion: 0.013,
        auditNote: 'В Excel брутто = 0.16 × порции при нетто 0.013 — требуется сверка'
      },
      { id: 'dill', name: 'Укроп свежий', category: 'vegetable', bruttoPerPortion: 0.0016, nettoPerPortion: 0.0011, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0016, nettoPerPortion: 0.0016, precision: 4 },
      { id: 'bay-leaf', name: 'Лавровый лист', category: 'spice', bruttoPerPortion: 0.0001, nettoPerPortion: 0.0001, precision: 4 },
      { id: 'beef-broth', name: 'Бульон говяжий', category: 'spice', bruttoPerPortion: 0.0008, nettoPerPortion: 0.0008, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.121, nettoPerPortion: 0.121 },
      { id: 'pasta-stars', name: 'Макароны звёздочки', category: 'grocery', bruttoPerPortion: 0.004, nettoPerPortion: 0.004 }
    ]
  },

  // === Вторые блюда (5) ===
  {
    id: 'combo-bolognese',
    pool: 'combo',
    name: 'Болоньезе',
    dishType: 'hot',
    yieldPerPortion: 0.105,
    extraYields: [{ label: 'Фарш', perPortion: 0.056 }],
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.014, nettoPerPortion: 0.012 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.014, nettoPerPortion: 0.011 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.026 },
      { id: 'pork', name: 'Свинина', category: 'meat', bruttoPerPortion: 0.03 },
      { id: 'tomato-paste', name: 'Паста томатная', category: 'grocery', bruttoPerPortion: 0.0108, precision: 4 },
      { id: 'spaghetti', name: 'Спагетти №5', category: 'grocery', bruttoPerPortion: 0.036 },
      { id: 'parmesan', name: 'Сыр пармезан', category: 'dairy', bruttoPerPortion: 0.0072, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0022, precision: 4 },
      { id: 'garlic', name: 'Чеснок', category: 'spice', bruttoPerPortion: 0.00036, precision: 5 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.00036, precision: 5 },
      { id: 'italian-herbs', name: 'Итальянские травы', category: 'spice', bruttoPerPortion: 0.00072, precision: 5 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.024 }
    ]
  },
  {
    id: 'combo-schnitzel',
    pool: 'combo',
    name: 'Шницель',
    dishType: 'hot',
    yieldPerPortion: 0.2,
    ingredients: [
      { id: 'rice', name: 'Рис', category: 'grocery', bruttoPerPortion: 0.0385, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.084 },
      { id: 'chicken-breast', name: 'Филе грудки', category: 'meat', bruttoPerPortion: 0.069 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.016 },
      { id: 'breadcrumbs', name: 'Сухари', category: 'grocery', bruttoPerPortion: 0.02 }
    ],
    subDishes: [{ subDishId: 'sauce-combo', yieldPerPortion: 0.02 }]
  },
  {
    id: 'combo-podzharka',
    pool: 'combo',
    name: 'Поджарка',
    dishType: 'hot',
    yieldPerPortion: 0.095,
    yieldLabel: 'Выход поджарки',
    extraYields: [{ label: 'Выход макарон', perPortion: 0.105 }],
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.05, nettoPerPortion: 0.043 },
      { id: 'karbonad', name: 'Карбонад', category: 'meat', bruttoPerPortion: 0.107, nettoPerPortion: 0.076 },
      { id: 'pasta', name: 'Макароны', category: 'grocery', bruttoPerPortion: 0.05 },
      { id: 'ketchup', name: 'Кетчуп', category: 'grocery', bruttoPerPortion: 0.014 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.002 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.39 }
    ]
  },
  {
    id: 'combo-bitochki',
    pool: 'combo',
    name: 'Биточки',
    dishType: 'hot',
    yieldPerPortion: 0.2,
    extraYields: [
      { label: 'Выход гречки', perPortion: 0.09 },
      { label: 'Выход фарша', perPortion: 0.126 }
    ],
    ingredients: [
      { id: 'buckwheat', name: 'Гречка', category: 'grocery', bruttoPerPortion: 0.031 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.077 },
      { id: 'karbonad', name: 'Карбонад', category: 'meat', bruttoPerPortion: 0.066 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.036 },
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.01, nettoPerPortion: 0.0084, precision: 4 },
      { id: 'bread', name: 'Хлеб', category: 'grocery', bruttoPerPortion: 0.02 },
      { id: 'water-mince', name: 'Вода для фарша', category: 'water', bruttoPerPortion: 0.02 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.007 }
    ],
    subDishes: [{ subDishId: 'sauce-combo', yieldPerPortion: 0.02 }]
  },
  {
    id: 'combo-plov',
    pool: 'combo',
    name: 'Плов',
    dishType: 'hot',
    yieldPerPortion: 0.2,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.028, nettoPerPortion: 0.024 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.042, nettoPerPortion: 0.0315, precision: 4 },
      { id: 'chicken-thigh', name: 'Бедро куриное', category: 'meat', bruttoPerPortion: 0.093, nettoPerPortion: 0.058 },
      { id: 'rice', name: 'Рис', category: 'grocery', bruttoPerPortion: 0.042 },
      { id: 'plov-spice', name: 'Приправа для плова', category: 'spice', bruttoPerPortion: 0.0008, precision: 4 },
      { id: 'garlic', name: 'Чеснок', category: 'spice', bruttoPerPortion: 0.0004, precision: 4 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.0004, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0012, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.096 }
    ]
  }
]
