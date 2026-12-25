<script setup lang="ts">
import type { ShiftSheet } from '~/types/ttk'
import { DISH_MAP } from '~/data/seed'
import {
  calculateDish,
  calculateMeatSummary,
  calculateVegetablesReception,
  calculateVegetablesSummary,
  formatKg,
  type CalculatedDish,
  type CalculatedIngredient
} from '~/utils/calculator'

const props = defineProps<{
  sheets: ShiftSheet[]
  allShiftSheets: ShiftSheet[]
  includeMeatSummary?: boolean
  includeVegetablesReception?: boolean
}>()

interface PreparedPrintSheet {
  sheet: ShiftSheet
  dishes: CalculatedDish[]
  vegetables: ReturnType<typeof calculateVegetablesSummary>
}

const preparedSheets = computed<PreparedPrintSheet[]>(() =>
  props.sheets.map((sheet) => {
    const dishes = sheet.items
      .map((item) => {
        const dish = DISH_MAP[item.dishId]
        return dish ? calculateDish(dish, item.portions) : null
      })
      .filter((d): d is CalculatedDish => d !== null)

    return {
      sheet,
      dishes,
      vegetables: sheet.showVegetablesSummary ? calculateVegetablesSummary(dishes) : []
    }
  })
)

const meatSummary = computed(() =>
  props.includeMeatSummary ? calculateMeatSummary(props.allShiftSheets) : null
)

const vegetablesReception = computed(() =>
  props.includeVegetablesReception ? calculateVegetablesReception(props.allShiftSheets) : null
)

const totalPages = computed(() => {
  return (
    preparedSheets.value.length
    + (props.includeMeatSummary ? 1 : 0)
    + (props.includeVegetablesReception ? 1 : 0)
  )
})

const meatPageNumber = computed(() => preparedSheets.value.length + 1)
const vegPageNumber = computed(() =>
  preparedSheets.value.length + (props.includeMeatSummary ? 1 : 0) + 1
)

function splitHalf<T>(arr: T[]): [T[], T[]] {
  const mid = Math.ceil(arr.length / 2)
  return [arr.slice(0, mid), arr.slice(mid)]
}

function formatIngCell(ing: CalculatedIngredient, col: 'brutto' | 'netto' | 'cooked'): string {
  const v = col === 'brutto' ? ing.bruttoKg : col === 'netto' ? ing.nettoKg : ing.cookedKg
  return v !== undefined ? formatKg(v, ing.precision) : '—'
}
</script>

<template>
  <div class="print-only">
    <!-- Обычные листы ТТК -->
    <section
      v-for="(ps, sheetIdx) in preparedSheets"
      :key="ps.sheet.id"
      class="print-page"
    >
      <!-- Заголовок листа А4 -->
      <header class="flex items-baseline justify-between border-b-2 border-black pb-1 mb-2">
        <div class="font-bold text-[12pt] leading-tight">
          {{ ps.sheet.title }}
          <span class="font-normal text-[9pt] text-slate-700 ml-2">
            ({{ ps.sheet.pool === 'combo' ? 'Комбо' : ps.sheet.pool === 'main' ? 'Обеды Липецк' : 'Смешанный' }})
          </span>
        </div>
        <div class="text-[8.5pt] text-slate-700">
          Лист {{ sheetIdx + 1 }}/{{ totalPages }}
        </div>
      </header>

      <!-- Карточки блюд (до 5 на лист) -->
      <div class="space-y-2">
        <article
          v-for="cd in ps.dishes"
          :key="cd.dish.id"
          class="print-card border border-slate-800 rounded"
        >
          <!-- Шапка блюда -->
          <div class="flex flex-wrap items-baseline justify-between gap-2 bg-slate-100 border-b border-slate-800 px-2 py-1">
            <div class="font-bold text-[10pt]">
              {{ cd.dish.name }}
            </div>
            <div class="flex flex-wrap items-baseline gap-x-3 text-[8.5pt]">
              <span>Порции: <strong class="text-[10pt]">{{ cd.portions }}</strong></span>
              <span>{{ cd.yieldLabel }}: <strong>{{ formatKg(cd.yieldKg) }} кг</strong></span>
              <span v-for="ey in cd.extraYields" :key="ey.label">
                {{ ey.label }}: <strong>{{ formatKg(ey.kg) }} кг</strong>
              </span>
            </div>
          </div>

          <!-- Ингредиенты в 2 компактные колонки -->
          <div class="grid grid-cols-2 divide-x divide-slate-400">
            <div
              v-for="(half, halfIdx) in splitHalf(cd.ingredients)"
              :key="halfIdx"
            >
              <table class="w-full border-collapse text-[8pt]">
                <thead>
                  <tr class="border-b border-slate-400 bg-slate-50 text-[7pt] text-slate-700">
                    <th class="py-0.5 px-1.5 text-left font-semibold">Ингредиент</th>
                    <th v-if="cd.hasBrutto" class="py-0.5 px-1 text-right font-semibold w-14">Брутто</th>
                    <th v-if="cd.hasNetto" class="py-0.5 px-1 text-right font-semibold w-14">Нетто</th>
                    <th v-if="cd.hasCooked" class="py-0.5 px-1 text-right font-semibold w-14">Готов.</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  <tr v-for="ing in half" :key="ing.spec.id">
                    <td class="py-0.5 px-1.5 leading-tight">
                      {{ ing.spec.name }}<span v-if="ing.spec.note" class="text-[7pt] text-slate-600"> ({{ ing.spec.note }})</span>
                    </td>
                    <td v-if="cd.hasBrutto" class="py-0.5 px-1 text-right tabular-nums font-semibold">
                      {{ formatIngCell(ing, 'brutto') }}
                    </td>
                    <td v-if="cd.hasNetto" class="py-0.5 px-1 text-right tabular-nums font-semibold">
                      {{ formatIngCell(ing, 'netto') }}
                    </td>
                    <td v-if="cd.hasCooked" class="py-0.5 px-1 text-right tabular-nums font-semibold">
                      {{ formatIngCell(ing, 'cooked') }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Встроенное подблюдо «Соус» -->
          <div
            v-for="sub in cd.subDishes"
            :key="sub.subDish.id"
            class="border-t border-slate-700"
          >
            <div class="flex items-baseline justify-between bg-slate-50 border-b border-slate-400 px-2 py-0.5 text-[8pt]">
              <span class="font-bold">{{ sub.subDish.name }} ({{ cd.dish.name }})</span>
              <span>Выход соуса: <strong>{{ formatKg(sub.yieldKg) }} кг</strong></span>
            </div>
            <div class="grid grid-cols-2 divide-x divide-slate-400">
              <div
                v-for="(half, halfIdx) in splitHalf(sub.ingredients)"
                :key="halfIdx"
              >
                <table class="w-full border-collapse text-[7.5pt]">
                  <thead>
                    <tr class="border-b border-slate-300 text-[7pt] text-slate-600">
                      <th class="py-0.5 px-1.5 text-left font-semibold">Ингредиент</th>
                      <th v-if="sub.hasBrutto" class="py-0.5 px-1 text-right font-semibold w-14">Брутто</th>
                      <th v-if="sub.hasNetto" class="py-0.5 px-1 text-right font-semibold w-14">Нетто</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-200">
                    <tr v-for="ing in half" :key="ing.spec.id">
                      <td class="py-0.5 px-1.5 leading-tight">{{ ing.spec.name }}</td>
                      <td v-if="sub.hasBrutto" class="py-0.5 px-1 text-right tabular-nums font-semibold">
                        {{ formatIngCell(ing, 'brutto') }}
                      </td>
                      <td v-if="sub.hasNetto" class="py-0.5 px-1 text-right tabular-nums font-semibold">
                        {{ formatIngCell(ing, 'netto') }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- Мини-сводка «Овощи по листу» -->
      <div
        v-if="ps.vegetables.length > 0"
        class="print-card mt-2 border border-slate-800 rounded"
      >
        <div class="bg-slate-100 border-b border-slate-700 px-2 py-0.5 text-[8.5pt] font-bold">
          Овощи по листу (итого, кг)
        </div>
        <div class="grid grid-cols-2 divide-x divide-slate-400">
          <div
            v-for="(half, halfIdx) in splitHalf(ps.vegetables)"
            :key="halfIdx"
          >
            <table class="w-full border-collapse text-[8pt]">
              <thead>
                <tr class="border-b border-slate-300 text-[7pt] text-slate-600">
                  <th class="py-0.5 px-1.5 text-left font-semibold">Овощ</th>
                  <th class="py-0.5 px-1 text-right font-semibold w-16">Брутто</th>
                  <th class="py-0.5 px-1 text-right font-semibold w-16">Нетто</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="row in half" :key="row.key">
                  <td class="py-0.5 px-1.5 font-medium">{{ row.label }}</td>
                  <td class="py-0.5 px-1 text-right tabular-nums font-bold">{{ formatKg(row.bruttoKg) }}</td>
                  <td class="py-0.5 px-1 text-right tabular-nums font-bold">{{ formatKg(row.nettoKg) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Сводная страница А4: Мясо и приправы -->
    <section
      v-if="includeMeatSummary && meatSummary"
      class="print-page"
    >
      <header class="flex items-baseline justify-between border-b-2 border-black pb-1 mb-2">
        <div class="font-bold text-[12pt] leading-tight">
          Мясо и приправы
          <span class="font-normal text-[9pt] text-slate-700 ml-2">(Обеды Липецк — супы и вторые)</span>
        </div>
        <div class="text-[8.5pt] text-slate-700">
          Лист {{ meatPageNumber }}/{{ totalPages }}
        </div>
      </header>

      <!-- Итого по видам мяса -->
      <div class="print-card border border-slate-800 rounded mb-2">
        <div class="bg-slate-100 border-b border-slate-700 px-2 py-0.5 text-[9pt] font-bold">
          Итого по видам мяса (кг)
        </div>
        <div class="grid grid-cols-2 divide-x divide-slate-400">
          <div v-for="(half, idx) in splitHalf(meatSummary.meatTotals)" :key="idx">
            <table class="w-full border-collapse text-[8.5pt]">
              <tbody class="divide-y divide-slate-200">
                <tr v-for="row in half" :key="row.id">
                  <td class="py-0.5 px-1.5 font-medium">{{ row.label }}</td>
                  <td class="py-0.5 px-1.5 text-right tabular-nums font-bold w-20">{{ formatKg(row.kg) }} кг</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Мясо по блюдам -->
      <div class="print-card border border-slate-800 rounded mb-2">
        <div class="bg-slate-100 border-b border-slate-700 px-2 py-0.5 text-[9pt] font-bold">
          Мясо и фарши по блюдам (кг)
        </div>
        <table class="w-full border-collapse text-[8pt]">
          <thead>
            <tr class="border-b border-slate-400 bg-slate-50 text-[7.5pt] text-slate-700">
              <th class="py-0.5 px-1.5 text-left font-semibold w-32">Блюдо</th>
              <th class="py-0.5 px-1 text-right font-semibold w-14">Порц.</th>
              <th class="py-0.5 px-1.5 text-left font-semibold">Состав / закладка</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr>
              <td class="py-1 px-1.5 font-semibold">Поджарка</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.podzharka.portions }}</td>
              <td class="py-1 px-1.5">Вырезка: <strong>{{ formatKg(meatSummary.podzharka.tenderloinKg) }}</strong></td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Суп-лапша</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.noodleSoup.portions }}</td>
              <td class="py-1 px-1.5">
                Филе (нетто): <strong>{{ formatKg(meatSummary.noodleSoup.filletNettoKg, 4) }}</strong> •
                Готовое филе: <strong>{{ formatKg(meatSummary.noodleSoup.filletCookedKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Борщ</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.borsch.portions }}</td>
              <td class="py-1 px-1.5">
                Вырезка (нетто): <strong>{{ formatKg(meatSummary.borsch.tenderloinNettoKg) }}</strong> •
                Готовая: <strong>{{ formatKg(meatSummary.borsch.tenderloinCookedKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Биточки</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.bitochki.portions }}</td>
              <td class="py-1 px-1.5">
                Карбонад: <strong>{{ formatKg(meatSummary.bitochki.karbonadKg) }}</strong> •
                Говядина: <strong>{{ formatKg(meatSummary.bitochki.beefKg) }}</strong> •
                Лук: <strong>{{ formatKg(meatSummary.bitochki.onionNettoKg, 4) }}</strong>
                (всего {{ formatKg(meatSummary.bitochki.meatAndOnionKg) }}) •
                Хлеб: <strong>{{ formatKg(meatSummary.bitochki.breadKg) }}</strong> •
                Яйцо: <strong>{{ formatKg(meatSummary.bitochki.eggKg) }}</strong> •
                Вода: <strong>{{ formatKg(meatSummary.bitochki.waterKg) }}</strong> •
                <strong>Выход фарша: {{ formatKg(meatSummary.bitochki.minceYieldKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Шницель</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.schnitzel.portions }}</td>
              <td class="py-1 px-1.5">
                Филе: <strong>{{ formatKg(meatSummary.schnitzel.filletKg) }}</strong> •
                Яйцо: <strong>{{ formatKg(meatSummary.schnitzel.eggKg) }}</strong> •
                Сухари: <strong>{{ formatKg(meatSummary.schnitzel.breadcrumbsKg) }}</strong> •
                <strong>Всего яиц (Биточки + Шницель): {{ formatKg(meatSummary.bitochkiSchnitzelEggsKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Плов</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.plov.portions }}</td>
              <td class="py-1 px-1.5">
                Бедро кур. брутто: <strong>{{ formatKg(meatSummary.plov.chickenThighBruttoKg) }}</strong> •
                нетто: <strong>{{ formatKg(meatSummary.plov.chickenThighNettoKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Болоньезе</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.bolognese.portions }}</td>
              <td class="py-1 px-1.5">
                Говядина: <strong>{{ formatKg(meatSummary.bolognese.beefKg) }}</strong> •
                Свинина: <strong>{{ formatKg(meatSummary.bolognese.porkKg) }}</strong> •
                <strong>Выход фарша: {{ formatKg(meatSummary.bolognese.minceYieldKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Солянка мясная</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.solyanka.portions }}</td>
              <td class="py-1 px-1.5">
                Вырезка брутто: <strong>{{ formatKg(meatSummary.solyanka.tenderloinBruttoKg) }}</strong> •
                Готовая (нетто): <strong>{{ formatKg(meatSummary.solyanka.tenderloinNettoKg) }}</strong> •
                Колбаски: <strong>{{ formatKg(meatSummary.solyanka.sausagesBruttoKg) }}</strong>
              </td>
            </tr>
            <tr>
              <td class="py-1 px-1.5 font-semibold">Фрикадельки</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.meatballSoup.portions }}</td>
              <td class="py-1 px-1.5">
                Карбонад: <strong>{{ formatKg(meatSummary.meatballSoup.karbonadNettoKg) }}</strong> •
                Говядина: <strong>{{ formatKg(meatSummary.meatballSoup.beefNettoKg) }}</strong> •
                Лук: <strong>{{ formatKg(meatSummary.meatballSoup.onionNettoKg) }}</strong> •
                Яйцо: <strong>{{ formatKg(meatSummary.meatballSoup.eggNettoKg) }}</strong> •
                <strong>Выход фарша: {{ formatKg(meatSummary.meatballSoup.minceYieldKg) }}</strong> •
                <strong>Кол-во шт.: {{ meatSummary.meatballSoup.piecesCount }}</strong>
              </td>
            </tr>
            <tr v-if="meatSummary.cutletPotato.portions > 0">
              <td class="py-1 px-1.5 font-semibold">Котлета + картоф.</td>
              <td class="py-1 px-1 text-right tabular-nums font-bold">{{ meatSummary.cutletPotato.portions }}</td>
              <td class="py-1 px-1.5">
                Карбонад: <strong>{{ formatKg(meatSummary.cutletPotato.karbonadBruttoKg) }}</strong> •
                Говядина: <strong>{{ formatKg(meatSummary.cutletPotato.beefBruttoKg) }}</strong> •
                Лук: <strong>{{ formatKg(meatSummary.cutletPotato.onionNettoKg) }}</strong> •
                Хлеб: <strong>{{ formatKg(meatSummary.cutletPotato.breadBruttoKg) }}</strong> •
                Яйцо: <strong>{{ formatKg(meatSummary.cutletPotato.eggNettoKg) }}</strong> •
                <strong>Выход фарша: {{ formatKg(meatSummary.cutletPotato.minceYieldKg) }}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Блок Приправы -->
      <div class="print-card border border-slate-800 rounded">
        <div class="bg-slate-100 border-b border-slate-700 px-2 py-0.5 text-[9pt] font-bold">
          Приправы
        </div>
        <div class="divide-y divide-slate-400 text-[8pt]">
          <div class="p-1.5">
            <div class="font-bold mb-0.5">Плов (порции: {{ meatSummary.spices.plov.portions }})</div>
            <div class="flex flex-wrap gap-x-4">
              <span>Приправа для плова: <strong>{{ formatKg(meatSummary.spices.plov.plovSpiceKg, 4) }}</strong></span>
              <span>Чеснок: <strong>{{ formatKg(meatSummary.spices.plov.garlicKg, 4) }}</strong></span>
              <span>Перец чёрный мол.: <strong>{{ formatKg(meatSummary.spices.plov.blackPepperKg, 4) }}</strong></span>
              <span>Соль: <strong>{{ formatKg(meatSummary.spices.plov.saltKg, 4) }}</strong></span>
              <span>Вода: <strong>{{ formatKg(meatSummary.spices.plov.waterKg) }}</strong></span>
            </div>
          </div>
          <div class="p-1.5">
            <div class="font-bold mb-0.5">Болоньезе (порции: {{ meatSummary.spices.bolognese.portions }})</div>
            <div class="flex flex-wrap gap-x-4">
              <span>Чеснок: <strong>{{ formatKg(meatSummary.spices.bolognese.garlicKg, 4) }}</strong></span>
              <span>Перец чёрный мол.: <strong>{{ formatKg(meatSummary.spices.bolognese.blackPepperKg, 4) }}</strong></span>
              <span>Итальянские травы: <strong>{{ formatKg(meatSummary.spices.bolognese.italianHerbsKg, 4) }}</strong></span>
              <span>Соль: <strong>{{ formatKg(meatSummary.spices.bolognese.saltKg) }}</strong></span>
              <span>Сыр пармезан: <strong>{{ formatKg(meatSummary.spices.bolognese.parmesanKg) }}</strong></span>
            </div>
          </div>
          <div class="p-1.5">
            <div class="font-bold mb-0.5">Паста карбонара (порции: {{ meatSummary.spices.carbonara.portions }})</div>
            <table class="w-full border-collapse text-[7.5pt]">
              <thead>
                <tr class="border-b border-slate-300 text-slate-600">
                  <th class="py-0.5 pr-1 text-left">Замес</th>
                  <th class="py-0.5 px-1 text-right">Бекон (кг)</th>
                  <th class="py-0.5 px-1 text-right">Бекон (пач.)</th>
                  <th class="py-0.5 px-1 text-right">Сливки</th>
                  <th class="py-0.5 px-1 text-right">Чеснок</th>
                  <th class="py-0.5 px-1 text-right">Перец</th>
                  <th class="py-0.5 pl-1 text-right">Пармезан</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 tabular-nums">
                <tr class="font-bold">
                  <td class="py-0.5 pr-1">Всего</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.baconBruttoKg) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ meatSummary.spices.carbonara.baconPacks.toFixed(2) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.creamKg) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.garlicKg, 4) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.blackPepperKg, 4) }}</td>
                  <td class="py-0.5 pl-1 text-right">{{ formatKg(meatSummary.spices.carbonara.parmesanKg) }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 pr-1">Половина 1/2</td>
                  <td class="py-0.5 px-1 text-right">—</td>
                  <td class="py-0.5 px-1 text-right">{{ meatSummary.spices.carbonara.half.baconPacks.toFixed(2) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.creamKg) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.garlicKg, 4) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.blackPepperKg, 4) }}</td>
                  <td class="py-0.5 pl-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.parmesanKg) }}</td>
                </tr>
                <tr>
                  <td class="py-0.5 pr-1">Половина 2/2</td>
                  <td class="py-0.5 px-1 text-right">—</td>
                  <td class="py-0.5 px-1 text-right">{{ meatSummary.spices.carbonara.half.baconPacks.toFixed(2) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.creamKg) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.garlicKg, 4) }}</td>
                  <td class="py-0.5 px-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.blackPepperKg, 4) }}</td>
                  <td class="py-0.5 pl-1 text-right">{{ formatKg(meatSummary.spices.carbonara.half.parmesanKg) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- Сводная страница А4: Приемка овощей -->
    <section
      v-if="includeVegetablesReception && vegetablesReception"
      class="print-page"
    >
      <header class="flex items-baseline justify-between border-b-2 border-black pb-1 mb-3">
        <div class="font-bold text-[12pt] leading-tight">
          Приемка овощей
          <span class="font-normal text-[9pt] text-slate-700 ml-2">(Обеды Липецк — супы и вторые, без салатов)</span>
        </div>
        <div class="text-[8.5pt] text-slate-700">
          Лист {{ vegPageNumber }}/{{ totalPages }}
        </div>
      </header>

      <div class="grid grid-cols-3 gap-4 items-start">
        <div class="col-span-2 border border-slate-800 rounded">
          <div class="bg-slate-100 border-b border-slate-700 px-2.5 py-1 text-[9.5pt] font-bold">
            Овощи и грибы (кг)
          </div>
          <table class="w-full border-collapse text-[9.5pt]">
            <thead>
              <tr class="border-b border-slate-400 bg-slate-50 text-[8.5pt] text-slate-700">
                <th class="py-1.5 px-2.5 text-left font-semibold">Овощ</th>
                <th class="py-1.5 px-2.5 text-right font-semibold w-28">Брутто, кг</th>
                <th class="py-1.5 px-2.5 text-right font-semibold w-28">Нетто, кг</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="row in vegetablesReception.vegetables" :key="row.key">
                <td class="py-1.5 px-2.5 font-medium">{{ row.label }}</td>
                <td class="py-1.5 px-2.5 text-right tabular-nums font-bold">{{ formatKg(row.bruttoKg) }}</td>
                <td class="py-1.5 px-2.5 text-right tabular-nums font-semibold">
                  {{ row.nettoKg > 0 ? formatKg(row.nettoKg) : '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="border border-slate-800 rounded">
          <div class="bg-slate-100 border-b border-slate-700 px-2.5 py-1 text-[9.5pt] font-bold">
            Яйца (без салатов)
          </div>
          <table class="w-full border-collapse text-[9.5pt]">
            <tbody class="divide-y divide-slate-200">
              <tr>
                <td class="py-2 px-2.5 font-medium">Яйца, кг</td>
                <td class="py-2 px-2.5 text-right tabular-nums font-bold">{{ formatKg(vegetablesReception.eggsKg) }}</td>
              </tr>
              <tr>
                <td class="py-2 px-2.5 font-medium">Яйца, шт</td>
                <td class="py-2 px-2.5 text-right tabular-nums font-bold text-[11pt]">{{ vegetablesReception.eggsPieces }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>
</template>
