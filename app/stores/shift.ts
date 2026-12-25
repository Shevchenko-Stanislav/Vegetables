import { defineStore } from 'pinia'
import {
  MAX_DISHES_PER_SHEET,
  SUMMARY_SHEET_MEAT_ID,
  SUMMARY_SHEET_VEGETABLES_ID,
  type ActiveShift,
  type DishPool,
  type ExportBundle,
  type SheetPreset,
  type ShiftSheet
} from '~/types/ttk'
import { DISH_MAP, SEED_PRESETS } from '~/data/seed'
import { shiftRepository } from '~/repositories/shiftRepository'
import { presetRepository } from '~/repositories/presetRepository'
import {
  clearGistSyncConfig,
  createGistBundle,
  fetchGistBundle,
  loadGistSyncConfig,
  mergeSyncBundles,
  saveGistSyncConfig,
  updateGistBundle,
  type GistSyncConfig
} from '~/utils/gistSync'

let autoSyncTimer: ReturnType<typeof setTimeout> | null = null

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function detectPool(dishIds: string[]): DishPool | 'mixed' {
  const pools = new Set(
    dishIds
      .map((id) => DISH_MAP[id]?.pool)
      .filter((p): p is DishPool => p === 'combo' || p === 'main')
  )
  if (pools.size === 1) {
    return pools.values().next().value as DishPool
  }
  return 'mixed'
}

function createDefaultShift(): ActiveShift {
  const firstCombo = SEED_PRESETS.find((p) => p.id === 'preset-combo-w1-mon-1')
  const firstMain = SEED_PRESETS.find((p) => p.id === 'preset-main-soups-1')
  const sheets: ShiftSheet[] = []

  if (firstCombo) {
    sheets.push({
      id: makeId(),
      title: firstCombo.name,
      pool: firstCombo.pool,
      presetId: firstCombo.id,
      items: firstCombo.dishIds.map((dishId) => ({ dishId, portions: null })),
      showVegetablesSummary: firstCombo.showVegetablesSummary
    })
  }
  if (firstMain) {
    sheets.push({
      id: makeId(),
      title: firstMain.name,
      pool: firstMain.pool,
      presetId: firstMain.id,
      items: firstMain.dishIds.map((dishId) => ({ dishId, portions: null })),
      showVegetablesSummary: firstMain.showVegetablesSummary
    })
  }

  return {
    id: makeId(),
    name: 'Рабочая смена',
    sheets,
    updatedAt: Date.now(),
    deletedAt: null
  }
}

export const useShiftStore = defineStore('shift', {
  state: () => ({
    shift: null as ActiveShift | null,
    activeSheetId: '' as string,
    presets: [...SEED_PRESETS] as SheetPreset[],
    hideZeroPortions: false,
    isReady: false,
    syncConfig: null as GistSyncConfig | null,
    syncStatus: 'idle' as 'idle' | 'syncing' | 'success' | 'error',
    syncMessage: '' as string,
    syncError: '' as string
  }),

  getters: {
    isSyncConfigured(state): boolean {
      return Boolean(state.syncConfig?.token)
    },
    activeSummaryType(state): 'meat' | 'vegetables' | null {
      if (state.activeSheetId === SUMMARY_SHEET_MEAT_ID) return 'meat'
      if (state.activeSheetId === SUMMARY_SHEET_VEGETABLES_ID) return 'vegetables'
      return null
    },
    activeSheet(state): ShiftSheet | null {
      if (!state.shift) return null
      if (
        state.activeSheetId === SUMMARY_SHEET_MEAT_ID
        || state.activeSheetId === SUMMARY_SHEET_VEGETABLES_ID
      ) {
        return null
      }
      return (
        state.shift.sheets.find((s) => s.id === state.activeSheetId)
        ?? state.shift.sheets[0]
        ?? null
      )
    },
    userPresets(state): SheetPreset[] {
      return state.presets.filter((p) => !p.isSystem)
    },
    systemPresets(state): SheetPreset[] {
      return state.presets.filter((p) => p.isSystem)
    }
  },

  actions: {
    async init() {
      if (this.isReady) return
      try {
        const [savedShift, allPresets] = await Promise.all([
          shiftRepository.getActiveShift(),
          presetRepository.listAll()
        ])
        this.presets = allPresets
        if (savedShift) {
          this.shift = savedShift
        } else {
          this.shift = createDefaultShift()
          await shiftRepository.saveShift(this.shift)
        }
        const lastId = shiftRepository.getLastActiveSheetId()
        const isValidLastId = lastId === SUMMARY_SHEET_MEAT_ID
          || lastId === SUMMARY_SHEET_VEGETABLES_ID
          || this.shift.sheets.some((s) => s.id === lastId)
        this.activeSheetId = isValidLastId ? lastId : (this.shift.sheets[0]?.id ?? '')
        this.syncConfig = loadGistSyncConfig()
      } catch {
        if (!this.shift) {
          this.shift = createDefaultShift()
        }
        this.activeSheetId = this.shift.sheets[0]?.id ?? ''
      } finally {
        this.isReady = true
      }

      if (this.syncConfig?.token && typeof navigator !== 'undefined' && navigator.onLine) {
        this.syncNow({ silent: true })
      }
    },

    async persistShift() {
      if (!this.shift) return
      this.shift.updatedAt = Date.now()
      await shiftRepository.saveShift(this.shift)
      this.scheduleAutoSync()
    },

    scheduleAutoSync() {
      if (!this.syncConfig?.token) return
      if (typeof navigator !== 'undefined' && !navigator.onLine) return
      if (autoSyncTimer) clearTimeout(autoSyncTimer)
      autoSyncTimer = setTimeout(() => {
        autoSyncTimer = null
        this.syncNow({ silent: true })
      }, 2500)
    },

    async configureSync(token: string, gistId: string): Promise<{ gistId: string }> {
      const cleanToken = token.trim()
      const cleanGistId = gistId.trim()
      if (!cleanToken) {
        throw new Error('Введите GitHub токен')
      }
      this.syncConfig = {
        token: cleanToken,
        gistId: cleanGistId,
        lastSyncedAt: this.syncConfig?.lastSyncedAt ?? null
      }
      saveGistSyncConfig(this.syncConfig)
      await this.syncNow({ silent: false })
      return { gistId: this.syncConfig.gistId }
    },

    disconnectSync() {
      if (autoSyncTimer) {
        clearTimeout(autoSyncTimer)
        autoSyncTimer = null
      }
      clearGistSyncConfig()
      this.syncConfig = null
      this.syncStatus = 'idle'
      this.syncMessage = ''
      this.syncError = ''
    },

    async syncNow(options: { silent?: boolean } = {}): Promise<boolean> {
      if (!this.syncConfig?.token) return false
      if (this.syncStatus === 'syncing') return false
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (!options.silent) {
          this.syncStatus = 'error'
          this.syncError = 'Нет подключения к интернету. Все изменения сохранены локально.'
        }
        return false
      }

      this.syncStatus = 'syncing'
      this.syncError = ''
      if (!options.silent) this.syncMessage = ''

      try {
        const localPresetsAll = await presetRepository.listAllUserPresetsIncludingDeleted()
        const localBundle: ExportBundle = {
          version: 1,
          exportedAt: Date.now(),
          shift: this.shift ? JSON.parse(JSON.stringify(this.shift)) : null,
          userPresets: localPresetsAll
        }

        // Если Gist ещё не создан — создаём новый приватный Gist
        if (!this.syncConfig.gistId) {
          const newGistId = await createGistBundle(this.syncConfig.token, localBundle)
          this.syncConfig = {
            ...this.syncConfig,
            gistId: newGistId,
            lastSyncedAt: Date.now()
          }
          saveGistSyncConfig(this.syncConfig)
          this.syncStatus = 'success'
          this.syncMessage = 'Облако создано и синхронизировано'
          return true
        }

        // Иначе скачиваем и сливаем по Last-Write-Wins
        const remoteBundle = await fetchGistBundle(this.syncConfig.token, this.syncConfig.gistId)
        const merge = mergeSyncBundles(
          { shift: localBundle.shift, userPresets: localBundle.userPresets },
          remoteBundle
            ? {
                shift: remoteBundle.shift ?? null,
                userPresets: Array.isArray(remoteBundle.userPresets) ? remoteBundle.userPresets : []
              }
            : null
        )

        if (merge.shouldUpdateLocalPresets) {
          await presetRepository.importUserPresets(merge.mergedPresets)
          this.presets = await presetRepository.listAll()
        }

        if (merge.shouldUpdateLocalShift && merge.mergedShift) {
          const sanitizedSheets: ShiftSheet[] = (Array.isArray(merge.mergedShift.sheets) ? merge.mergedShift.sheets : [])
            .map((s) => ({
              id: s.id || makeId(),
              title: s.title || 'Лист',
              pool: s.pool || 'mixed',
              presetId: s.presetId,
              showVegetablesSummary: Boolean(s.showVegetablesSummary),
              items: (Array.isArray(s.items) ? s.items : [])
                .filter((i) => Boolean(DISH_MAP[i.dishId]))
                .slice(0, MAX_DISHES_PER_SHEET)
                .map((i) => ({
                  dishId: i.dishId,
                  portions: typeof i.portions === 'number' && !Number.isNaN(i.portions) ? i.portions : null
                }))
            }))
            .filter((s) => s.items.length > 0)

          this.shift = {
            id: merge.mergedShift.id || makeId(),
            name: merge.mergedShift.name || 'Рабочая смена',
            sheets: sanitizedSheets,
            updatedAt: merge.mergedShift.updatedAt || Date.now(),
            deletedAt: null
          }
          await shiftRepository.saveShift(this.shift)

          const stillValid = this.activeSheetId === SUMMARY_SHEET_MEAT_ID
            || this.activeSheetId === SUMMARY_SHEET_VEGETABLES_ID
            || this.shift.sheets.some((s) => s.id === this.activeSheetId)
          if (!stillValid) {
            this.setActiveSheet(this.shift.sheets[0]?.id ?? '')
          }
        }

        if (merge.shouldPushRemote) {
          const mergedBundle: ExportBundle = {
            version: 1,
            exportedAt: Date.now(),
            shift: this.shift ? JSON.parse(JSON.stringify(this.shift)) : null,
            userPresets: merge.mergedPresets
          }
          await updateGistBundle(this.syncConfig.token, this.syncConfig.gistId, mergedBundle)
        }

        this.syncConfig = {
          ...this.syncConfig,
          lastSyncedAt: Date.now()
        }
        saveGistSyncConfig(this.syncConfig)
        this.syncStatus = 'success'
        this.syncMessage = merge.shouldUpdateLocalShift || merge.shouldUpdateLocalPresets
          ? 'Данные обновлены из облака'
          : merge.shouldPushRemote
            ? 'Изменения отправлены в облако'
            : 'Всё актуально'
        return true
      } catch (e) {
        this.syncStatus = 'error'
        this.syncError = e instanceof Error ? e.message : 'Ошибка синхронизации с GitHub Gist'
        if (!options.silent) throw e
        return false
      }
    },

    setActiveSheet(sheetId: string) {
      this.activeSheetId = sheetId
      shiftRepository.saveLastActiveSheetId(sheetId)
    },

    async addSheetFromPreset(presetId: string) {
      if (!this.shift) return
      const preset = this.presets.find((p) => p.id === presetId)
      if (!preset) return

      const newSheet: ShiftSheet = {
        id: makeId(),
        title: preset.name,
        pool: preset.pool,
        presetId: preset.id,
        items: preset.dishIds
          .filter((id) => Boolean(DISH_MAP[id]))
          .slice(0, MAX_DISHES_PER_SHEET)
          .map((dishId) => ({ dishId, portions: null })),
        showVegetablesSummary: preset.showVegetablesSummary
      }
      this.shift.sheets.push(newSheet)
      this.setActiveSheet(newSheet.id)
      await this.persistShift()
    },

    async addCustomSheet(payload: {
      title: string
      dishIds: string[]
      showVegetablesSummary: boolean
    }) {
      if (!this.shift) return
      const validIds = payload.dishIds.filter((id) => Boolean(DISH_MAP[id])).slice(0, MAX_DISHES_PER_SHEET)
      if (validIds.length === 0) return

      const pool = detectPool(validIds)
      const newSheet: ShiftSheet = {
        id: makeId(),
        title: payload.title.trim() || validIds.map((id) => DISH_MAP[id]?.name).join(', '),
        pool,
        items: validIds.map((dishId) => ({ dishId, portions: null })),
        showVegetablesSummary: payload.showVegetablesSummary
      }
      this.shift.sheets.push(newSheet)
      this.setActiveSheet(newSheet.id)
      await this.persistShift()
    },

    async updateSheet(
      sheetId: string,
      payload: {
        title?: string
        dishIds?: string[]
        showVegetablesSummary?: boolean
      }
    ) {
      if (!this.shift) return
      const sheet = this.shift.sheets.find((s) => s.id === sheetId)
      if (!sheet) return

      if (payload.title !== undefined) {
        sheet.title = payload.title.trim() || sheet.title
      }
      if (payload.showVegetablesSummary !== undefined) {
        sheet.showVegetablesSummary = payload.showVegetablesSummary
      }
      if (payload.dishIds !== undefined) {
        const validIds = payload.dishIds.filter((id) => Boolean(DISH_MAP[id])).slice(0, MAX_DISHES_PER_SHEET)
        if (validIds.length > 0) {
          const prevPortions = new Map(sheet.items.map((i) => [i.dishId, i.portions]))
          sheet.items = validIds.map((dishId) => ({
            dishId,
            portions: prevPortions.get(dishId) ?? null
          }))
          sheet.pool = detectPool(validIds)
        }
      }
      await this.persistShift()
    },

    async removeSheet(sheetId: string) {
      if (!this.shift) return
      const idx = this.shift.sheets.findIndex((s) => s.id === sheetId)
      if (idx === -1) return
      this.shift.sheets.splice(idx, 1)
      if (this.activeSheetId === sheetId) {
        const fallback = this.shift.sheets[Math.max(0, idx - 1)]
        this.setActiveSheet(fallback?.id ?? '')
      }
      await this.persistShift()
    },

    async moveSheet(sheetId: string, direction: 'left' | 'right') {
      if (!this.shift) return
      const idx = this.shift.sheets.findIndex((s) => s.id === sheetId)
      if (idx === -1) return
      const targetIdx = direction === 'left' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= this.shift.sheets.length) return
      const [sheet] = this.shift.sheets.splice(idx, 1)
      if (!sheet) return
      this.shift.sheets.splice(targetIdx, 0, sheet)
      await this.persistShift()
    },

    async setPortions(sheetId: string, dishId: string, portions: number | null) {
      if (!this.shift) return
      const sheet = this.shift.sheets.find((s) => s.id === sheetId)
      if (!sheet) return
      const item = sheet.items.find((i) => i.dishId === dishId)
      if (!item) return

      if (portions === null || Number.isNaN(portions) || portions < 0) {
        item.portions = null
      } else {
        item.portions = Math.floor(portions)
      }
      await this.persistShift()
    },

    async resetSheetPortions(sheetId: string) {
      if (!this.shift) return
      const sheet = this.shift.sheets.find((s) => s.id === sheetId)
      if (!sheet) return
      for (const item of sheet.items) {
        item.portions = null
      }
      await this.persistShift()
    },

    async resetAllPortions() {
      if (!this.shift) return
      for (const sheet of this.shift.sheets) {
        for (const item of sheet.items) {
          item.portions = null
        }
      }
      await this.persistShift()
    },

    async saveSheetAsPreset(sheetId: string, name: string) {
      if (!this.shift) return
      const sheet = this.shift.sheets.find((s) => s.id === sheetId)
      if (!sheet || sheet.items.length === 0) return

      const dishIds = sheet.items.map((i) => i.dishId)
      await presetRepository.saveUserPreset({
        id: makeId(),
        name: name.trim() || sheet.title,
        pool: detectPool(dishIds),
        dishIds,
        showVegetablesSummary: sheet.showVegetablesSummary
      })
      this.presets = await presetRepository.listAll()
      this.scheduleAutoSync()
    },

    async saveUserPreset(payload: {
      id?: string
      name: string
      dishIds: string[]
      showVegetablesSummary: boolean
    }) {
      const validIds = payload.dishIds.filter((id) => Boolean(DISH_MAP[id])).slice(0, MAX_DISHES_PER_SHEET)
      if (validIds.length === 0) return

      await presetRepository.saveUserPreset({
        id: payload.id || makeId(),
        name: payload.name.trim() || 'Мой пресет',
        pool: detectPool(validIds),
        dishIds: validIds,
        showVegetablesSummary: payload.showVegetablesSummary
      })
      this.presets = await presetRepository.listAll()
      this.scheduleAutoSync()
    },

    async deleteUserPreset(id: string) {
      await presetRepository.softDeleteUserPreset(id)
      this.presets = await presetRepository.listAll()
      this.scheduleAutoSync()
    },

    async buildExportBundle(): Promise<ExportBundle> {
      const userPresets = await presetRepository.listUserPresets()
      return {
        version: 1,
        exportedAt: Date.now(),
        shift: this.shift ? JSON.parse(JSON.stringify(this.shift)) : null,
        userPresets
      }
    },

    async importExportBundle(bundle: ExportBundle): Promise<{ sheetsCount: number; presetsCount: number }> {
      if (!bundle || bundle.version !== 1) {
        throw new Error('Неподдерживаемый формат файла резервной копии')
      }

      const validPresets = Array.isArray(bundle.userPresets) ? bundle.userPresets : []
      if (validPresets.length > 0) {
        await presetRepository.importUserPresets(validPresets)
      }
      this.presets = await presetRepository.listAll()

      let sheetsCount = 0
      if (bundle.shift && Array.isArray(bundle.shift.sheets)) {
        const sanitizedSheets: ShiftSheet[] = bundle.shift.sheets
          .map((s) => ({
            id: s.id || makeId(),
            title: s.title || 'Лист',
            pool: s.pool || 'mixed',
            presetId: s.presetId,
            showVegetablesSummary: Boolean(s.showVegetablesSummary),
            items: (Array.isArray(s.items) ? s.items : [])
              .filter((i) => Boolean(DISH_MAP[i.dishId]))
              .slice(0, MAX_DISHES_PER_SHEET)
              .map((i) => ({
                dishId: i.dishId,
                portions: typeof i.portions === 'number' && !Number.isNaN(i.portions) ? i.portions : null
              }))
          }))
          .filter((s) => s.items.length > 0)

        if (sanitizedSheets.length > 0) {
          this.shift = {
            id: bundle.shift.id || makeId(),
            name: bundle.shift.name || 'Рабочая смена',
            sheets: sanitizedSheets,
            updatedAt: Date.now(),
            deletedAt: null
          }
          this.activeSheetId = sanitizedSheets[0]!.id
          await shiftRepository.saveShift(this.shift)
          sheetsCount = sanitizedSheets.length
        }
      }

      return { sheetsCount, presetsCount: validPresets.length }
    }
  }
})
