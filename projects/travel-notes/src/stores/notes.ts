import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import type { TravelNote, Location, VoiceAttachment, ImageAttachment } from '@/types'
import {
  getNotesLocally,
  saveNotesLocally,
  addNoteLocally,
  updateNoteLocally,
  deleteNoteLocally,
  getUnsyncedNotes,
  markSynced,
  trimLocalNotes
} from '@/utils/storage'
import { fetchNotes as fetchMockNotes } from '@/services/mock'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<TravelNote[]>([])
  const loading = ref(false)
  const currentNote = ref<TravelNote | null>(null)

  /** 未同步数量 */
  const unsyncedCount = computed(() => getUnsyncedNotes().length)

  /** 加载本地笔记 */
  function loadLocalNotes() {
    notes.value = getNotesLocally()
  }

  /** 从服务器加载笔记 */
  async function fetchRemoteNotes() {
    loading.value = true
    try {
      const remoteNotes = await fetchMockNotes()
      notes.value = remoteNotes
      saveNotesLocally(remoteNotes)
    } catch {
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      loading.value = false
    }
  }

  /** 创建新笔记 */
  function createNote(data: {
    title: string
    content: string
    images: ImageAttachment[]
    voice?: VoiceAttachment
    location: Location
    tags: string[]
  }): TravelNote {
    const note: TravelNote = {
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title: data.title,
      content: data.content,
      type: data.voice ? 'mixed' : data.images.length > 0 ? 'mixed' : 'text',
      images: data.images,
      voice: data.voice,
      location: data.location,
      tags: data.tags,
      createTime: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      isDraft: false,
      isSynced: false
    }

    addNoteLocally(note)
    notes.value.unshift(note)
    trimLocalNotes()
    return note
  }

  /** 更新笔记 */
  function updateNote(id: string, updates: Partial<TravelNote>) {
    updateNoteLocally(id, updates)
    const idx = notes.value.findIndex(n => n.id === id)
    if (idx > -1) {
      notes.value[idx] = { ...notes.value[idx], ...updates }
    }
  }

  /** 删除笔记 */
  function deleteNote(id: string) {
    deleteNoteLocally(id)
    notes.value = notes.value.filter(n => n.id !== id)
  }

  /** 获取单条笔记 */
  function getNoteById(id: string): TravelNote | undefined {
    return notes.value.find(n => n.id === id)
  }

  /** 同步未同步的笔记到服务器 */
  async function syncNotes() {
    const unsynced = getUnsyncedNotes()
    if (unsynced.length === 0) return

    Taro.showLoading({ title: '同步中...' })
    try {
      // 实际项目：逐条上传到服务器
      for (const note of unsynced) {
        // await api.post('/notes', note)
        markSynced(note.id)
      }
      Taro.hideLoading()
      Taro.showToast({ title: `同步完成 (${unsynced.length}条)`, icon: 'success' })
    } catch {
      Taro.hideLoading()
      Taro.showToast({ title: '同步失败，稍后重试', icon: 'none' })
    }
  }

  return {
    notes,
    loading,
    currentNote,
    unsyncedCount,
    loadLocalNotes,
    fetchRemoteNotes,
    createNote,
    updateNote,
    deleteNote,
    getNoteById,
    syncNotes
  }
})
