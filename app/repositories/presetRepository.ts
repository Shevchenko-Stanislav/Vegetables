import type { SheetPreset } from '~/types/ttk'
import { getDb } from '~/db'
import { SEED_PRESETS } from '~/data/seed'

export const presetRepository = {
  async listAll(): Promise<SheetPreset[]> {
    const db = getDb()
    const userPresets = await db.presets
      .filter((p) => p.deletedAt === null && !p.isSystem)
      .toArray()
    userPresets.sort((a, b) => b.updatedAt - a.updatedAt)
    return [...userPresets, ...SEED_PRESETS]
  },

  async listUserPresets(): Promise<SheetPreset[]> {
    const db = getDb()
    const userPresets = await db.presets
      .filter((p) => p.deletedAt === null && !p.isSystem)
      .toArray()
    userPresets.sort((a, b) => b.updatedAt - a.updatedAt)
    return userPresets
  },

  async saveUserPreset(preset: Omit<SheetPreset, 'isSystem' | 'updatedAt' | 'deletedAt'>): Promise<SheetPreset> {
    const db = getDb()
    const record: SheetPreset = JSON.parse(JSON.stringify({
      ...preset,
      isSystem: false,
      updatedAt: Date.now(),
      deletedAt: null
    }))
    await db.presets.put(record)
    return record
  },

  async softDeleteUserPreset(id: string): Promise<void> {
    const db = getDb()
    const existing = await db.presets.get(id)
    if (!existing || existing.isSystem) return
    await db.presets.put({
      ...existing,
      updatedAt: Date.now(),
      deletedAt: Date.now()
    })
  },

  async importUserPresets(presets: SheetPreset[]): Promise<void> {
    const db = getDb()
    const now = Date.now()
    for (const p of presets) {
      if (p.isSystem) continue
      const existing = await db.presets.get(p.id)
      if (!existing || (p.updatedAt ?? 0) >= existing.updatedAt) {
        await db.presets.put(JSON.parse(JSON.stringify({
          ...p,
          isSystem: false,
          updatedAt: p.updatedAt || now,
          deletedAt: p.deletedAt ?? null
        })))
      }
    }
  }
}
