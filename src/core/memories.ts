import { STARTER_MEMORIES } from '../data/trivia'
import type { Locale } from '../types'

const MEMORIES_STORAGE_KEY = 'sporting_ar_memories_v1'
const MAX_LOCAL_MEMORIES = 50

export interface UserMemory {
  id: string
  legendId: string
  author: string
  tag: string
  text: string
  createdAt: number
  isStarter?: boolean
}

function loadUserMemories(): UserMemory[] {
  try {
    const raw = localStorage.getItem(MEMORIES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveUserMemories(items: UserMemory[]): void {
  try {
    localStorage.setItem(MEMORIES_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_LOCAL_MEMORIES)))
  } catch {
    // ignore storage errors
  }
}

export function getMemoriesForLegend(legendId: string, locale: Locale): UserMemory[] {
  const local = loadUserMemories().filter(m => m.legendId === legendId)
  const starters: UserMemory[] = STARTER_MEMORIES
    .filter(s => s.legendId === legendId)
    .map(s => ({
      id: s.id,
      legendId: s.legendId,
      author: s.author,
      tag: s.tag[locale] || s.tag.pt,
      text: s.text[locale] || s.text.pt,
      createdAt: 0,
      isStarter: true,
    }))
  return [...local, ...starters]
}

export function addMemory(legendId: string, authorRaw: string, tagRaw: string, textRaw: string): UserMemory | null {
  const text = textRaw.trim().slice(0, 180)
  if (!text) return null
  const author = (authorRaw.trim() || 'Adepto Leonino').slice(0, 28)
  const tag = (tagRaw.trim() || 'Memória').slice(0, 24)
  const entry: UserMemory = {
    id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    legendId,
    author,
    tag,
    text,
    createdAt: Date.now(),
  }
  const all = loadUserMemories()
  all.unshift(entry)
  saveUserMemories(all)
  return entry
}

export function deleteMemory(memoryId: string): void {
  const remaining = loadUserMemories().filter(m => m.id !== memoryId)
  saveUserMemories(remaining)
}
