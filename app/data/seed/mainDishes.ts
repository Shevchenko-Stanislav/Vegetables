import type { Dish } from '~/types/ttk'

export const SEED_MAIN_DISHES: Dish[] = [
  // === Салаты 1 ===
  {
    id: 'main-shuba',
    pool: 'main',
    name: 'Сельдь под шубой',
    dishType: 'salad',
    yieldPerPortion: 0.18,
    ingredients: [
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.055, nettoPerPortion: 0.035 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.048, nettoPerPortion: 0.03 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.027, nettoPerPortion: 0.02 },
      { id: 'herring', name: 'Сельдь', category: 'meat', bruttoPerPortion: 0.055, nettoPerPortion: 0.04 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.024, nettoPerPortion: 0.015 },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.04 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 }
    ]
  },
  {
    id: 'main-mimosa',
    pool: 'main',
    name: 'Салат Мимоза',
    dishType: 'salad',
    yieldPerPortion: 0.18,
    ingredients: [
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.085, nettoPerPortion: 0.055 },
      { id: 'saury', name: 'Сайра консервированная', category: 'meat', bruttoPerPortion: 0.055, nettoPerPortion: 0.035 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.04, nettoPerPortion: 0.03 },
      { id: 'mayo', name: 'Майонез', category: 'dairy', bruttoPerPortion: 0.035, nettoPerPortion: 0.035 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.03, nettoPerPortion: 0.025 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0005, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 }
    ]
  },

  // === Салаты 2 ===
  {
    id: 'main-crab',
    pool: 'main',
    name: 'Салат с крабовыми палочками',
    dishType: 'salad',
    yieldPerPortion: 0.15,
    ingredients: [
      { id: 'crab-sticks', name: 'Крабовые палочки', category: 'meat', bruttoPerPortion: 0.052, nettoPerPortion: 0.05 },
      { id: 'cucumber-fresh', name: 'Огурец свежий', category: 'vegetable', bruttoPerPortion: 0.044, nettoPerPortion: 0.04 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.024, nettoPerPortion: 0.02 },
      { id: 'corn', name: 'Кукуруза консервированная', category: 'grocery', bruttoPerPortion: 0.08, nettoPerPortion: 0.04 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.001, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.00002, precision: 5 }
    ]
  },
  {
    id: 'main-vinaigrette',
    pool: 'main',
    name: 'Винегрет',
    dishType: 'salad',
    yieldPerPortion: 0.15,
    ingredients: [
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.057, nettoPerPortion: 0.042 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.051, nettoPerPortion: 0.032 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.036, nettoPerPortion: 0.025 },
      { id: 'pickles', name: 'Огурцы маринованные', category: 'vegetable', bruttoPerPortion: 0.06, nettoPerPortion: 0.03 },
      { id: 'peas', name: 'Горошек', category: 'grocery', bruttoPerPortion: 0.032, nettoPerPortion: 0.021 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0002, precision: 4 }
    ]
  },
  {
    id: 'main-olivier',
    pool: 'main',
    name: 'Оливье',
    dishType: 'salad',
    yieldPerPortion: 0.15,
    ingredients: [
      { id: 'ham', name: 'Ветчина', category: 'meat', bruttoPerPortion: 0.033, nettoPerPortion: 0.032 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.047, nettoPerPortion: 0.03 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.026, nettoPerPortion: 0.018 },
      { id: 'pickles', name: 'Огурцы маринованные', category: 'vegetable', bruttoPerPortion: 0.064, nettoPerPortion: 0.032 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.022, nettoPerPortion: 0.02 },
      { id: 'peas', name: 'Горошек', category: 'grocery', bruttoPerPortion: 0.028, nettoPerPortion: 0.018 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0002, precision: 4 }
    ]
  },

  // === Супы 1 ===
  {
    id: 'main-borsch',
    pool: 'main',
    name: 'Борщ',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.019, nettoPerPortion: 0.012 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.023, nettoPerPortion: 0.012 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.036, nettoPerPortion: 0.023 },
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.03, nettoPerPortion: 0.017 },
      { id: 'cabbage', name: 'Капуста', category: 'vegetable', vegetableKey: 'cabbage', bruttoPerPortion: 0.028, nettoPerPortion: 0.023 },
      {
        id: 'tenderloin',
        name: 'Вырезка',
        category: 'meat',
        nettoPerPortion: 0.044,
        cookedPerPortion: 0.025,
        auditNote: 'В Обедах Липецк Вырезка, в Комбо — Карбонад'
      },
      { id: 'ketchup', name: 'Кетчуп', category: 'grocery', bruttoPerPortion: 0.0068, precision: 4 },
      { id: 'vinegar', name: 'Уксус', category: 'grocery', bruttoPerPortion: 0.0016, precision: 4 },
      { id: 'beef-broth', name: 'Бульон говяжий', category: 'spice', bruttoPerPortion: 0.001 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.24 }
    ]
  },
  {
    id: 'main-noodle-soup',
    pool: 'main',
    name: 'Суп-лапша',
    dishType: 'soup',
    yieldPerPortion: 0.24,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.008, nettoPerPortion: 0.005 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.013, nettoPerPortion: 0.007 },
      { id: 'noodles', name: 'Лапша', category: 'grocery', bruttoPerPortion: 0.009, nettoPerPortion: 0.009 },
      { id: 'chicken-fillet', name: 'Филе куриное', category: 'meat', nettoPerPortion: 0.0635, cookedPerPortion: 0.04, precision: 4 },
      { id: 'chicken-broth', name: 'Бульон куриный', category: 'spice', bruttoPerPortion: 0.002 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.18 }
    ]
  },
  {
    id: 'main-mushroom-cream-soup',
    pool: 'main',
    name: 'Крем-суп грибной',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.007, nettoPerPortion: 0.005 },
      { id: 'mushrooms', name: 'Грибы', category: 'vegetable', vegetableKey: 'mushrooms', bruttoPerPortion: 0.12 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.063, nettoPerPortion: 0.04 },
      { id: 'cream-cheese', name: 'Сыр сливочный', category: 'dairy', bruttoPerPortion: 0.013, nettoPerPortion: 0.01 },
      { id: 'cream', name: 'Сливки', category: 'dairy', bruttoPerPortion: 0.022, nettoPerPortion: 0.02 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.16 }
    ]
  },

  // === Супы 2 ===
  {
    id: 'main-solyanka',
    pool: 'main',
    name: 'Солянка мясная',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'pork-tenderloin', name: 'Мясо свинины вырезка', category: 'meat', bruttoPerPortion: 0.047, nettoPerPortion: 0.039 },
      { id: 'sausages', name: 'Колбаски', category: 'meat', bruttoPerPortion: 0.022, nettoPerPortion: 0.02 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.023, nettoPerPortion: 0.015 },
      { id: 'pickles', name: 'Огурцы маринованные', category: 'vegetable', bruttoPerPortion: 0.04, nettoPerPortion: 0.02 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.015, nettoPerPortion: 0.011 },
      { id: 'onion', name: 'Лук репчатый', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.012, nettoPerPortion: 0.01 },
      { id: 'tomato-paste', name: 'Томатная паста', category: 'grocery', bruttoPerPortion: 0.005, nettoPerPortion: 0.005 },
      { id: 'veg-oil', name: 'Масло растительное', category: 'grocery', bruttoPerPortion: 0.005, nettoPerPortion: 0.005 },
      { id: 'olives', name: 'Маслины консервированные', category: 'grocery', bruttoPerPortion: 0.007, nettoPerPortion: 0.0036, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.002, nettoPerPortion: 0.002 },
      { id: 'chicken-broth', name: 'Приправа бульон куриный', category: 'spice', bruttoPerPortion: 0.001, nettoPerPortion: 0.001 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.000125, nettoPerPortion: 0.000125, precision: 5 },
      { id: 'water', name: 'Вода для бульона', category: 'water', bruttoPerPortion: 0.24, nettoPerPortion: 0.24 }
    ]
  },
  {
    id: 'main-meatball-soup',
    pool: 'main',
    name: 'Суп с фрикадельками',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'karbonad', name: 'Карбонад', category: 'meat', bruttoPerPortion: 0.036, nettoPerPortion: 0.03 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.014, nettoPerPortion: 0.01 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.005, nettoPerPortion: 0.004 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.027, nettoPerPortion: 0.017 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.018, nettoPerPortion: 0.014 },
      {
        id: 'onion-mince',
        name: 'Лук',
        note: 'в фарш (6 г)',
        category: 'vegetable',
        vegetableKey: 'onion',
        bruttoPerPortion: 0.02,
        nettoPerPortion: 0.006
      },
      {
        id: 'onion-fry',
        name: 'Лук',
        note: 'на поджарку (10 г)',
        category: 'vegetable',
        vegetableKey: 'onion',
        nettoPerPortion: 0.01
      },
      { id: 'dill', name: 'Укроп свежий', category: 'vegetable', bruttoPerPortion: 0.002, nettoPerPortion: 0.001 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.002, nettoPerPortion: 0.002 },
      { id: 'bay-leaf', name: 'Лавровый лист', category: 'spice', bruttoPerPortion: 0.000125, nettoPerPortion: 0.000125, precision: 5 },
      { id: 'beef-broth', name: 'Бульон говяжий', category: 'spice', bruttoPerPortion: 0.001, nettoPerPortion: 0.001 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.18, nettoPerPortion: 0.18 },
      { id: 'pasta-stars', name: 'Макароны звёздочки', category: 'grocery', bruttoPerPortion: 0.005, nettoPerPortion: 0.005 }
    ]
  },

  // === Вторые 1 ===
  {
    id: 'main-bolognese',
    pool: 'main',
    name: 'Болоньезе',
    dishType: 'hot',
    yieldPerPortion: 0.11,
    extraYields: [{ label: 'Фарш', perPortion: 0.078 }],
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.02, nettoPerPortion: 0.017 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.02, nettoPerPortion: 0.015 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.036 },
      { id: 'pork', name: 'Свинина', category: 'meat', bruttoPerPortion: 0.042 },
      { id: 'tomato-paste', name: 'Паста томатная', category: 'grocery', bruttoPerPortion: 0.015 },
      { id: 'spaghetti', name: 'Спагетти', category: 'grocery', bruttoPerPortion: 0.05 },
      { id: 'parmesan', name: 'Сыр пармезан', category: 'dairy', bruttoPerPortion: 0.01 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.003 },
      { id: 'garlic', name: 'Чеснок', category: 'spice', bruttoPerPortion: 0.0005, precision: 4 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.0005, precision: 4 },
      { id: 'italian-herbs', name: 'Итальянские травы', category: 'spice', bruttoPerPortion: 0.001 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.02 }
    ]
  },
  {
    id: 'main-plov',
    pool: 'main',
    name: 'Плов',
    dishType: 'hot',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.035, nettoPerPortion: 0.029 },
      { id: 'carrot', name: 'Морковь', category: 'vegetable', vegetableKey: 'carrot', bruttoPerPortion: 0.053, nettoPerPortion: 0.04 },
      { id: 'chicken-thigh', name: 'Бедро куриное', category: 'meat', bruttoPerPortion: 0.113, nettoPerPortion: 0.07 },
      { id: 'rice', name: 'Рис', category: 'grocery', bruttoPerPortion: 0.05 },
      { id: 'plov-spice', name: 'Приправа для плова', category: 'spice', bruttoPerPortion: 0.001 },
      { id: 'garlic', name: 'Чеснок', category: 'spice', bruttoPerPortion: 0.0005, precision: 4 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.0005, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0016, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.12 }
    ]
  },
  {
    id: 'main-carbonara',
    pool: 'main',
    name: 'Паста карбонара',
    dishType: 'hot',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'pasta', name: 'Макароны', category: 'grocery', bruttoPerPortion: 0.055 },
      { id: 'bacon', name: 'Бекон сырокопчёный', category: 'meat', bruttoPerPortion: 0.08, nettoPerPortion: 0.052 },
      { id: 'cream-20', name: 'Сливки 20%', category: 'dairy', bruttoPerPortion: 0.035, nettoPerPortion: 0.035 },
      { id: 'parmesan', name: 'Сыр пармезан', category: 'dairy', bruttoPerPortion: 0.009, nettoPerPortion: 0.0087, precision: 4 },
      { id: 'sunflower-oil', name: 'Масло подсолнечное', category: 'grocery', bruttoPerPortion: 0.015, nettoPerPortion: 0.015 },
      { id: 'garlic', name: 'Чеснок', category: 'spice', bruttoPerPortion: 0.0004, precision: 4 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0013, precision: 4 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.0004, precision: 4 }
    ]
  },

  // === Вторые 2 ===
  {
    id: 'main-bitochki',
    pool: 'main',
    name: 'Биточки',
    dishType: 'hot',
    yieldPerPortion: 0.28,
    extraYields: [{ label: 'Выход фарша', perPortion: 0.126 }],
    ingredients: [
      { id: 'buckwheat', name: 'Гречка', category: 'grocery', bruttoPerPortion: 0.0425, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.085 },
      { id: 'karbonad', name: 'Карбонад', category: 'meat', bruttoPerPortion: 0.051 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.021 },
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.01, nettoPerPortion: 0.0084, precision: 4 },
      { id: 'bread', name: 'Хлеб', category: 'grocery', bruttoPerPortion: 0.02 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.006 },
      { id: 'water-mince', name: 'Вода для фарша', category: 'water', bruttoPerPortion: 0.02 }
    ],
    subDishes: [{ subDishId: 'sauce-main', yieldPerPortion: 0.06 }]
  },
  {
    id: 'main-schnitzel',
    pool: 'main',
    name: 'Шницель',
    dishType: 'hot',
    yieldPerPortion: 0.3,
    ingredients: [
      { id: 'rice', name: 'Рис', category: 'grocery', bruttoPerPortion: 0.045 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.09 },
      { id: 'chicken-breast', name: 'Филе грудки', category: 'meat', bruttoPerPortion: 0.1 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.016 },
      { id: 'breadcrumbs', name: 'Сухари', category: 'grocery', bruttoPerPortion: 0.02 }
    ],
    subDishes: [{ subDishId: 'sauce-main', yieldPerPortion: 0.04 }]
  },
  {
    id: 'main-podzharka',
    pool: 'main',
    name: 'Поджарка',
    dishType: 'hot',
    yieldPerPortion: 0.13,
    yieldLabel: 'Выход поджарки',
    extraYields: [{ label: 'Выход макарон', perPortion: 0.15 }],
    ingredients: [
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.07, nettoPerPortion: 0.06 },
      { id: 'tenderloin', name: 'Вырезка', category: 'meat', bruttoPerPortion: 0.1 },
      { id: 'pasta', name: 'Макароны', category: 'grocery', bruttoPerPortion: 0.07 },
      { id: 'ketchup', name: 'Кетчуп', category: 'grocery', bruttoPerPortion: 0.02 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.001 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.2 }
    ]
  },

  // === Котлета + картофель ===
  {
    id: 'main-cutlet-potato',
    pool: 'main',
    name: 'Котлета + картофель',
    dishType: 'hot',
    yieldPerPortion: 0.25,
    yieldLabel: 'Общий выход',
    extraYields: [
      { label: 'Выход фарша', perPortion: 0.112 },
      { label: 'Выход приготовленной котлеты', perPortion: 0.09 },
      { label: 'Выход картофеля сырого', perPortion: 0.258 },
      { label: 'Выход приготовленного картофеля', perPortion: 0.16 }
    ],
    ingredients: [
      { id: 'karbonad', name: 'Карбонад', category: 'meat', bruttoPerPortion: 0.07, nettoPerPortion: 0.058 },
      { id: 'beef', name: 'Говядина', category: 'meat', bruttoPerPortion: 0.022, nettoPerPortion: 0.016 },
      {
        id: 'bread',
        name: 'Хлеб',
        category: 'grocery',
        bruttoPerPortion: 0.015,
        nettoPerPortion: 0.025,
        auditNote: 'Нетто (0.025) больше брутто (0.015) — с учётом размачивания'
      },
      { id: 'onion', name: 'Лук', category: 'vegetable', vegetableKey: 'onion', bruttoPerPortion: 0.02, nettoPerPortion: 0.016 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.007, nettoPerPortion: 0.006 },
      { id: 'breadcrumbs', name: 'Сухари панировочные', category: 'grocery', bruttoPerPortion: 0.005, nettoPerPortion: 0.005 },
      { id: 'black-pepper', name: 'Перец чёрный', category: 'spice', bruttoPerPortion: 0.0005, nettoPerPortion: 0.0005, precision: 4 },
      { id: 'salt-cutlet', name: 'Соль', note: 'в котлету', category: 'spice', bruttoPerPortion: 0.001, nettoPerPortion: 0.001 },
      { id: 'potato', name: 'Картофель свежий', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.246, nettoPerPortion: 0.16 },
      { id: 'sunflower-oil', name: 'Масло подсолнечное', category: 'grocery', bruttoPerPortion: 0.01, nettoPerPortion: 0.01 },
      { id: 'potato-spice', name: 'Приправа для картофеля', category: 'spice', bruttoPerPortion: 0.001, nettoPerPortion: 0.001 },
      { id: 'salt-potato', name: 'Соль', note: 'для картофеля', category: 'spice', bruttoPerPortion: 0.001, nettoPerPortion: 0.001 }
    ]
  },

  // === Холодные супы ===
  {
    id: 'main-svekolnik',
    pool: 'main',
    name: 'Свекольник',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'beetroot', name: 'Свекла', category: 'vegetable', vegetableKey: 'beetroot', bruttoPerPortion: 0.072, nettoPerPortion: 0.048 },
      { id: 'cucumber-fresh', name: 'Огурец свежий', category: 'vegetable', bruttoPerPortion: 0.045, nettoPerPortion: 0.04 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.02, nettoPerPortion: 0.02 },
      { id: 'dill', name: 'Укроп', category: 'vegetable', bruttoPerPortion: 0.007, nettoPerPortion: 0.005 },
      { id: 'green-onion', name: 'Лук зелёный', category: 'vegetable', bruttoPerPortion: 0.007, nettoPerPortion: 0.005 },
      { id: 'kefir', name: 'Кефир 3.2%', category: 'dairy', bruttoPerPortion: 0.07, nettoPerPortion: 0.07 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0015, precision: 4 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.06 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.000125, precision: 5 },
      { id: 'vinegar-9', name: 'Уксус 9%', category: 'grocery', bruttoPerPortion: 0.002 }
    ]
  },
  {
    id: 'main-okroshka',
    pool: 'main',
    name: 'Окрошка',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'kvass', name: 'Квас деревенский', category: 'other', bruttoPerPortion: 0.14, nettoPerPortion: 0.14 },
      { id: 'ham', name: 'Ветчина', category: 'meat', bruttoPerPortion: 0.026, nettoPerPortion: 0.02 },
      { id: 'egg', name: 'Яйцо', category: 'egg', bruttoPerPortion: 0.03, nettoPerPortion: 0.025 },
      { id: 'radish', name: 'Редис свежий', category: 'vegetable', bruttoPerPortion: 0.02, nettoPerPortion: 0.015 },
      { id: 'cucumber-fresh', name: 'Огурец свежий', category: 'vegetable', bruttoPerPortion: 0.02, nettoPerPortion: 0.02 },
      { id: 'potato', name: 'Картофель', category: 'vegetable', vegetableKey: 'potato', bruttoPerPortion: 0.025, nettoPerPortion: 0.015 },
      { id: 'green-onion', name: 'Лук зелёный', category: 'vegetable', bruttoPerPortion: 0.007, nettoPerPortion: 0.005 },
      { id: 'dill', name: 'Укроп', category: 'vegetable', bruttoPerPortion: 0.007, nettoPerPortion: 0.005 },
      { id: 'horseradish', name: 'Хрен столовый', category: 'spice', bruttoPerPortion: 0.005, nettoPerPortion: 0.005 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.0015, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.000125, precision: 5 }
    ]
  },
  {
    id: 'main-gazpacho',
    pool: 'main',
    name: 'Гаспачо',
    dishType: 'soup',
    yieldPerPortion: 0.25,
    ingredients: [
      { id: 'tomatoes-canned', name: 'Помидоры консервированные', category: 'vegetable', bruttoPerPortion: 0.12, nettoPerPortion: 0.108 },
      { id: 'cucumber-fresh', name: 'Огурец свежий', category: 'vegetable', bruttoPerPortion: 0.045, nettoPerPortion: 0.041 },
      { id: 'bell-pepper', name: 'Болгарский перец', category: 'vegetable', vegetableKey: 'bell_pepper', bruttoPerPortion: 0.04, nettoPerPortion: 0.03 },
      { id: 'water', name: 'Вода', category: 'water', bruttoPerPortion: 0.06 },
      { id: 'dill', name: 'Укроп', category: 'vegetable', bruttoPerPortion: 0.007, nettoPerPortion: 0.005 },
      { id: 'salt', name: 'Соль', category: 'spice', bruttoPerPortion: 0.002 },
      { id: 'sugar', name: 'Сахар', category: 'grocery', bruttoPerPortion: 0.003 },
      { id: 'garlic-granulated', name: 'Чеснок гранулированный', category: 'spice', bruttoPerPortion: 0.001 },
      { id: 'black-pepper', name: 'Перец чёрный молотый', category: 'spice', bruttoPerPortion: 0.0001, precision: 4 },
      { id: 'sorbate', name: 'Сорбат калия', category: 'spice', bruttoPerPortion: 0.000125, precision: 5 }
    ]
  }
]
