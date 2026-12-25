<script setup lang="ts">
import {
  MAX_DISHES_PER_SHEET,
  SUMMARY_SHEET_MEAT_ID,
  SUMMARY_SHEET_VEGETABLES_ID,
  type SheetPreset,
  type ShiftSheet
} from '~/types/ttk'
import { DISH_MAP } from '~/data/seed'
import { calculateDish, calculateVegetablesSummary } from '~/utils/calculator'

const store = useShiftStore()

onMounted(() => {
  store.init()
})

// Модалки
const presetPickerOpen = ref(false)
const quickCalcOpen = ref(false)
const backupOpen = ref(false)
const syncModalOpen = ref(false)
const saveAsPresetOpen = ref(false)
const saveAsPresetName = ref('')
const syncToast = ref('')
let syncToastTimer: ReturnType<typeof setTimeout> | null = null

async function handleSyncButtonClick() {
  if (!store.isSyncConfigured) {
    syncModalOpen.value = true
    return
  }
  try {
    const ok = await store.syncNow({ silent: false })
    if (ok && store.syncMessage) {
      showSyncToast(store.syncMessage)
    }
  } catch {
    syncModalOpen.value = true
  }
}

function showSyncToast(msg: string) {
  syncToast.value = msg
  if (syncToastTimer) clearTimeout(syncToastTimer)
  syncToastTimer = setTimeout(() => {
    syncToast.value = ''
  }, 3500)
}

// Конструктор (создание/редактирование листа или пресета)
const builderOpen = ref(false)
const builderMode = ref<'create-sheet' | 'edit-sheet' | 'create-preset' | 'edit-preset'>('create-sheet')
const builderInitialTitle = ref('')
const builderInitialDishIds = ref<string[]>([])
const builderInitialShowVeg = ref(false)
const editingPresetId = ref<string | null>(null)

// Режим печати: только активный лист или вся смена (со сводками)
const printMode = ref<'active' | 'all'>('active')

const activeSheet = computed(() => store.activeSheet)
const activeSummaryType = computed(() => store.activeSummaryType)
const sheets = computed(() => store.shift?.sheets ?? [])

const activeSheetIndex = computed(() => {
  if (!activeSheet.value) return -1
  return sheets.value.findIndex((s) => s.id === activeSheet.value!.id)
})

const activeDishes = computed(() => {
  if (!activeSheet.value) return []
  return activeSheet.value.items
    .map((item) => {
      const dish = DISH_MAP[item.dishId]
      return dish ? { dish, portions: item.portions } : null
    })
    .filter((entry): entry is { dish: NonNullable<typeof DISH_MAP[string]>; portions: number | null } => entry !== null)
})

const visibleDishes = computed(() => {
  if (!store.hideZeroPortions) return activeDishes.value
  return activeDishes.value.filter((d) => (d.portions ?? 0) > 0)
})

const vegetablesSummary = computed(() => {
  if (!activeSheet.value?.showVegetablesSummary) return []
  const calculated = activeDishes.value.map((d) => calculateDish(d.dish, d.portions))
  return calculateVegetablesSummary(calculated)
})

const sheetsToPrint = computed<ShiftSheet[]>(() => {
  if (printMode.value === 'all') return sheets.value
  if (activeSummaryType.value !== null) return []
  return activeSheet.value ? [activeSheet.value] : []
})

const printIncludeMeat = computed(() => {
  if (printMode.value === 'all') return true
  return activeSummaryType.value === 'meat'
})

const printIncludeVegetables = computed(() => {
  if (printMode.value === 'all') return true
  return activeSummaryType.value === 'vegetables'
})

const canPrintActive = computed(() => Boolean(activeSheet.value) || activeSummaryType.value !== null)

// Открытие конструктора
function openCreateSheet() {
  builderMode.value = 'create-sheet'
  builderInitialTitle.value = ''
  builderInitialDishIds.value = []
  builderInitialShowVeg.value = false
  editingPresetId.value = null
  builderOpen.value = true
}

function openEditSheet() {
  if (!activeSheet.value) return
  builderMode.value = 'edit-sheet'
  builderInitialTitle.value = activeSheet.value.title
  builderInitialDishIds.value = activeSheet.value.items.map((i) => i.dishId)
  builderInitialShowVeg.value = activeSheet.value.showVegetablesSummary
  editingPresetId.value = null
  builderOpen.value = true
}

function openCreatePreset() {
  presetPickerOpen.value = false
  builderMode.value = 'create-preset'
  builderInitialTitle.value = ''
  builderInitialDishIds.value = []
  builderInitialShowVeg.value = false
  editingPresetId.value = null
  builderOpen.value = true
}

function openEditPreset(preset: SheetPreset) {
  presetPickerOpen.value = false
  builderMode.value = 'edit-preset'
  builderInitialTitle.value = preset.name
  builderInitialDishIds.value = [...preset.dishIds]
  builderInitialShowVeg.value = preset.showVegetablesSummary
  editingPresetId.value = preset.id
  builderOpen.value = true
}

async function handleBuilderSubmit(payload: {
  title: string
  dishIds: string[]
  showVegetablesSummary: boolean
}) {
  if (builderMode.value === 'create-sheet') {
    await store.addCustomSheet(payload)
  } else if (builderMode.value === 'edit-sheet' && activeSheet.value) {
    await store.updateSheet(activeSheet.value.id, payload)
  } else if (builderMode.value === 'create-preset') {
    await store.saveUserPreset({
      name: payload.title,
      dishIds: payload.dishIds,
      showVegetablesSummary: payload.showVegetablesSummary
    })
    presetPickerOpen.value = true
  } else if (builderMode.value === 'edit-preset' && editingPresetId.value) {
    await store.saveUserPreset({
      id: editingPresetId.value,
      name: payload.title,
      dishIds: payload.dishIds,
      showVegetablesSummary: payload.showVegetablesSummary
    })
    presetPickerOpen.value = true
  }
}

function openSaveAsPreset() {
  if (!activeSheet.value) return
  saveAsPresetName.value = activeSheet.value.title
  saveAsPresetOpen.value = true
}

async function confirmSaveAsPreset() {
  if (!activeSheet.value) return
  await store.saveSheetAsPreset(activeSheet.value.id, saveAsPresetName.value)
  saveAsPresetOpen.value = false
}

async function triggerPrint(mode: 'active' | 'all') {
  printMode.value = mode
  await nextTick()
  window.print()
}

function toggleVegetablesForActive(val: boolean) {
  if (!activeSheet.value) return
  store.updateSheet(activeSheet.value.id, { showVegetablesSummary: val })
}

function handleRemoveActiveSheet() {
  if (!activeSheet.value) return
  if (window.confirm(`Удалить лист «${activeSheet.value.title}» из смены?`)) {
    store.removeSheet(activeSheet.value.id)
  }
}

function handleResetAllPortions() {
  if (window.confirm('Сбросить введённые порции на всех листах текущей смены?')) {
    store.resetAllPortions()
  }
}

function sheetPortionsCount(sheet: ShiftSheet): number {
  return sheet.items.filter((i) => (i.portions ?? 0) > 0).length
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <!-- Экранный интерфейс (скрывается при печати) -->
    <div class="no-print pb-12">
      <!-- Верхняя панель -->
      <header class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:px-4 py-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="flex size-9 items-center justify-center rounded-lg bg-green-600 text-white shrink-0">
              <UIcon name="i-lucide-chef-hat" class="size-5" />
            </div>
            <div class="min-w-0">
              <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">
                Овощи — ТТК
              </h1>
              <p class="text-xs text-slate-500 hidden sm:block">
                Офлайн кухонный калькулятор • {{ sheets.length }} {{ sheets.length === 1 ? 'лист' : sheets.length < 5 ? 'листа' : 'листов' }} в смене
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <!-- Синхронизация (GitHub Gist) -->
            <UButton
              icon="i-lucide-refresh-cw"
              :color="store.syncStatus === 'error' ? 'error' : store.isSyncConfigured ? 'primary' : 'neutral'"
              :variant="store.isSyncConfigured ? 'soft' : 'outline'"
              size="lg"
              :loading="store.syncStatus === 'syncing'"
              :title="store.isSyncConfigured ? 'Синхронизировать с облаком' : 'Настроить синхронизацию ПК ↔ Телефон'"
              aria-label="Синхронизировать"
              @click="handleSyncButtonClick"
            >
              <span class="hidden sm:inline">Синхронизировать</span>
            </UButton>

            <UButton
              v-if="store.isSyncConfigured"
              icon="i-lucide-cloud-cog"
              color="neutral"
              variant="ghost"
              size="lg"
              title="Настройки синхронизации"
              aria-label="Настройки синхронизации"
              @click="syncModalOpen = true"
            />

            <!-- Быстрый расчёт -->
            <UButton
              icon="i-lucide-calculator"
              color="neutral"
              variant="soft"
              size="lg"
              aria-label="Быстрый расчёт блюда"
              @click="quickCalcOpen = true"
            >
              <span class="hidden sm:inline">Быстрый расчёт</span>
            </UButton>

            <!-- Кнопки печати (только Desktop, скрыты на мобильных < md) -->
            <UButton
              v-if="canPrintActive"
              icon="i-lucide-printer"
              color="primary"
              variant="soft"
              size="lg"
              class="hidden md:inline-flex"
              label="Печать листа"
              @click="triggerPrint('active')"
            />
            <UButton
              v-if="sheets.length > 0"
              icon="i-lucide-files"
              color="primary"
              size="lg"
              class="hidden md:inline-flex"
              label="Печать смены"
              @click="triggerPrint('all')"
            />

            <!-- Экспорт/импорт JSON -->
            <UButton
              icon="i-lucide-arrow-left-right"
              color="neutral"
              variant="soft"
              size="lg"
              aria-label="Экспорт и импорт JSON"
              title="Экспорт / Импорт JSON"
              @click="backupOpen = true"
            />
          </div>
        </div>

        <!-- Вкладки-листы смены -->
        <div class="border-t border-slate-100 bg-slate-50/70">
          <div class="mx-auto flex max-w-6xl flex-col gap-2 px-3 sm:px-4 py-2.5">
            <div class="flex items-center gap-2 overflow-x-auto pb-0.5">
              <!-- Обычные листы смены -->
              <UTooltip
                v-for="sheet in sheets"
                :key="sheet.id"
                :text="sheet.title"
              >
                <button
                  type="button"
                  :title="sheet.title"
                  class="flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition cursor-pointer"
                  :class="activeSheet?.id === sheet.id
                    ? 'border-green-600 bg-green-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'"
                  @click="store.setActiveSheet(sheet.id)"
                >
                  <span class="max-w-44 truncate">{{ sheet.title }}</span>
                  <span
                    v-if="sheetPortionsCount(sheet) > 0"
                    class="rounded-full px-1.5 py-0.5 text-xs font-bold leading-none"
                    :class="activeSheet?.id === sheet.id
                      ? 'bg-white/20 text-white'
                      : 'bg-green-100 text-green-800'"
                  >
                    {{ sheetPortionsCount(sheet) }}/{{ sheet.items.length }}
                  </span>
                </button>
              </UTooltip>

              <!-- Разделитель перед закреплёнными сводками -->
              <div class="h-6 w-px bg-slate-300 shrink-0 mx-0.5" />

              <!-- Постоянная вкладка: Мясо и приправы -->
              <UTooltip text="Сводная таблица «Мясо и приправы» (Обеды Липецк)">
                <button
                  type="button"
                  title="Мясо и приправы"
                  class="flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition cursor-pointer"
                  :class="activeSummaryType === 'meat'
                    ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                    : 'border-rose-200 bg-rose-50/70 text-rose-900 hover:border-rose-300 hover:bg-rose-100/70'"
                  @click="store.setActiveSheet(SUMMARY_SHEET_MEAT_ID)"
                >
                  <UIcon name="i-lucide-beef" class="size-4 shrink-0" />
                  <span>Мясо и приправы</span>
                </button>
              </UTooltip>

              <!-- Постоянная вкладка: Приемка овощей -->
              <UTooltip text="Сводная таблица «Приемка овощей» (Обеды Липецк, без салатов)">
                <button
                  type="button"
                  title="Приемка овощей"
                  class="flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition cursor-pointer"
                  :class="activeSummaryType === 'vegetables'
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:border-emerald-300 hover:bg-emerald-100/70'"
                  @click="store.setActiveSheet(SUMMARY_SHEET_VEGETABLES_ID)"
                >
                  <UIcon name="i-lucide-carrot" class="size-4 shrink-0" />
                  <span>Приемка овощей</span>
                </button>
              </UTooltip>
            </div>

            <!-- Строка действий со сменой -->
            <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70">
              <UButton
                icon="i-lucide-layout-list"
                size="lg"
                color="primary"
                variant="soft"
                label="Из пресета"
                @click="presetPickerOpen = true"
              />
              <UButton
                icon="i-lucide-plus"
                size="lg"
                color="neutral"
                variant="outline"
                label="Новый лист"
                @click="openCreateSheet"
              />
              <UButton
                v-if="sheets.length > 0"
                icon="i-lucide-rotate-ccw"
                size="lg"
                color="neutral"
                variant="ghost"
                title="Сбросить порции во всей смене"
                aria-label="Сбросить порции во всей смене"
                @click="handleResetAllPortions"
              />
            </div>
          </div>
        </div>
      </header>

      <!-- Основное содержимое -->
      <main class="mx-auto max-w-6xl px-3 sm:px-4 pt-4">
        <!-- Краткое уведомление о синхронизации -->
        <div
          v-if="syncToast"
          class="mb-3 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-900"
        >
          <div class="flex items-center gap-2">
            <UIcon name="i-lucide-cloud-check" class="size-4 text-emerald-600 shrink-0" />
            <span>{{ syncToast }}</span>
          </div>
          <button
            type="button"
            class="text-emerald-700 hover:text-emerald-950"
            @click="syncToast = ''"
          >
            <UIcon name="i-lucide-x" class="size-4" />
          </button>
        </div>
        <div v-if="!store.isReady" class="py-16 text-center text-sm text-slate-500">
          Загрузка данных смены...
        </div>

        <!-- Сводный лист: Мясо и приправы -->
        <div v-else-if="activeSummaryType === 'meat'" class="space-y-4">
          <div class="flex justify-end">
            <label class="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
              <USwitch v-model="store.hideZeroPortions" size="md" />
              <span>Только с порциями</span>
            </label>
          </div>
          <MeatSummarySheet
            :sheets="sheets"
            :hide-zero-portions="store.hideZeroPortions"
          />
        </div>

        <!-- Сводный лист: Приемка овощей -->
        <VegetablesReceptionSheet
          v-else-if="activeSummaryType === 'vegetables'"
          :sheets="sheets"
        />

        <!-- Нет обычных листов -->
        <div
          v-else-if="!activeSheet"
          class="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3"
        >
          <p class="text-base font-medium text-slate-800">В смене пока нет листов</p>
          <p class="text-sm text-slate-500">Добавьте готовый лист из пресета или соберите свой набор до {{ MAX_DISHES_PER_SHEET }} блюд</p>
          <div class="flex justify-center gap-2 pt-2">
            <UButton size="md" icon="i-lucide-layout-list" label="Добавить из пресета" @click="presetPickerOpen = true" />
            <UButton size="md" icon="i-lucide-plus" color="neutral" variant="outline" label="Собрать вручную" @click="openCreateSheet" />
          </div>
        </div>

        <!-- Обычный лист смены -->
        <div v-else class="space-y-4">
          <!-- Тулбар активного листа -->
          <div class="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <UTooltip :text="activeSheet.title">
                <h2
                  :title="activeSheet.title"
                  class="text-base sm:text-lg font-bold text-slate-900 truncate max-w-xs sm:max-w-md"
                >
                  {{ activeSheet.title }}
                </h2>
              </UTooltip>
              <UBadge
                :color="activeSheet.pool === 'combo' ? 'primary' : activeSheet.pool === 'main' ? 'neutral' : 'warning'"
                variant="subtle"
                size="md"
              >
                {{ activeSheet.pool === 'combo' ? 'Комбо' : activeSheet.pool === 'main' ? 'Обеды Липецк' : 'Смешанный' }}
              </UBadge>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <!-- Фильтр: только с порциями > 0 -->
              <label class="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                <USwitch v-model="store.hideZeroPortions" size="md" />
                <span>Только с порциями</span>
              </label>

              <!-- Тумблер сводки овощей -->
              <label class="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                <USwitch
                  :model-value="activeSheet.showVegetablesSummary"
                  size="md"
                  @update:model-value="toggleVegetablesForActive"
                />
                <span>Овощи</span>
              </label>

              <div class="flex items-center gap-1 border-l border-slate-200 pl-2.5">
                <UButton
                  icon="i-lucide-chevron-left"
                  size="md"
                  color="neutral"
                  variant="ghost"
                  :disabled="activeSheetIndex <= 0"
                  title="Сдвинуть лист влево"
                  aria-label="Сдвинуть лист влево"
                  @click="store.moveSheet(activeSheet.id, 'left')"
                />
                <UButton
                  icon="i-lucide-chevron-right"
                  size="md"
                  color="neutral"
                  variant="ghost"
                  :disabled="activeSheetIndex === -1 || activeSheetIndex >= sheets.length - 1"
                  title="Сдвинуть лист вправо"
                  aria-label="Сдвинуть лист вправо"
                  @click="store.moveSheet(activeSheet.id, 'right')"
                />
                <UButton
                  icon="i-lucide-pencil"
                  size="md"
                  color="neutral"
                  variant="ghost"
                  title="Редактировать состав листа"
                  aria-label="Редактировать состав листа"
                  @click="openEditSheet"
                />
                <UButton
                  icon="i-lucide-bookmark-plus"
                  size="md"
                  color="neutral"
                  variant="ghost"
                  title="Сохранить лист как пресет"
                  aria-label="Сохранить лист как пресет"
                  @click="openSaveAsPreset"
                />
                <UButton
                  icon="i-lucide-eraser"
                  size="md"
                  color="neutral"
                  variant="ghost"
                  title="Очистить порции этого листа"
                  aria-label="Очистить порции этого листа"
                  @click="store.resetSheetPortions(activeSheet.id)"
                />
                <UButton
                  icon="i-lucide-trash-2"
                  size="md"
                  color="error"
                  variant="ghost"
                  title="Удалить лист"
                  aria-label="Удалить лист"
                  @click="handleRemoveActiveSheet"
                />
              </div>
            </div>
          </div>

          <!-- Карточки блюд листа -->
          <div
            v-if="visibleDishes.length === 0 && store.hideZeroPortions"
            class="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 space-y-3"
          >
            <p>На этом листе пока не указаны порции ни для одного блюда.</p>
            <UButton
              size="md"
              color="neutral"
              variant="outline"
              label="Показать все блюда листа"
              @click="store.hideZeroPortions = false"
            />
          </div>

          <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <DishCard
              v-for="entry in visibleDishes"
              :key="entry.dish.id"
              :dish="entry.dish"
              :portions="entry.portions"
              @update:portions="store.setPortions(activeSheet.id, entry.dish.id, $event)"
            />
          </div>

          <!-- Мини-сводка овощей по листу -->
          <VegetablesSummaryCard
            v-if="activeSheet.showVegetablesSummary && vegetablesSummary.length > 0"
            :rows="vegetablesSummary"
          />
        </div>
      </main>
    </div>

    <!-- Печатный слой А4 -->
    <PrintSheetView
      :sheets="sheetsToPrint"
      :all-shift-sheets="sheets"
      :include-meat-summary="printIncludeMeat"
      :include-vegetables-reception="printIncludeVegetables"
    />

    <!-- Модалки -->
    <PresetPickerModal
      v-model:open="presetPickerOpen"
      :presets="store.presets"
      @select="store.addSheetFromPreset"
      @create-preset="openCreatePreset"
      @edit-preset="openEditPreset"
      @delete-preset="store.deleteUserPreset"
    />

    <SheetBuilderModal
      v-model:open="builderOpen"
      :mode="builderMode"
      :initial-title="builderInitialTitle"
      :initial-dish-ids="builderInitialDishIds"
      :initial-show-vegetables="builderInitialShowVeg"
      @submit="handleBuilderSubmit"
    />

    <QuickCalcModal v-model:open="quickCalcOpen" />

    <SyncModal v-model:open="syncModalOpen" />

    <BackupModal v-model:open="backupOpen" />

    <!-- Модалка «Сохранить лист как пресет» -->
    <UModal
      v-model:open="saveAsPresetOpen"
      title="Сохранить лист как пресет"
      description="Пресет сохранится локально и будет доступен во вкладке «Мои пресеты»"
    >
      <template #body>
        <form class="space-y-4" @submit.prevent="confirmSaveAsPreset">
          <UInput
            v-model="saveAsPresetName"
            placeholder="Название пресета"
            size="lg"
            class="w-full"
            autofocus
          />
          <div class="flex justify-end gap-2">
            <UButton size="md" color="neutral" variant="ghost" label="Отмена" @click="saveAsPresetOpen = false" />
            <UButton size="md" type="submit" color="primary" label="Сохранить пресет" />
          </div>
        </form>
      </template>
    </UModal>
  </div>
</template>
