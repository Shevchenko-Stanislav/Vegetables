<script setup lang="ts">
import type { VegetableSummaryRow } from '~/utils/calculator'
import { formatKg } from '~/utils/calculator'

defineProps<{
  rows: VegetableSummaryRow[]
}>()
</script>

<template>
  <div
    v-if="rows.length > 0"
    class="rounded-xl border border-emerald-200 bg-emerald-50/40 overflow-hidden"
  >
    <div class="flex items-center gap-2 border-b border-emerald-200/80 bg-emerald-50 px-4 py-2.5">
      <UIcon name="i-lucide-carrot" class="size-4 text-emerald-700" />
      <h3 class="text-sm font-semibold text-emerald-950">Овощи по листу (итого)</h3>
    </div>
    <table class="w-full text-sm border-collapse">
      <thead>
        <tr class="border-b border-emerald-200/60 text-xs text-emerald-900/70">
          <th class="py-1.5 pl-4 pr-2 text-left font-medium">Овощ</th>
          <th class="py-1.5 px-2 text-right font-medium w-28">Брутто, кг</th>
          <th class="py-1.5 pl-2 pr-4 text-right font-medium w-28">Нетто, кг</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-emerald-100">
        <tr v-for="row in rows" :key="row.key">
          <td class="py-1.5 pl-4 pr-2 font-medium text-slate-800">{{ row.label }}</td>
          <td class="py-1.5 px-2 text-right tabular-nums font-semibold text-slate-900">
            {{ formatKg(row.bruttoKg) }}
          </td>
          <td class="py-1.5 pl-2 pr-4 text-right tabular-nums font-semibold text-slate-900">
            {{ formatKg(row.nettoKg) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
