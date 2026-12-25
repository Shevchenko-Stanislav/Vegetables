<script setup lang="ts">
import type { ShiftSheet } from '~/types/ttk'
import { calculateVegetablesReception, formatKg } from '~/utils/calculator'

const props = defineProps<{
  sheets: ShiftSheet[]
}>()

const reception = computed(() => calculateVegetablesReception(props.sheets))
</script>

<template>
  <div class="space-y-4">
    <!-- Шапка листа -->
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
      <div class="flex items-center gap-2.5">
        <div class="flex size-9 items-center justify-center rounded-lg bg-emerald-600 text-white shrink-0">
          <UIcon name="i-lucide-carrot" class="size-5" />
        </div>
        <div>
          <h2 class="text-base font-bold text-slate-900">
            Приемка овощей
          </h2>
          <p class="text-xs text-slate-600">
            Овощи и яйца по супам и вторым блюдам «Обеды Липецк» (салаты и комбо не учитываются)
          </p>
        </div>
      </div>
      <UBadge color="primary" variant="subtle" size="md">
        Обеды Липецк
      </UBadge>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
      <!-- Таблица овощей -->
      <div class="lg:col-span-2 rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div class="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
          <h3 class="text-sm font-bold text-slate-900">Овощи и грибы (кг)</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm border-collapse">
            <thead>
              <tr class="border-b border-slate-200 bg-slate-50/40 text-xs text-slate-500">
                <th class="py-2.5 pl-4 pr-2 text-left font-semibold">Овощ</th>
                <th class="py-2.5 px-3 text-right font-semibold w-28">Брутто, кг</th>
                <th class="py-2.5 pl-3 pr-4 text-right font-semibold w-28">Нетто, кг</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="row in reception.vegetables"
                :key="row.key"
                class="hover:bg-slate-50/50"
              >
                <td class="py-2.5 pl-4 pr-2 font-medium text-slate-900">
                  {{ row.label }}
                </td>
                <td
                  class="py-2.5 px-3 text-right tabular-nums text-base font-bold"
                  :class="row.bruttoKg > 0 ? 'text-slate-900' : 'text-slate-400'"
                >
                  {{ formatKg(row.bruttoKg) }}
                </td>
                <td
                  class="py-2.5 pl-3 pr-4 text-right tabular-nums text-base font-semibold"
                  :class="row.nettoKg > 0 ? 'text-slate-700' : 'text-slate-400'"
                >
                  {{ row.nettoKg > 0 ? formatKg(row.nettoKg) : '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Блок яиц -->
      <div class="rounded-xl border border-amber-200 bg-white shadow-xs overflow-hidden">
        <div class="border-b border-amber-200 bg-amber-50/70 px-4 py-2.5 flex items-center gap-2">
          <UIcon name="i-lucide-egg" class="size-4 text-amber-700" />
          <h3 class="text-sm font-bold text-amber-950">Яйца (супы и вторые)</h3>
        </div>
        <div class="p-4 space-y-3">
          <div class="flex items-baseline justify-between border-b border-slate-100 pb-2.5">
            <span class="text-sm text-slate-600">Яйца, кг</span>
            <span
              class="text-xl font-bold tabular-nums"
              :class="reception.eggsKg > 0 ? 'text-slate-900' : 'text-slate-400'"
            >
              {{ formatKg(reception.eggsKg) }} кг
            </span>
          </div>
          <div class="flex items-baseline justify-between">
            <span class="text-sm text-slate-600">Яйца, шт</span>
            <span
              class="text-2xl font-bold tabular-nums"
              :class="reception.eggsPieces > 0 ? 'text-amber-700' : 'text-slate-400'"
            >
              {{ reception.eggsPieces }} шт
            </span>
          </div>
          <p class="text-[11px] text-slate-500 pt-1">
            Расчёт: округление вверх из расчёта 55 г на 1 яйцо (без учёта салатов).
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
