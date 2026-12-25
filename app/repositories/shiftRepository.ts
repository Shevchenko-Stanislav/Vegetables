import type { ActiveShift } from '~/types/ttk'
import { getDb } from '~/db'

export const shiftRepository = {
  async getActiveShift(): Promise<ActiveShift | null> {
    const db = getDb()
    const all = await db.shifts
      .filter((s) => s.deletedAt === null)
      .toArray()
    if (all.length === 0) return null
    all.sort((a, b) => b.updatedAt - a.updatedAt)
    return all[0] ?? null
  },

  async saveShift(shift: ActiveShift): Promise<void> {
    const db = getDb()
    const plain: ActiveShift = JSON.parse(JSON.stringify({
      ...shift,
      updatedAt: Date.now(),
      deletedAt: null
    }))
    await db.shifts.put(plain)
  },

  async softDeleteShift(id: string): Promise<void> {
    const db = getDb()
    const existing = await db.shifts.get(id)
    if (!existing) return
    await db.shifts.put({
      ...existing,
      updatedAt: Date.now(),
      deletedAt: Date.now()
    })
  }
}
