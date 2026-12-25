<script setup lang="ts">
import type { DishPool } from '~/types/ttk'
import { ALL_SEED_DISHES, DISH_MAP } from '~/data/seed'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const pool = ref<DishPool>('main')
const search = ref('')
const selectedDishId = ref<string | null>(null)
const portions = ref<number | null>(null)

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    search.value = ''
    if (!selectedDishId.value) {
      portions.value = null
    }
  }
)

const filteredDishes = computed(() => {
  const q = search.value.trim().toLowerCase()
  return ALL_SEED_DISHES.filter((d) => {
    if (d.pool !== pool.value) return false
    if (!q) return true
    return d.name.toLowerCase().includes(q)
  })
})

const selectedDish = computed(() => (selectedDishId.value ? DISH_MAP[selectedDishId.value] ?? null : null))

function pickDish(id: string) {
  selectedDishId.value = id
  portions.value = 10
}

function goBack() {
  selectedDishId.value = null
  portions.value = null
}
</script>

<template>
  <UModal
    :open="open"
    title="Быстрый расчёт блюда"
    description="Посчитайте любое блюдо на лету, не меняя листы текущей смены"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div v-if="!selectedDish" class="space-y-3">
        <div class="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            class="flex-1 rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
            :class="pool === 'main' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'"
            @click="pool = 'main'"
          >
            Обеды Липецк (20)
          </button>
          <button
            type="button"
            class="flex-1 rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
            :class="pool === 'combo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'"
            @click="pool = 'combo'"
          >
            Комбо-обеды (18)
          </button>
        </div>

        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Найти блюдо..."
          size="lg"
          class="w-full"
        />

        <div class="max-h-80 space-y-1.5 overflow-y-auto pr-1">
          <button
            v-for="dish in filteredDishes"
            :key="dish.id"
            type="button"
            class="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm hover:border-green-500 hover:bg-green-50/40 transition"
            @click="pickDish(dish.id)"
          >
            <div>
              <span class="font-medium text-slate-900">{{ dish.name }}</span>
              <span v-if="dish.subDishes?.length" class="ml-1.5 text-xs text-amber-700">+ Соус</span>
            </div>
            <span class="text-xs text-slate-500">{{ Math.round(dish.yieldPerPortion * 1000) }} г</span>
          </button>
        </div>
      </div>

      <div v-else class="space-y-3">
        <UButton
          icon="i-lucide-arrow-left"
          size="md"
          color="neutral"
          variant="soft"
          label="Выбрать другое блюдо"
          @click="goBack"
        />
        <DishCard
          :dish="selectedDish"
          :portions="portions"
          @update:portions="portions = $event"
        />
      </div>
    </template>
  </UModal>
</template>
