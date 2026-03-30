import type { Snippet } from '../types'

const LOCAL_SNIPPETS_KEY = 'cf_local_snippets'
const LOCAL_SHARES_KEY = 'cf_local_shares'

interface LocalSharePayload {
  title: string
  code: string
  languageKey: string
  stdin?: string
  createdAt: string
}

const makeId = () => `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function saveLocalSnippet(payload: { title: string; code: string; languageKey: string; stdin?: string }): Snippet {
  const now = new Date().toISOString()
  const snippet: Snippet = {
    id: makeId(),
    title: payload.title,
    code: payload.code,
    languageKey: payload.languageKey,
    stdin: payload.stdin,
    isPublic: false,
    isPinned: false,
    createdAt: now,
    updatedAt: now,
  }

  const existing = readLocalSnippets()
  existing.unshift(snippet)
  localStorage.setItem(LOCAL_SNIPPETS_KEY, JSON.stringify(existing.slice(0, 100)))
  return snippet
}

export function readLocalSnippets(): Snippet[] {
  try {
    const raw = localStorage.getItem(LOCAL_SNIPPETS_KEY)
    if (!raw) return []
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function createLocalShare(payload: { title: string; code: string; languageKey: string; stdin?: string }): string {
  const slug = makeId()
  const shares = readLocalShares()
  shares[slug] = {
    title: payload.title,
    code: payload.code,
    languageKey: payload.languageKey,
    stdin: payload.stdin,
    createdAt: new Date().toISOString(),
  }
  localStorage.setItem(LOCAL_SHARES_KEY, JSON.stringify(shares))
  return slug
}

export function getLocalShare(slug: string): (Snippet & { user?: { name?: string } }) | null {
  const shares = readLocalShares()
  const hit = shares[slug]
  if (!hit) return null
  return {
    id: slug,
    title: hit.title,
    code: hit.code,
    languageKey: hit.languageKey,
    stdin: hit.stdin,
    isPublic: true,
    shareSlug: slug,
    isPinned: false,
    createdAt: hit.createdAt,
    updatedAt: hit.createdAt,
    user: { name: 'Local' },
  }
}

function readLocalShares(): Record<string, LocalSharePayload> {
  try {
    const raw = localStorage.getItem(LOCAL_SHARES_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed as Record<string, LocalSharePayload> : {}
  } catch {
    return {}
  }
}
