<script setup lang="ts">
import type { SheetPreset } from '~/types/ttk'
import { DISH_MAP } from '~/data/seed'

const props = defineProps<{
  open: boolean
  presets: SheetPreset[]
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  select: [presetId: string]
  editPreset: [preset: SheetPreset]
  deletePreset: [presetId: string]
  createPreset: []
}>()

const tab = ref<'combo' | 'main' | 'user'>('combo')
const query = ref('')

const filteredPresets = computed(() => {
  const q = query.value.trim().toLowerCase()
  return props.presets.filter((p) => {
    if (tab.value === 'user' && p.isSystem) return false
    if (tab.value === 'combo' && (!p.isSystem || p.pool !== 'combo')) return false
    if (tab.value === 'main' && (!p.isSystem || p.pool !== 'main')) return false
    if (!q) return true
    const dishNames = p.dishIds.map((id) => DISH_MAP[id]?.name ?? '').join(' ').toLowerCase()
    return p.name.toLowerCase().includes(q) || dishNames.includes(q)
  })
})

function dishNamesFor(preset: SheetPreset): string {
  return preset.dishIds
    .map((id) => DISH_MAP[id]?.name)
    .filter(Boolean)
    .join(' • ')
}

function handleSelect(presetId: string) {
  emit('select', presetId)
  emit('update:open', false)
}
</script>

<template>
  <UModal
    :open="open"
    title="Добавить лист из пресета"
    description="Выберите готовый набор блюд или управляйте своими пресетами"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              class="rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
              :class="tab === 'combo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              @click="tab = 'combo'"
            >
              Комбо-обеды
            </button>
            <button
              type="button"
              class="rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
              :class="tab === 'main' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              @click="tab = 'main'"
            >
              Обеды Липецк
            </button>
            <button
              type="button"
              class="rounded-md px-3.5 py-2 text-sm font-medium transition cursor-pointer"
              :class="tab === 'user' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              @click="tab = 'user'"
            >
              Мои пресеты
            </button>
          </div>

          <UButton
            v-if="tab === 'user'"
            size="md"
            icon="i-lucide-plus"
            label="Новый пресет"
            @click="emit('createPreset')"
          />
        </div>

        <UInput
          v-model="query"
          icon="i-lucide-search"
          placeholder="Поиск пресета или блюда..."
          size="lg"
          class="w-full"
        />

        <div v-if="filteredPresets.length === 0" class="py-8 text-center text-sm text-slate-500">
          {{ tab === 'user' ? 'Пользовательских пресетов пока нет. Создайте новый или сохраните любой лист смены.' : 'Ничего не найдено' }}
        </div>

        <div v-else class="max-h-96 space-y-2 overflow-y-auto pr-1">
          <div
            v-for="preset in filteredPresets"
            :key="preset.id"
            class="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 hover:border-green-500 hover:bg-green-50/30 transition"
          >
            <button
              type="button"
              class="min-w-0 flex-1 text-left"
              @click="handleSelect(preset.id)"
            >
              <div class="font-medium text-sm text-slate-900 truncate">
                {{ preset.name }}
              </div>
              <div class="mt-0.5 text-xs text-slate-500 line-clamp-2">
                {{ dishNamesFor(preset) }}
              </div>
            </button>

            <div class="flex items-center gap-1.5 shrink-0">
              <UButton
                v-if="!preset.isSystem"
                icon="i-lucide-pencil"
                size="md"
                color="neutral"
                variant="ghost"
                aria-label="Редактировать пресет"
                @click.stop="emit('editPreset', preset)"
              />
              <UButton
                v-if="!preset.isSystem"
                icon="i-lucide-trash-2"
                size="md"
                color="error"
                variant="ghost"
                aria-label="Удалить пресет"
                @click.stop="emit('deletePreset', preset.id)"
              />
              <UButton
                size="md"
                color="primary"
                variant="soft"
                label="Выбрать"
                @click="handleSelect(preset.id)"
              />
            </div>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>
