<script setup lang="ts">
import { MAX_DISHES_PER_SHEET, type DishPool } from '~/types/ttk'
import { ALL_SEED_DISHES, DISH_MAP } from '~/data/seed'

const props = defineProps<{
  open: boolean
  mode: 'create-sheet' | 'edit-sheet' | 'create-preset' | 'edit-preset'
  initialTitle?: string
  initialDishIds?: string[]
  initialShowVegetables?: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  submit: [payload: { title: string; dishIds: string[]; showVegetablesSummary: boolean }]
}>()

const title = ref('')
const selectedDishIds = ref<string[]>([])
const poolFilter = ref<DishPool>('combo')
const typeFilter = ref<'all' | 'salad' | 'soup' | 'hot'>('all')
const search = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    title.value = props.initialTitle ?? ''
    selectedDishIds.value = [...(props.initialDishIds ?? [])]
    search.value = ''
    typeFilter.value = 'all'
    const firstDish = selectedDishIds.value[0] ? DISH_MAP[selectedDishIds.value[0]] : undefined
    poolFilter.value = firstDish?.pool ?? 'combo'
  },
  { immediate: true }
)

const modalTitle = computed(() => {
  switch (props.mode) {
    case 'create-sheet': return 'Новый лист (конструктор)'
    case 'edit-sheet': return 'Редактировать лист'
    case 'create-preset': return 'Новый пресет'
    case 'edit-preset': return 'Редактировать пресет'
  }
})

const filteredDishes = computed(() => {
  const q = search.value.trim().toLowerCase()
  return ALL_SEED_DISHES.filter((d) => {
    if (d.pool !== poolFilter.value) return false
    if (typeFilter.value !== 'all' && d.dishType !== typeFilter.value) return false
    if (!q) return true
    return d.name.toLowerCase().includes(q)
  })
})

function toggleDish(dishId: string) {
  const idx = selectedDishIds.value.indexOf(dishId)
  if (idx !== -1) {
    selectedDishIds.value.splice(idx, 1)
    return
  }
  if (selectedDishIds.value.length >= MAX_DISHES_PER_SHEET) return
  selectedDishIds.value.push(dishId)
}

function handleSubmit() {
  if (selectedDishIds.value.length === 0) return
  emit('submit', {
    title: title.value.trim(),
    dishIds: [...selectedDishIds.value],
    showVegetablesSummary: props.initialShowVegetables ?? false
  })
  emit('update:open', false)
}
</script>

<template>
  <UModal
    :open="open"
    :title="modalTitle"
    :description="`Выберите до ${MAX_DISHES_PER_SHEET} основных блюд (подблюдо «Соус» добавляется к Биточкам и Шницелю автоматически)`"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Название</label>
          <UInput
            v-model="title"
            placeholder="Например: Понедельник комбо или Супы"
            size="lg"
            class="w-full"
          />
        </div>

        <!-- Выбранные блюда -->
        <div>
          <div class="flex items-center justify-between text-sm font-medium text-slate-700 mb-1.5">
            <span>Выбранные блюда ({{ selectedDishIds.length }} / {{ MAX_DISHES_PER_SHEET }})</span>
            <button
              v-if="selectedDishIds.length > 0"
              type="button"
              class="text-sm text-slate-500 hover:text-red-600 py-1 px-2"
              @click="selectedDishIds = []"
            >
              Очистить
            </button>
          </div>
          <div
            v-if="selectedDishIds.length === 0"
            class="rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-sm text-slate-500"
          >
            Выберите от 1 до {{ MAX_DISHES_PER_SHEET }} блюд из списка ниже
          </div>
          <div v-else class="flex flex-wrap gap-1.5">
            <div
              v-for="id in selectedDishIds"
              :key="id"
              class="inline-flex items-center gap-1.5 rounded-lg border border-green-300 bg-green-50 px-3 py-1.5 text-sm font-medium text-green-900"
            >
              <span>{{ DISH_MAP[id]?.name }}</span>
              <span class="text-xs uppercase text-green-700">
                ({{ DISH_MAP[id]?.pool === 'combo' ? 'комбо' : 'Липецк' }})
              </span>
              <button
                type="button"
                class="text-green-700 hover:text-red-600 p-0.5"
                @click="toggleDish(id)"
              >
                <UIcon name="i-lucide-x" class="size-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Фильтры пула и типа -->
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                class="rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
                :class="poolFilter === 'combo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'"
                @click="poolFilter = 'combo'"
              >
                Комбо-обеды (18)
              </button>
              <button
                type="button"
                class="rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
                :class="poolFilter === 'main' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'"
                @click="poolFilter = 'main'"
              >
                Обеды Липецк (20)
              </button>
            </div>

            <div class="flex gap-1">
              <UButton
                v-for="t in ([
                  { id: 'all', label: 'Все' },
                  { id: 'salad', label: 'Салаты' },
                  { id: 'soup', label: 'Супы' },
                  { id: 'hot', label: 'Вторые' }
                ] as const)"
                :key="t.id"
                size="md"
                :color="typeFilter === t.id ? 'primary' : 'neutral'"
                :variant="typeFilter === t.id ? 'soft' : 'ghost'"
                :label="t.label"
                @click="typeFilter = t.id"
              />
            </div>
          </div>

          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Поиск блюда..."
            size="lg"
            class="w-full"
          />
        </div>

        <!-- Список блюд -->
        <div class="max-h-64 space-y-1.5 overflow-y-auto pr-1">
          <button
            v-for="dish in filteredDishes"
            :key="dish.id"
            type="button"
            class="flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition"
            :class="selectedDishIds.includes(dish.id)
              ? 'border-green-500 bg-green-50 text-green-950'
              : selectedDishIds.length >= MAX_DISHES_PER_SHEET
                ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800 cursor-pointer'"
            :disabled="!selectedDishIds.includes(dish.id) && selectedDishIds.length >= MAX_DISHES_PER_SHEET"
            @click="toggleDish(dish.id)"
          >
            <div class="min-w-0">
              <span class="font-medium">{{ dish.name }}</span>
              <span v-if="dish.subDishes?.length" class="ml-1.5 text-xs text-amber-700">+ Соус</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-xs text-slate-500">{{ Math.round(dish.yieldPerPortion * 1000) }} г</span>
              <UIcon
                :name="selectedDishIds.includes(dish.id) ? 'i-lucide-check-circle-2' : 'i-lucide-circle'"
                class="size-5"
                :class="selectedDishIds.includes(dish.id) ? 'text-green-600' : 'text-slate-300'"
              />
            </div>
          </button>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
          <UButton
            size="md"
            color="neutral"
            variant="ghost"
            label="Отмена"
            @click="emit('update:open', false)"
          />
          <UButton
            size="md"
            color="primary"
            :disabled="selectedDishIds.length === 0"
            label="Сохранить"
            @click="handleSubmit"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
