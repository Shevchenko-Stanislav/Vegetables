<script setup lang="ts">
import type { ShiftSheet } from '~/types/ttk'
import { calculateMeatSummary, formatKg } from '~/utils/calculator'

const props = defineProps<{
  sheets: ShiftSheet[]
  hideZeroPortions?: boolean
}>()

const summary = computed(() => calculateMeatSummary(props.sheets))

function showDish(portions: number): boolean {
  if (!props.hideZeroPortions) return true
  return portions > 0
}

const visibleMeatTotals = computed(() => {
  if (!props.hideZeroPortions) return summary.value.meatTotals
  return summary.value.meatTotals.filter((row) => row.kg > 0)
})
</script>

<template>
  <div class="space-y-5">
    <!-- Шапка сводного листа -->
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3">
      <div class="flex items-center gap-2.5">
        <div class="flex size-9 items-center justify-center rounded-lg bg-rose-600 text-white shrink-0">
          <UIcon name="i-lucide-beef" class="size-5" />
        </div>
        <div>
          <h2 class="text-base font-bold text-slate-900">
            Мясо и приправы
          </h2>
          <p class="text-xs text-slate-600">
            Автоматическая сводка по супам и вторым блюдам «Обеды Липецк» (без комбо и салатов)
          </p>
        </div>
      </div>
      <UBadge color="error" variant="subtle" size="md">
        Обеды Липецк
      </UBadge>
    </div>

    <div
      v-if="hideZeroPortions && !summary.hasAnyPortions"
      class="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500"
    >
      В текущей смене пока не указаны порции для мясных супов и вторых блюд «Обеды Липецк».
    </div>

    <template v-else>
      <!-- Итого по видам мяса -->
      <div class="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div class="border-b border-slate-200 bg-slate-50 px-4 py-2.5 flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-900">Итого по видам мяса (кг)</h3>
          <span class="text-xs text-slate-500">Сумма по всей смене</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
          <div
            v-for="row in visibleMeatTotals"
            :key="row.id"
            class="bg-white px-4 py-3 flex items-center justify-between gap-2"
          >
            <div class="min-w-0">
              <div class="text-sm font-semibold text-slate-900 truncate">{{ row.label }}</div>
              <div v-if="row.note" class="text-xs text-slate-500 truncate">{{ row.note }}</div>
            </div>
            <div
              class="text-base font-bold tabular-nums shrink-0"
              :class="row.kg > 0 ? 'text-rose-700' : 'text-slate-400'"
            >
              {{ formatKg(row.kg) }} кг
            </div>
          </div>
        </div>
      </div>

      <!-- Разбивка по блюдам (как в Excel «Мясо») -->
      <div class="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div class="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <h3 class="text-sm font-bold text-slate-900">Мясо и фарши по блюдам</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm border-collapse">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/50 text-xs text-slate-500">
                <th class="py-2 pl-4 pr-2 text-left font-semibold">Блюдо</th>
                <th class="py-2 px-2 text-right font-semibold w-20">Порции</th>
                <th class="py-2 pl-2 pr-4 text-left font-semibold">Состав / закладка (кг)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <!-- Поджарка -->
              <tr v-if="showDish(summary.podzharka.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900">Поджарка</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold">{{ summary.podzharka.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Вырезка: <strong>{{ formatKg(summary.podzharka.tenderloinKg) }}</strong></span>
                  </div>
                </td>
              </tr>

              <!-- Суп-лапша -->
              <tr v-if="showDish(summary.noodleSoup.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900">Суп-лапша</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold">{{ summary.noodleSoup.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Филе (нетто): <strong>{{ formatKg(summary.noodleSoup.filletNettoKg, 4) }}</strong></span>
                    <span>Готовое филе: <strong>{{ formatKg(summary.noodleSoup.filletCookedKg) }}</strong></span>
                  </div>
                </td>
              </tr>

              <!-- Борщ -->
              <tr v-if="showDish(summary.borsch.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900">Борщ</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold">{{ summary.borsch.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Вырезка (нетто): <strong>{{ formatKg(summary.borsch.tenderloinNettoKg) }}</strong></span>
                    <span>Готовая: <strong>{{ formatKg(summary.borsch.tenderloinCookedKg) }}</strong></span>
                  </div>
                </td>
              </tr>

              <!-- Биточки -->
              <tr v-if="showDish(summary.bitochki.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900 align-top">Биточки</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold align-top">{{ summary.bitochki.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Карбонад: <strong>{{ formatKg(summary.bitochki.karbonadKg) }}</strong></span>
                    <span>Говядина: <strong>{{ formatKg(summary.bitochki.beefKg) }}</strong></span>
                    <span>Лук (нетто): <strong>{{ formatKg(summary.bitochki.onionNettoKg, 4) }}</strong></span>
                    <span class="text-slate-600">(мясо+лук: <strong>{{ formatKg(summary.bitochki.meatAndOnionKg) }}</strong>)</span>
                    <span>Хлеб: <strong>{{ formatKg(summary.bitochki.breadKg) }}</strong></span>
                    <span>Яйцо: <strong>{{ formatKg(summary.bitochki.eggKg) }}</strong></span>
                    <span>Вода: <strong>{{ formatKg(summary.bitochki.waterKg) }}</strong></span>
                    <span class="text-rose-700 font-semibold">Выход фарша: {{ formatKg(summary.bitochki.minceYieldKg) }}</span>
                  </div>
                </td>
              </tr>

              <!-- Шницель -->
              <tr v-if="showDish(summary.schnitzel.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900 align-top">Шницель</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold align-top">{{ summary.schnitzel.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Филе: <strong>{{ formatKg(summary.schnitzel.filletKg) }}</strong></span>
                    <span>Яйцо: <strong>{{ formatKg(summary.schnitzel.eggKg) }}</strong></span>
                    <span>Сухари: <strong>{{ formatKg(summary.schnitzel.breadcrumbsKg) }}</strong></span>
                    <span
                      v-if="summary.bitochki.portions > 0 || summary.schnitzel.portions > 0"
                      class="text-amber-800 font-semibold"
                    >
                      Всего яиц (Биточки + Шницель): {{ formatKg(summary.bitochkiSchnitzelEggsKg) }}
                    </span>
                  </div>
                </td>
              </tr>

              <!-- Плов -->
              <tr v-if="showDish(summary.plov.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900">Плов</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold">{{ summary.plov.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Бедро кур. брутто: <strong>{{ formatKg(summary.plov.chickenThighBruttoKg) }}</strong></span>
                    <span>Бедро кур. нетто: <strong>{{ formatKg(summary.plov.chickenThighNettoKg) }}</strong></span>
                  </div>
                </td>
              </tr>

              <!-- Болоньезе -->
              <tr v-if="showDish(summary.bolognese.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900">Болоньезе</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold">{{ summary.bolognese.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Говядина: <strong>{{ formatKg(summary.bolognese.beefKg) }}</strong></span>
                    <span>Свинина: <strong>{{ formatKg(summary.bolognese.porkKg) }}</strong></span>
                    <span class="text-rose-700 font-semibold">Выход фарша: {{ formatKg(summary.bolognese.minceYieldKg) }}</span>
                  </div>
                </td>
              </tr>

              <!-- Солянка -->
              <tr v-if="showDish(summary.solyanka.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900">Солянка мясная</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold">{{ summary.solyanka.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Вырезка брутто: <strong>{{ formatKg(summary.solyanka.tenderloinBruttoKg) }}</strong></span>
                    <span>Готовая (нетто): <strong>{{ formatKg(summary.solyanka.tenderloinNettoKg) }}</strong></span>
                    <span>Колбаски: <strong>{{ formatKg(summary.solyanka.sausagesBruttoKg) }}</strong></span>
                  </div>
                </td>
              </tr>

              <!-- Фрикадельки -->
              <tr v-if="showDish(summary.meatballSoup.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900 align-top">Фрикадельки</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold align-top">{{ summary.meatballSoup.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Карбонад: <strong>{{ formatKg(summary.meatballSoup.karbonadNettoKg) }}</strong></span>
                    <span>Говядина: <strong>{{ formatKg(summary.meatballSoup.beefNettoKg) }}</strong></span>
                    <span>Лук: <strong>{{ formatKg(summary.meatballSoup.onionNettoKg) }}</strong></span>
                    <span>Яйцо: <strong>{{ formatKg(summary.meatballSoup.eggNettoKg) }}</strong></span>
                    <span class="text-rose-700 font-semibold">Выход фарша: {{ formatKg(summary.meatballSoup.minceYieldKg) }}</span>
                    <span class="text-slate-900 font-semibold">Кол-во шт.: {{ summary.meatballSoup.piecesCount }}</span>
                  </div>
                </td>
              </tr>

              <!-- Котлета + картофель (показываем если есть порции или если включён полный список) -->
              <tr v-if="showDish(summary.cutletPotato.portions)" class="hover:bg-slate-50/50">
                <td class="py-2.5 pl-4 pr-2 font-semibold text-slate-900 align-top">Котлета + картофель</td>
                <td class="py-2.5 px-2 text-right tabular-nums font-bold align-top">{{ summary.cutletPotato.portions }}</td>
                <td class="py-2.5 pl-2 pr-4">
                  <div class="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Карбонад: <strong>{{ formatKg(summary.cutletPotato.karbonadBruttoKg) }}</strong> (нетто {{ formatKg(summary.cutletPotato.karbonadNettoKg) }})</span>
                    <span>Говядина: <strong>{{ formatKg(summary.cutletPotato.beefBruttoKg) }}</strong> (нетто {{ formatKg(summary.cutletPotato.beefNettoKg) }})</span>
                    <span>Лук (нетто): <strong>{{ formatKg(summary.cutletPotato.onionNettoKg) }}</strong></span>
                    <span>Хлеб: <strong>{{ formatKg(summary.cutletPotato.breadBruttoKg) }}</strong></span>
                    <span>Яйцо: <strong>{{ formatKg(summary.cutletPotato.eggNettoKg) }}</strong></span>
                    <span class="text-rose-700 font-semibold">Выход фарша: {{ formatKg(summary.cutletPotato.minceYieldKg) }}</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Блок «Приправы» (как в строках 20–32 листа Мясо в Excel) -->
      <div class="rounded-xl border border-amber-200 bg-white shadow-xs overflow-hidden">
        <div class="border-b border-amber-200 bg-amber-50/70 px-4 py-2.5 flex items-center gap-2">
          <UIcon name="i-lucide-sparkles" class="size-4 text-amber-700" />
          <h3 class="text-sm font-bold text-amber-950">Приправы (Плов, Болоньезе, Паста карбонара)</h3>
        </div>

        <div class="divide-y divide-slate-200">
          <!-- Плов -->
          <div v-if="showDish(summary.spices.plov.portions)" class="p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="font-semibold text-slate-900">Плов</span>
              <span class="text-xs font-semibold text-slate-600">Порции: <strong class="text-slate-900">{{ summary.spices.plov.portions }}</strong></span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-xs text-slate-500">
                    <th class="py-1.5 pr-3 text-left font-medium">Приправа для плова</th>
                    <th class="py-1.5 px-3 text-right font-medium">Чеснок</th>
                    <th class="py-1.5 px-3 text-right font-medium">Перец чёрный мол.</th>
                    <th class="py-1.5 px-3 text-right font-medium">Соль</th>
                    <th class="py-1.5 pl-3 text-right font-medium">Вода</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="font-semibold tabular-nums">
                    <td class="py-1.5 pr-3">{{ formatKg(summary.spices.plov.plovSpiceKg, 4) }}</td>
                    <td class="py-1.5 px-3 text-right">{{ formatKg(summary.spices.plov.garlicKg, 4) }}</td>
                    <td class="py-1.5 px-3 text-right">{{ formatKg(summary.spices.plov.blackPepperKg, 4) }}</td>
                    <td class="py-1.5 px-3 text-right">{{ formatKg(summary.spices.plov.saltKg, 4) }}</td>
                    <td class="py-1.5 pl-3 text-right">{{ formatKg(summary.spices.plov.waterKg) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Болоньезе -->
          <div v-if="showDish(summary.spices.bolognese.portions)" class="p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="font-semibold text-slate-900">Болоньезе</span>
              <span class="text-xs font-semibold text-slate-600">Порции: <strong class="text-slate-900">{{ summary.spices.bolognese.portions }}</strong></span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-xs text-slate-500">
                    <th class="py-1.5 pr-3 text-left font-medium">Чеснок</th>
                    <th class="py-1.5 px-3 text-right font-medium">Перец чёрный мол.</th>
                    <th class="py-1.5 px-3 text-right font-medium">Итальянские травы</th>
                    <th class="py-1.5 px-3 text-right font-medium">Соль</th>
                    <th class="py-1.5 pl-3 text-right font-medium">Сыр пармезан</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="font-semibold tabular-nums">
                    <td class="py-1.5 pr-3">{{ formatKg(summary.spices.bolognese.garlicKg, 4) }}</td>
                    <td class="py-1.5 px-3 text-right">{{ formatKg(summary.spices.bolognese.blackPepperKg, 4) }}</td>
                    <td class="py-1.5 px-3 text-right">{{ formatKg(summary.spices.bolognese.italianHerbsKg, 4) }}</td>
                    <td class="py-1.5 px-3 text-right">{{ formatKg(summary.spices.bolognese.saltKg) }}</td>
                    <td class="py-1.5 pl-3 text-right">{{ formatKg(summary.spices.bolognese.parmesanKg) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Паста карбонара -->
          <div v-if="showDish(summary.spices.carbonara.portions)" class="p-4">
            <div class="flex items-center justify-between mb-2">
              <span class="font-semibold text-slate-900">Паста карбонара</span>
              <span class="text-xs font-semibold text-slate-600">Порции: <strong class="text-slate-900">{{ summary.spices.carbonara.portions }}</strong></span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 text-xs text-slate-500">
                    <th class="py-1.5 pr-2 text-left font-medium">Замес</th>
                    <th class="py-1.5 px-2 text-right font-medium">Бекон брутто</th>
                    <th class="py-1.5 px-2 text-right font-medium">Бекон, пачек</th>
                    <th class="py-1.5 px-2 text-right font-medium">Сливки</th>
                    <th class="py-1.5 px-2 text-right font-medium">Чеснок</th>
                    <th class="py-1.5 px-2 text-right font-medium">Перец чёрн.</th>
                    <th class="py-1.5 pl-2 text-right font-medium">Пармезан</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 tabular-nums">
                  <tr class="font-bold text-slate-900">
                    <td class="py-1.5 pr-2">Всего</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.baconBruttoKg) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ summary.spices.carbonara.baconPacks.toFixed(2) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.creamKg) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.garlicKg, 4) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.blackPepperKg, 4) }}</td>
                    <td class="py-1.5 pl-2 text-right">{{ formatKg(summary.spices.carbonara.parmesanKg) }}</td>
                  </tr>
                  <tr class="text-slate-600 bg-slate-50/60">
                    <td class="py-1.5 pr-2 font-medium">Половина (1/2)</td>
                    <td class="py-1.5 px-2 text-right">—</td>
                    <td class="py-1.5 px-2 text-right">{{ summary.spices.carbonara.half.baconPacks.toFixed(2) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.half.creamKg) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.half.garlicKg, 4) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.half.blackPepperKg, 4) }}</td>
                    <td class="py-1.5 pl-2 text-right">{{ formatKg(summary.spices.carbonara.half.parmesanKg) }}</td>
                  </tr>
                  <tr class="text-slate-600 bg-slate-50/60">
                    <td class="py-1.5 pr-2 font-medium">Половина (2/2)</td>
                    <td class="py-1.5 px-2 text-right">—</td>
                    <td class="py-1.5 px-2 text-right">{{ summary.spices.carbonara.half.baconPacks.toFixed(2) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.half.creamKg) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.half.garlicKg, 4) }}</td>
                    <td class="py-1.5 px-2 text-right">{{ formatKg(summary.spices.carbonara.half.blackPepperKg, 4) }}</td>
                    <td class="py-1.5 pl-2 text-right">{{ formatKg(summary.spices.carbonara.half.parmesanKg) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
