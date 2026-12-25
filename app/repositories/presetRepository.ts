import type { SheetPreset } from '~/types/ttk'
import { getDb } from '~/db'
import { SEED_PRESETS } from '~/data/seed'

const LS_PRESETS_KEY = 'vegetables-ttk:user-presets:v1'

function readLocalPresets(): SheetPreset[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(LS_PRESETS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((p: SheetPreset) => p && !p.isSystem && p.deletedAt === null)
  } catch {
    return []
  }
}

function writeLocalPresets(presets: SheetPreset[]): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(LS_PRESETS_KEY, JSON.stringify(presets))
  } catch {
    // ignore
  }
}

export const presetRepository = {
  async listAll(): Promise<SheetPreset[]> {
    const userPresets = await this.listUserPresets()
    return [...userPresets, ...SEED_PRESETS]
  },

  async listUserPresets(): Promise<SheetPreset[]> {
    const localPresets = readLocalPresets()
    let idbPresets: SheetPreset[] = []

    try {
      const db = getDb()
      idbPresets = await db.presets
        .filter((p) => p.deletedAt === null && !p.isSystem)
        .toArray()
    } catch {
      // Fallback к localStorage
    }

    // Объединяем по id, выбирая более свежую запись
    const merged = new Map<string, SheetPreset>()
    for (const p of [...idbPresets, ...localPresets]) {
      const prev = merged.get(p.id)
      if (!prev || (p.updatedAt ?? 0) >= (prev.updatedAt ?? 0)) {
        merged.set(p.id, p)
      }
    }

    const result = Array.from(merged.values())
    result.sort((a, b) => b.updatedAt - a.updatedAt)
    return result
  },

  async saveUserPreset(preset: Omit<SheetPreset, 'isSystem' | 'updatedAt' | 'deletedAt'>): Promise<SheetPreset> {
    const record: SheetPreset = JSON.parse(JSON.stringify({
      ...preset,
      isSystem: false,
      updatedAt: Date.now(),
      deletedAt: null
    }))

    const currentLocal = readLocalPresets().filter((p) => p.id !== record.id)
    writeLocalPresets([record, ...currentLocal])

    try {
      const db = getDb()
      await db.presets.put(record)
    } catch {
      // ignore
    }
    return record
  },

  async softDeleteUserPreset(id: string): Promise<void> {
    const currentLocal = readLocalPresets().filter((p) => p.id !== id)
    writeLocalPresets(currentLocal)

    try {
      const db = getDb()
      const existing = await db.presets.get(id)
      if (!existing || existing.isSystem) return
      await db.presets.put({
        ...existing,
        updatedAt: Date.now(),
        deletedAt: Date.now()
      })
    } catch {
      // ignore
    }
  },

  async importUserPresets(presets: SheetPreset[]): Promise<void> {
    const now = Date.now()
    const localMap = new Map(readLocalPresets().map((p) => [p.id, p]))

    for (const p of presets) {
      if (p.isSystem) continue
      const normalized: SheetPreset = JSON.parse(JSON.stringify({
        ...p,
        isSystem: false,
        updatedAt: p.updatedAt || now,
        deletedAt: p.deletedAt ?? null
      }))
      const prevLocal = localMap.get(normalized.id)
      if (!prevLocal || normalized.updatedAt >= prevLocal.updatedAt) {
        if (normalized.deletedAt === null) {
          localMap.set(normalized.id, normalized)
        } else {
          localMap.delete(normalized.id)
        }
      }
      try {
        const db = getDb()
        const existing = await db.presets.get(normalized.id)
        if (!existing || normalized.updatedAt >= existing.updatedAt) {
          await db.presets.put(normalized)
        }
      } catch {
        // ignore
      }
    }

    writeLocalPresets(Array.from(localMap.values()))
  }
}
