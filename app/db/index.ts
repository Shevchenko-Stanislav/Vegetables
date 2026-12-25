import Dexie, { type EntityTable } from 'dexie'
import type { ActiveShift, RecipeOverride, SheetPreset } from '~/types/ttk'

export class TtkDatabase extends Dexie {
  shifts!: EntityTable<ActiveShift, 'id'>
  presets!: EntityTable<SheetPreset, 'id'>
  recipeOverrides!: EntityTable<RecipeOverride, 'id'>

  constructor() {
    super('vegetables-ttk-db')
    this.version(1).stores({
      shifts: 'id, updatedAt, deletedAt',
      presets: 'id, pool, isSystem, updatedAt, deletedAt',
      recipeOverrides: 'id, dishId, updatedAt, deletedAt'
    })
  }
}

let dbInstance: TtkDatabase | null = null

export function getDb(): TtkDatabase {
  if (!dbInstance) {
    dbInstance = new TtkDatabase()
  }
  return dbInstance
}
