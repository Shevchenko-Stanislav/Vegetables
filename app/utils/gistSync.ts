import type { ActiveShift, ExportBundle, SheetPreset } from '~/types/ttk'

const LS_SYNC_CONFIG_KEY = 'vegetables-ttk:gist-sync:v1'
const GIST_FILENAME = 'ovoshi-ttk-sync.json'
const GITHUB_API = 'https://api.github.com'

export interface GistSyncConfig {
  token: string
  gistId: string
  lastSyncedAt: number | null
}

export interface GistSyncMergeResult {
  mergedShift: ActiveShift | null
  mergedPresets: SheetPreset[]
  shouldUpdateLocalShift: boolean
  shouldUpdateLocalPresets: boolean
  shouldPushRemote: boolean
}

export function loadGistSyncConfig(): GistSyncConfig | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(LS_SYNC_CONFIG_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<GistSyncConfig>
    if (!parsed.token || typeof parsed.token !== 'string') return null
    return {
      token: parsed.token.trim(),
      gistId: typeof parsed.gistId === 'string' ? parsed.gistId.trim() : '',
      lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : null
    }
  } catch {
    return null
  }
}

export function saveGistSyncConfig(config: GistSyncConfig): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(LS_SYNC_CONFIG_KEY, JSON.stringify({
      token: config.token.trim(),
      gistId: config.gistId.trim(),
      lastSyncedAt: config.lastSyncedAt
    }))
  } catch {
    // ignore
  }
}

export function clearGistSyncConfig(): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(LS_SYNC_CONFIG_KEY)
  } catch {
    // ignore
  }
}

/**
 * Кодирует token + gistId в одну строку для быстрого переноса на телефон.
 */
export function encodePairingString(token: string, gistId: string): string {
  return `${token.trim()}::${gistId.trim()}`
}

export function decodePairingString(raw: string): { token: string; gistId: string } | null {
  const trimmed = raw.trim()
  if (!trimmed.includes('::')) return null
  const [token, gistId] = trimmed.split('::')
  if (!token?.trim()) return null
  return { token: token.trim(), gistId: (gistId ?? '').trim() }
}

/**
 * Чистая функция слияния локальных и удалённых данных по стратегии Last-Write-Wins (updatedAt).
 */
export function mergeSyncBundles(
  local: { shift: ActiveShift | null; userPresets: SheetPreset[] },
  remote: { shift: ActiveShift | null; userPresets: SheetPreset[] } | null
): GistSyncMergeResult {
  if (!remote) {
    return {
      mergedShift: local.shift,
      mergedPresets: local.userPresets,
      shouldUpdateLocalShift: false,
      shouldUpdateLocalPresets: false,
      shouldPushRemote: true
    }
  }

  // 1. Слияние смены (LWW по updatedAt)
  let mergedShift = local.shift
  let shouldUpdateLocalShift = false
  let shouldPushRemote = false

  if (remote.shift && !local.shift) {
    mergedShift = remote.shift
    shouldUpdateLocalShift = true
  } else if (local.shift && !remote.shift) {
    mergedShift = local.shift
    shouldPushRemote = true
  } else if (local.shift && remote.shift) {
    if ((remote.shift.updatedAt ?? 0) > (local.shift.updatedAt ?? 0)) {
      mergedShift = remote.shift
      shouldUpdateLocalShift = true
    } else if ((local.shift.updatedAt ?? 0) > (remote.shift.updatedAt ?? 0)) {
      mergedShift = local.shift
      shouldPushRemote = true
    }
  }

  // 2. Слияние пользовательских пресетов (LWW по id + updatedAt, включая deletedAt)
  const localMap = new Map(local.userPresets.filter((p) => !p.isSystem).map((p) => [p.id, p]))
  const remoteMap = new Map(remote.userPresets.filter((p) => !p.isSystem).map((p) => [p.id, p]))
  const allIds = new Set([...localMap.keys(), ...remoteMap.keys()])

  const mergedPresets: SheetPreset[] = []
  let shouldUpdateLocalPresets = false

  for (const id of allIds) {
    const lp = localMap.get(id)
    const rp = remoteMap.get(id)

    if (lp && !rp) {
      mergedPresets.push(lp)
      shouldPushRemote = true
    } else if (!lp && rp) {
      mergedPresets.push(rp)
      shouldUpdateLocalPresets = true
    } else if (lp && rp) {
      if ((rp.updatedAt ?? 0) > (lp.updatedAt ?? 0)) {
        mergedPresets.push(rp)
        shouldUpdateLocalPresets = true
      } else if ((lp.updatedAt ?? 0) > (rp.updatedAt ?? 0)) {
        mergedPresets.push(lp)
        shouldPushRemote = true
      } else {
        mergedPresets.push(lp)
      }
    }
  }

  return {
    mergedShift,
    mergedPresets,
    shouldUpdateLocalShift,
    shouldUpdateLocalPresets,
    shouldPushRemote
  }
}

function buildHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28'
  }
}

async function parseGithubError(res: Response): Promise<string> {
  if (res.status === 401) return 'Неверный GitHub токен (401). Проверьте токен и право gist.'
  if (res.status === 403) return 'Доступ запрещён (403). Убедитесь, что у токена включено право gist.'
  if (res.status === 404) return 'Gist не найден (404). Проверьте ID Gist или очистите поле ID, чтобы создать новый.'
  try {
    const data = await res.json() as { message?: string }
    return data.message ? `Ошибка GitHub (${res.status}): ${data.message}` : `Ошибка GitHub (${res.status})`
  } catch {
    return `Ошибка GitHub (${res.status})`
  }
}

export async function fetchGistBundle(token: string, gistId: string): Promise<ExportBundle | null> {
  const res = await fetch(`${GITHUB_API}/gists/${encodeURIComponent(gistId.trim())}`, {
    method: 'GET',
    headers: buildHeaders(token),
    cache: 'no-store'
  })

  if (!res.ok) {
    throw new Error(await parseGithubError(res))
  }

  const data = await res.json() as {
    files?: Record<string, { content?: string }>
  }
  const file = data.files?.[GIST_FILENAME]
  if (!file?.content) return null

  try {
    const parsed = JSON.parse(file.content) as ExportBundle
    if (!parsed || parsed.version !== 1) return null
    return parsed
  } catch {
    return null
  }
}

export async function createGistBundle(token: string, bundle: ExportBundle): Promise<string> {
  const res = await fetch(`${GITHUB_API}/gists`, {
    method: 'POST',
    headers: buildHeaders(token),
    body: JSON.stringify({
      description: 'Овощи — ТТК (синхронизация смен и пресетов)',
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(bundle, null, 2)
        }
      }
    })
  })

  if (!res.ok) {
    throw new Error(await parseGithubError(res))
  }

  const data = await res.json() as { id?: string }
  if (!data.id) {
    throw new Error('GitHub не вернул ID созданного Gist')
  }
  return data.id
}

export async function updateGistBundle(token: string, gistId: string, bundle: ExportBundle): Promise<void> {
  const res = await fetch(`${GITHUB_API}/gists/${encodeURIComponent(gistId.trim())}`, {
    method: 'PATCH',
    headers: buildHeaders(token),
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(bundle, null, 2)
        }
      }
    })
  })

  if (!res.ok) {
    throw new Error(await parseGithubError(res))
  }
}
