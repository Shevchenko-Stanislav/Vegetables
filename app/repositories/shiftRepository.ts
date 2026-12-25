import type { ActiveShift } from '~/types/ttk'
import { getDb } from '~/db'

const LS_SHIFT_KEY = 'vegetables-ttk:active-shift:v1'
const LS_ACTIVE_SHEET_KEY = 'vegetables-ttk:active-sheet-id:v1'

function readLocalShift(): ActiveShift | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(LS_SHIFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ActiveShift
    if (!parsed || typeof parsed.id !== 'string' || !Array.isArray(parsed.sheets)) {
      return null
    }
    return parsed.deletedAt === null ? parsed : null
  } catch {
    return null
  }
}

function writeLocalShift(shift: ActiveShift): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(LS_SHIFT_KEY, JSON.stringify(shift))
  } catch {
    // Игнорируем переполнение квоты или ограничения приватного режима
  }
}

export const shiftRepository = {
  getLastActiveSheetId(): string {
    if (typeof localStorage === 'undefined') return ''
    try {
      return localStorage.getItem(LS_ACTIVE_SHEET_KEY) ?? ''
    } catch {
      return ''
    }
  },

  saveLastActiveSheetId(sheetId: string): void {
    if (typeof localStorage === 'undefined') return
    try {
      localStorage.setItem(LS_ACTIVE_SHEET_KEY, sheetId)
    } catch {
      // ignore
    }
  },

  async getActiveShift(): Promise<ActiveShift | null> {
    const localShift = readLocalShift()
    let idbShift: ActiveShift | null = null

    try {
      const db = getDb()
      const all = await db.shifts
        .filter((s) => s.deletedAt === null)
        .toArray()
      if (all.length > 0) {
        all.sort((a, b) => b.updatedAt - a.updatedAt)
        idbShift = all[0] ?? null
      }
    } catch {
      // Если IndexedDB недоступен — используем копию из localStorage
    }

    if (idbShift && localShift) {
      return localShift.updatedAt >= idbShift.updatedAt ? localShift : idbShift
    }
    return localShift ?? idbShift
  },

  async saveShift(shift: ActiveShift): Promise<void> {
    const plain: ActiveShift = JSON.parse(JSON.stringify({
      ...shift,
      updatedAt: shift.updatedAt || Date.now(),
      deletedAt: null
    }))

    // 1. Синхронно сохраняем в localStorage (мгновенно, не потеряется при закрытии вкладки)
    writeLocalShift(plain)

    // 2. Асинхронно дублируем в IndexedDB
    try {
      const db = getDb()
      await db.shifts.put(plain)
    } catch {
      // localStorage уже сохранил актуальное состояние
    }
  },

  async softDeleteShift(id: string): Promise<void> {
    const now = Date.now()
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(LS_SHIFT_KEY)
      } catch {
        // ignore
      }
    }
    try {
      const db = getDb()
      const existing = await db.shifts.get(id)
      if (!existing) return
      await db.shifts.put({
        ...existing,
        updatedAt: now,
        deletedAt: now
      })
    } catch {
      // ignore
    }
  }
}
