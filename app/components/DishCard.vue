<script setup lang="ts">
import type { Dish } from '~/types/ttk'
import { calculateDish, formatKg } from '~/utils/calculator'

const props = defineProps<{
  dish: Dish
  portions: number | null
}>()

const emit = defineEmits<{
  'update:portions': [value: number | null]
}>()

const calculated = computed(() => calculateDish(props.dish, props.portions))

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value.trim()
  if (raw === '') {
    emit('update:portions', null)
    return
  }
  const num = Number(raw)
  if (!Number.isNaN(num) && num >= 0) {
    emit('update:portions', Math.floor(num))
  }
}

function adjustPortions(delta: number) {
  const current = props.portions ?? 0
  const next = Math.max(0, current + delta)
  emit('update:portions', next === 0 ? null : next)
}

function clearPortions() {
  emit('update:portions', null)
}
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
    <!-- Шапка карточки -->
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-base font-semibold text-slate-900 leading-snug">
            {{ dish.name }}
          </h3>
          <UBadge
            :color="dish.pool === 'combo' ? 'primary' : 'neutral'"
            variant="subtle"
            size="md"
          >
            {{ dish.pool === 'combo' ? 'Комбо' : 'Обеды Липецк' }}
          </UBadge>
        </div>
        <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          <span>
            {{ calculated.yieldLabel }}:
            <strong class="text-slate-900">{{ formatKg(calculated.yieldKg) }} кг</strong>
          </span>
          <span
            v-for="ey in calculated.extraYields"
            :key="ey.label"
          >
            {{ ey.label }}:
            <strong class="text-slate-900">{{ formatKg(ey.kg) }} кг</strong>
          </span>
        </div>
      </div>

      <!-- Ввод порций -->
      <div class="flex items-center gap-1.5">
        <span class="text-sm font-medium text-slate-500 mr-1 hidden sm:inline">Порции:</span>
        <UButton
          icon="i-lucide-minus"
          color="neutral"
          variant="outline"
          size="lg"
          aria-label="Уменьшить порции"
          :disabled="!portions"
          @click="adjustPortions(-1)"
        />
        <input
          type="number"
          inputmode="numeric"
          min="0"
          step="1"
          placeholder="0"
          :value="portions ?? ''"
          class="w-20 h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-center text-lg font-semibold text-slate-900 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
          @input="onInput"
        >
        <UButton
          icon="i-lucide-plus"
          color="neutral"
          variant="outline"
          size="lg"
          aria-label="Увеличить порции"
          @click="adjustPortions(1)"
        />
        <UButton
          v-if="portions"
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          size="lg"
          aria-label="Очистить порции"
          @click="clearPortions"
        />
      </div>
    </div>

    <!-- Таблица ингредиентов -->
    <div class="overflow-x-auto">
      <table class="w-full text-sm border-collapse">
        <thead>
          <tr class="border-b border-slate-200 bg-slate-50/40 text-xs text-slate-500">
            <th class="py-2 pl-4 pr-2 text-left font-medium">Ингредиент</th>
            <th v-if="calculated.hasBrutto" class="py-2 px-2 text-right font-medium w-24">
              Брутто, кг
            </th>
            <th v-if="calculated.hasNetto" class="py-2 px-2 text-right font-medium w-24">
              Нетто, кг
            </th>
            <th v-if="calculated.hasCooked" class="py-2 pl-2 pr-4 text-right font-medium w-24">
              Готовая, кг
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="ing in calculated.ingredients"
            :key="ing.spec.id"
            class="hover:bg-slate-50/60"
          >
            <td class="py-1.5 pl-4 pr-2 text-slate-800">
              <span>{{ ing.spec.name }}</span>
              <span v-if="ing.spec.note" class="ml-1 text-xs text-slate-500">({{ ing.spec.note }})</span>
              <UTooltip v-if="ing.spec.auditNote" :text="ing.spec.auditNote">
                <UIcon name="i-lucide-alert-triangle" class="inline-block ml-1 size-3.5 text-amber-500 align-text-bottom" />
              </UTooltip>
            </td>
            <td
              v-if="calculated.hasBrutto"
              class="py-1.5 px-2 text-right tabular-nums font-medium"
              :class="calculated.isPortionsSet ? 'text-slate-900' : 'text-slate-400'"
            >
              {{ ing.bruttoKg !== undefined ? formatKg(ing.bruttoKg, ing.precision) : '—' }}
            </td>
            <td
              v-if="calculated.hasNetto"
              class="py-1.5 px-2 text-right tabular-nums font-medium"
              :class="calculated.isPortionsSet ? 'text-slate-900' : 'text-slate-400'"
            >
              {{ ing.nettoKg !== undefined ? formatKg(ing.nettoKg, ing.precision) : '—' }}
            </td>
            <td
              v-if="calculated.hasCooked"
              class="py-1.5 pl-2 pr-4 text-right tabular-nums font-medium"
              :class="calculated.isPortionsSet ? 'text-slate-900' : 'text-slate-400'"
            >
              {{ ing.cookedKg !== undefined ? formatKg(ing.cookedKg, ing.precision) : '—' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Подблюда (Соус — отдельно для каждого блюда) -->
    <div
      v-for="sub in calculated.subDishes"
      :key="sub.subDish.id"
      class="border-t border-amber-200 bg-amber-50/40"
    >
      <div class="flex items-center justify-between px-4 py-2 border-b border-amber-200/70">
        <div class="flex items-center gap-1.5 text-sm font-semibold text-amber-950">
          <UIcon name="i-lucide-soup" class="size-4 text-amber-700" />
          <span>{{ sub.subDish.name }} (к блюду «{{ dish.name }}»)</span>
        </div>
        <div class="text-xs text-amber-900">
          Выход соуса: <strong>{{ formatKg(sub.yieldKg) }} кг</strong>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm border-collapse">
          <thead>
            <tr class="border-b border-amber-200/60 text-xs text-amber-900/70">
              <th class="py-1.5 pl-4 pr-2 text-left font-medium">Ингредиент</th>
              <th v-if="sub.hasBrutto" class="py-1.5 px-2 text-right font-medium w-24">Брутто, кг</th>
              <th v-if="sub.hasNetto" class="py-1.5 pl-2 pr-4 text-right font-medium w-24">Нетто, кг</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-amber-100/80">
            <tr v-for="ing in sub.ingredients" :key="ing.spec.id">
              <td class="py-1.5 pl-4 pr-2 text-slate-800">
                <span>{{ ing.spec.name }}</span>
                <UTooltip v-if="ing.spec.auditNote" :text="ing.spec.auditNote">
                  <UIcon name="i-lucide-alert-triangle" class="inline-block ml-1 size-3.5 text-amber-500 align-text-bottom" />
                </UTooltip>
              </td>
              <td
                v-if="sub.hasBrutto"
                class="py-1.5 px-2 text-right tabular-nums font-medium"
                :class="calculated.isPortionsSet ? 'text-slate-900' : 'text-slate-400'"
              >
                {{ ing.bruttoKg !== undefined ? formatKg(ing.bruttoKg, ing.precision) : '—' }}
              </td>
              <td
                v-if="sub.hasNetto"
                class="py-1.5 pl-2 pr-4 text-right tabular-nums font-medium"
                :class="calculated.isPortionsSet ? 'text-slate-900' : 'text-slate-400'"
              >
                {{ ing.nettoKg !== undefined ? formatKg(ing.nettoKg, ing.precision) : '—' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
