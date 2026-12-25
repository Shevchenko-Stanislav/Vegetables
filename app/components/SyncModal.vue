<script setup lang="ts">
import { decodePairingString, encodePairingString } from '~/utils/gistSync'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const store = useShiftStore()

const tokenInput = ref('')
const gistIdInput = ref('')
const pairingInput = ref('')
const showToken = ref(false)
const copied = ref(false)
const localError = ref('')
const localSuccess = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    tokenInput.value = store.syncConfig?.token ?? ''
    gistIdInput.value = store.syncConfig?.gistId ?? ''
    pairingInput.value = ''
    localError.value = ''
    localSuccess.value = ''
    copied.value = false
  }
)

const lastSyncedLabel = computed(() => {
  const ts = store.syncConfig?.lastSyncedAt
  if (!ts) return 'Ещё не выполнялась'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(new Date(ts))
})

function applyPairingString() {
  localError.value = ''
  const parsed = decodePairingString(pairingInput.value)
  if (!parsed) {
    localError.value = 'Неверный формат ключа. Вставьте строку целиком (формат токен::gistId).'
    return
  }
  tokenInput.value = parsed.token
  gistIdInput.value = parsed.gistId
  pairingInput.value = ''
  handleConnect()
}

async function handleConnect() {
  localError.value = ''
  localSuccess.value = ''

  // Если пользователь вставил строку pairing прямо в поле токена
  const maybePairing = decodePairingString(tokenInput.value)
  if (maybePairing) {
    tokenInput.value = maybePairing.token
    if (!gistIdInput.value.trim()) {
      gistIdInput.value = maybePairing.gistId
    }
  }

  try {
    const res = await store.configureSync(tokenInput.value, gistIdInput.value)
    gistIdInput.value = res.gistId
    localSuccess.value = store.syncMessage || 'Синхронизация подключена и выполнена!'
  } catch (e) {
    localError.value = e instanceof Error ? e.message : 'Не удалось подключить синхронизацию'
  }
}

async function handleManualSync() {
  localError.value = ''
  localSuccess.value = ''
  try {
    await store.syncNow({ silent: false })
    localSuccess.value = store.syncMessage || 'Синхронизация завершена'
  } catch (e) {
    localError.value = e instanceof Error ? e.message : 'Ошибка синхронизации'
  }
}

async function copyPairingKey() {
  if (!store.syncConfig?.token || !store.syncConfig?.gistId) return
  const text = encodePairingString(store.syncConfig.token, store.syncConfig.gistId)
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2500)
  } catch {
    localError.value = 'Не удалось скопировать в буфер обмена'
  }
}

function handleDisconnect() {
  if (window.confirm('Отключить облачную синхронизацию на этом устройстве? Локальные листы сохранятся.')) {
    store.disconnectSync()
    tokenInput.value = ''
    gistIdInput.value = ''
    localError.value = ''
    localSuccess.value = 'Синхронизация отключена'
  }
}
</script>

<template>
  <UModal
    :open="open"
    title="Синхронизация ПК ↔ Телефон (GitHub Gist)"
    description="Автоматический обмен сменой и пользовательскими пресетами через приватный Gist в вашем GitHub"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div class="space-y-4">
        <!-- Статус, если уже подключено -->
        <div
          v-if="store.isSyncConfigured"
          class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-sm font-semibold text-emerald-950">
              <UIcon name="i-lucide-cloud-check" class="size-4 text-emerald-600" />
              <span>Синхронизация активна</span>
            </div>
            <span class="text-xs text-emerald-800">{{ lastSyncedLabel }}</span>
          </div>

          <div class="flex flex-wrap gap-2">
            <UButton
              icon="i-lucide-refresh-cw"
              color="primary"
              size="md"
              :loading="store.syncStatus === 'syncing'"
              label="Синхронизировать сейчас"
              @click="handleManualSync"
            />
            <UButton
              v-if="store.syncConfig?.gistId"
              :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
              color="neutral"
              variant="outline"
              size="md"
              :label="copied ? 'Ключ скопирован!' : 'Скопировать ключ для телефона'"
              @click="copyPairingKey"
            />
          </div>

          <p class="text-xs text-emerald-900/80">
            Нажмите «Скопировать ключ для телефона», отправьте его себе (например, в Избранное Telegram) и вставьте на телефоне в поле ниже.
          </p>
        </div>

        <!-- Быстрое подключение второго устройства -->
        <div
          v-if="!store.isSyncConfigured"
          class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
        >
          <div class="text-sm font-semibold text-slate-900">
            Уже настроили на другом устройстве?
          </div>
          <p class="text-xs text-slate-600">
            Вставьте скопированный «ключ для телефона» целиком и нажмите подключить:
          </p>
          <div class="flex gap-2">
            <UInput
              v-model="pairingInput"
              type="password"
              placeholder="Вставьте ключ (токен::gistId)"
              size="md"
              class="flex-1"
            />
            <UButton
              color="primary"
              size="md"
              :disabled="!pairingInput.trim()"
              :loading="store.syncStatus === 'syncing'"
              label="Подключить"
              @click="applyPairingString"
            />
          </div>
        </div>

        <!-- Первичная настройка / Редактирование -->
        <div class="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
          <div class="text-sm font-semibold text-slate-900">
            {{ store.isSyncConfigured ? 'Параметры подключения' : 'Первая настройка (1 минута)' }}
          </div>

          <ol v-if="!store.isSyncConfigured" class="list-decimal list-inside space-y-1 text-xs text-slate-600">
            <li>
              Откройте
              <a
                href="https://github.com/settings/tokens/new?scopes=gist&description=Ovoshi-TTK-Sync"
                target="_blank"
                rel="noopener noreferrer"
                class="text-green-700 underline font-medium"
              >
                страницу создания токена GitHub
              </a>
              (галочка <strong>gist</strong> уже будет выбрана, срок лучше выбрать <em>No expiration</em>).
            </li>
            <li>Нажмите <strong>Generate token</strong>, скопируйте токен и вставьте ниже.</li>
            <li>Поле «ID Gist» оставьте пустым — приватный Gist создастся автоматически.</li>
          </ol>

          <div class="space-y-2.5">
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1">GitHub токен (право gist)</label>
              <div class="flex gap-1.5">
                <UInput
                  v-model="tokenInput"
                  :type="showToken ? 'text' : 'password'"
                  placeholder="ghp_..."
                  size="md"
                  class="flex-1"
                />
                <UButton
                  :icon="showToken ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  color="neutral"
                  variant="outline"
                  size="md"
                  aria-label="Показать или скрыть токен"
                  @click="showToken = !showToken"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1">
                ID Gist <span class="text-slate-400 font-normal">(необязательно — создастся сам)</span>
              </label>
              <UInput
                v-model="gistIdInput"
                placeholder="Оставьте пустым при первой настройке"
                size="md"
                class="w-full"
              />
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <UButton
              v-if="store.isSyncConfigured"
              icon="i-lucide-unlink"
              color="error"
              variant="ghost"
              size="md"
              label="Отключить"
              @click="handleDisconnect"
            />
            <div v-else />

            <UButton
              icon="i-lucide-save"
              color="primary"
              size="md"
              :disabled="!tokenInput.trim()"
              :loading="store.syncStatus === 'syncing'"
              :label="store.isSyncConfigured ? 'Сохранить и синхронизировать' : 'Подключить синхронизацию'"
              @click="handleConnect"
            />
          </div>
        </div>

        <!-- Сообщения об успехе / ошибке -->
        <div
          v-if="localError || store.syncError"
          class="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-900"
        >
          {{ localError || store.syncError }}
        </div>
        <div
          v-else-if="localSuccess"
          class="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-xs font-medium text-green-900"
        >
          {{ localSuccess }}
        </div>
      </div>
    </template>
  </UModal>
</template>
