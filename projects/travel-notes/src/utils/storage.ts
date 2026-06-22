import Taro from '@tarojs/taro'
import { getStorageKey } from './platform'
import type { TravelNote } from '@/types'

/**
 * 离线存储策略：
 * 1. 所有笔记数据优先存储到本地
 * 2. 网络可用时自动上传到云端
 * 3. 冲突以云端为准（服务端时间戳更新）
 */

const NOTES_KEY = 'travel_notes'
const SYNC_QUEUE_KEY = 'sync_queue'

/** 保存笔记到本地 */
export function saveNotesLocally(notes: TravelNote[]): void {
  Taro.setStorageSync(getStorageKey(NOTES_KEY), JSON.stringify(notes))
}

/** 读取本地笔记 */
export function getNotesLocally(): TravelNote[] {
  try {
    const data = Taro.getStorageSync(getStorageKey(NOTES_KEY))
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

/** 添加一条笔记到本地 */
export function addNoteLocally(note: TravelNote): void {
  const notes = getNotesLocally()
  notes.unshift(note)
  saveNotesLocally(notes)
}

/** 更新一条本地笔记 */
export function updateNoteLocally(noteId: string, updates: Partial<TravelNote>): void {
  const notes = getNotesLocally()
  const idx = notes.findIndex(n => n.id === noteId)
  if (idx > -1) {
    notes[idx] = { ...notes[idx], ...updates, updateTime: new Date().toISOString() }
    saveNotesLocally(notes)
  }
}

/** 删除一条本地笔记 */
export function deleteNoteLocally(noteId: string): void {
  const notes = getNotesLocally().filter(n => n.id !== noteId)
  saveNotesLocally(notes)
}

/** 获取未同步的笔记 */
export function getUnsyncedNotes(): TravelNote[] {
  return getNotesLocally().filter(n => !n.isSynced)
}

/** 标记笔记为已同步 */
export function markSynced(noteId: string): void {
  updateNoteLocally(noteId, { isSynced: true })
}

/** 添加到同步队列 */
export function addToSyncQueue(noteId: string): void {
  const queue: string[] = Taro.getStorageSync(getStorageKey(SYNC_QUEUE_KEY)) || []
  if (!queue.includes(noteId)) {
    queue.push(noteId)
    Taro.setStorageSync(getStorageKey(SYNC_QUEUE_KEY), queue)
  }
}

/** 获取同步队列 */
export function getSyncQueue(): string[] {
  return Taro.getStorageSync(getStorageKey(SYNC_QUEUE_KEY)) || []
}

/** 从同步队列移除 */
export function removeFromSyncQueue(noteId: string): void {
  const queue = getSyncQueue().filter(id => id !== noteId)
  Taro.setStorageSync(getStorageKey(SYNC_QUEUE_KEY), queue)
}

/**
 * 笔记缓存大小估算
 * 小程序 Storage 上限 10MB，超过时清理旧缓存
 */
export function estimateStorageSize(): number {
  const notes = getNotesLocally()
  const jsonStr = JSON.stringify(notes)
  return new Blob ? new Blob([jsonStr]).size : jsonStr.length * 2
}

/**
 * 清理超出限制的旧笔记（保留最近的 50 条）
 */
export function trimLocalNotes(maxCount = 50): void {
  const notes = getNotesLocally()
  if (notes.length > maxCount) {
    const synced = notes.filter(n => n.isSynced)
    const unsynced = notes.filter(n => !n.isSynced)
    // 优先保留未同步的，已同步的只保留最近 30 条
    const keep = [...unsynced, ...synced.slice(0, maxCount - unsynced.length)]
    saveNotesLocally(keep)
  }
}
