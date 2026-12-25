import { describe, expect, it } from 'vitest'
import type { ActiveShift, SheetPreset } from '~/types/ttk'
import {
  decodePairingString,
  encodePairingString,
  mergeSyncBundles
} from '~/utils/gistSync'

function makeShift(updatedAt: number, title: string): ActiveShift {
  return {
    id: 'shift-1',
    name: 'Рабочая смена',
    updatedAt,
    deletedAt: null,
    sheets: [
      {
        id: 'sheet-1',
        title,
        pool: 'main',
        showVegetablesSummary: false,
        items: [{ dishId: 'main-borsch', portions: 20 }]
      }
    ]
  }
}

function makePreset(id: string, name: string, updatedAt: number, deletedAt: number | null = null): SheetPreset {
  return {
    id,
    name,
    pool: 'main',
    dishIds: ['main-borsch'],
    showVegetablesSummary: false,
    isSystem: false,
    updatedAt,
    deletedAt
  }
}

describe('gistSync pairing string', () => {
  it('encodes and decodes token::gistId', () => {
    const encoded = encodePairingString('ghp_abc123', 'gist_999')
    expect(encoded).toBe('ghp_abc123::gist_999')
    expect(decodePairingString(encoded)).toEqual({
      token: 'ghp_abc123',
      gistId: 'gist_999'
    })
    expect(decodePairingString('invalid-string')).toBeNull()
  })
})

describe('mergeSyncBundles (Last-Write-Wins)', () => {
  it('picks remote shift when remote updatedAt is newer', () => {
    const localShift = makeShift(1000, 'Старый лист')
    const remoteShift = makeShift(2000, 'Новый лист с ПК')

    const res = mergeSyncBundles(
      { shift: localShift, userPresets: [] },
      { shift: remoteShift, userPresets: [] }
    )

    expect(res.shouldUpdateLocalShift).toBe(true)
    expect(res.shouldPushRemote).toBe(false)
    expect(res.mergedShift?.sheets[0]?.title).toBe('Новый лист с ПК')
  })

  it('pushes local shift when local updatedAt is newer', () => {
    const localShift = makeShift(3000, 'Изменено на телефоне')
    const remoteShift = makeShift(2000, 'Старое на ПК')

    const res = mergeSyncBundles(
      { shift: localShift, userPresets: [] },
      { shift: remoteShift, userPresets: [] }
    )

    expect(res.shouldUpdateLocalShift).toBe(false)
    expect(res.shouldPushRemote).toBe(true)
    expect(res.mergedShift?.sheets[0]?.title).toBe('Изменено на телефоне')
  })

  it('merges user presets by id and updatedAt including soft deletes', () => {
    const localPresets = [
      makePreset('p1', 'Локальный новый', 5000),
      makePreset('p2', 'Удалён локально', 4000, 4000),
      makePreset('p3', 'Только на телефоне', 1000)
    ]
    const remotePresets = [
      makePreset('p1', 'Обновлён на ПК', 6000),
      makePreset('p2', 'Был активен на ПК', 3000, null),
      makePreset('p4', 'Только на ПК', 2000)
    ]

    const res = mergeSyncBundles(
      { shift: makeShift(1000, 'Одинаково'), userPresets: localPresets },
      { shift: makeShift(1000, 'Одинаково'), userPresets: remotePresets }
    )

    expect(res.shouldUpdateLocalPresets).toBe(true)
    expect(res.shouldPushRemote).toBe(true)

    const byId = Object.fromEntries(res.mergedPresets.map((p) => [p.id, p]))
    expect(byId.p1?.name).toBe('Обновлён на ПК')
    expect(byId.p2?.deletedAt).toBe(4000)
    expect(byId.p3?.name).toBe('Только на телефоне')
    expect(byId.p4?.name).toBe('Только на ПК')
  })
})
