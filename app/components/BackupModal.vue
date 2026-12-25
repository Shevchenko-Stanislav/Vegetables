<script setup lang="ts">
import type { ExportBundle } from '~/types/ttk'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const store = useShiftStore()
const statusMessage = ref<{ type: 'success' | 'error'; text: string } | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

async function handleExport() {
  statusMessage.value = null
  try {
    const bundle = await store.buildExportBundle()
    const json = JSON.stringify(bundle, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const dateStr = new Date().toISOString().slice(0, 10)
    const a = document.createElement('a')
    a.href = url
    a.download = `ovoshi-ttk-backup-${dateStr}.json`
    a.click()
    URL.revokeObjectURL(url)
    statusMessage.value = {
      type: 'success',
      text: 'Резервная копия (смена и пользовательские пресеты) сохранена в JSON-файл.'
    }
  } catch (e) {
    statusMessage.value = {
      type: 'error',
      text: e instanceof Error ? e.message : 'Ошибка при экспорте данных'
    }
  }
}

function triggerImport() {
  fileInput.value?.click()
}

async function handleFileChange(event: Event) {
  statusMessage.value = null
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  try {
    const text = await file.text()
    const parsed = JSON.parse(text) as ExportBundle
    const result = await store.importExportBundle(parsed)
    statusMessage.value = {
      type: 'success',
      text: `Импорт выполнен: листов смены — ${result.sheetsCount}, пользовательских пресетов — ${result.presetsCount}.`
    }
  } catch (e) {
    statusMessage.value = {
      type: 'error',
      text: e instanceof Error ? e.message : 'Не удалось прочитать JSON-файл'
    }
  } finally {
    input.value = ''
  }
}
</script>

<template>
  <UModal
    :open="open"
    title="Экспорт и импорт данных (JSON)"
    description="Перенос текущей смены и пользовательских пресетов между ПК и телефоном без сервера"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-4">
        <div class="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
          <div class="text-sm font-medium text-slate-900">Экспорт резервной копии</div>
          <p class="text-xs text-slate-600">
            Сохраняет текущую смену (все листы и введённые порции) и все ваши пользовательские пресеты в один JSON-файл.
          </p>
          <UButton
            icon="i-lucide-download"
            color="primary"
            size="md"
            label="Скачать JSON"
            @click="handleExport"
          />
        </div>

        <div class="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
          <div class="text-sm font-medium text-slate-900">Импорт из файла</div>
          <p class="text-xs text-slate-600">
            Загружает смену и добавляет пользовательские пресеты из ранее сохранённого JSON-файла.
          </p>
          <input
            ref="fileInput"
            type="file"
            accept="application/json,.json"
            class="hidden"
            @change="handleFileChange"
          >
          <UButton
            icon="i-lucide-upload"
            color="neutral"
            variant="outline"
            size="md"
            label="Выбрать JSON-файл"
            @click="triggerImport"
          />
        </div>

        <div
          v-if="statusMessage"
          class="rounded-lg border px-3 py-2 text-xs font-medium"
          :class="statusMessage.type === 'success'
            ? 'border-green-300 bg-green-50 text-green-900'
            : 'border-red-300 bg-red-50 text-red-900'"
        >
          {{ statusMessage.text }}
        </div>
      </div>
    </template>
  </UModal>
</template>
