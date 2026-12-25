<script setup lang="ts">
const nuxtApp = useNuxtApp()
const pwa = computed(() => (nuxtApp as unknown as { $pwa?: { needRefresh?: Ref<boolean>; updateServiceWorker?: () => Promise<void> } }).$pwa)

const needRefresh = computed(() => Boolean(pwa.value?.needRefresh?.value))
const dismissed = ref(false)

async function applyUpdate() {
  await pwa.value?.updateServiceWorker?.()
}
</script>

<template>
  <div
    v-if="needRefresh && !dismissed"
    class="no-print fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-xl border border-green-300 bg-white p-3.5 shadow-lg flex items-center justify-between gap-3"
  >
    <div class="flex items-center gap-2.5 min-w-0">
      <UIcon name="i-lucide-refresh-cw" class="size-5 text-green-600 shrink-0" />
      <div class="text-sm text-slate-800">
        <div class="font-semibold text-slate-900">Доступно обновление</div>
        <div class="text-xs text-slate-500">Появилась новая версия приложения</div>
      </div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      <UButton
        size="xs"
        color="primary"
        label="Обновить"
        @click="applyUpdate"
      />
      <UButton
        size="xs"
        color="neutral"
        variant="ghost"
        icon="i-lucide-x"
        aria-label="Скрыть"
        @click="dismissed = true"
      />
    </div>
  </div>
</template>
