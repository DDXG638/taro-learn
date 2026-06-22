// ==================== 笔记 ====================

/** 笔记类型 */
export type NoteType = 'text' | 'voice' | 'image' | 'mixed'

/** 地理位置 */
export interface Location {
  latitude: number
  longitude: number
  address?: string
  name?: string
}

/** 语音附件 */
export interface VoiceAttachment {
  tempFilePath: string
  duration: number       // 录音时长（秒）
  format: string         // 文件格式 mp3 | aac | amr | wav
  fileSize: number       // 文件大小（字节）
}

/** 图片附件 */
export interface ImageAttachment {
  tempFilePath: string
  remoteUrl?: string
  width: number
  height: number
  compressed: boolean
}

/** 旅行笔记 */
export interface TravelNote {
  id: string
  title: string
  content: string        // 富文本内容（HTML 格式）
  type: NoteType
  images: ImageAttachment[]
  voice?: VoiceAttachment
  location: Location
  tags: string[]
  createTime: string
  updateTime: string
  isDraft: boolean
  isSynced: boolean      // 是否已同步到云端
}

// ==================== 地图 ====================

/** 地图标记点 */
export interface MapMarker {
  id: string
  latitude: number
  longitude: number
  title?: string
  iconPath?: string
  width?: number
  height?: number
  callout?: {
    content: string
    display: 'ALWAYS' | 'BYCLICK'
  }
}

// ==================== 录音 ====================

/** 录音状态 */
export type RecordStatus = 'idle' | 'recording' | 'paused' | 'stopped'

/** 录音管理器接口（各平台实现不同） */
export interface IRecorderManager {
  start(options: RecordStartOptions): void
  pause(): void
  resume(): void
  stop(): void
  onStart(cb: () => void): void
  onPause(cb: () => void): void
  onStop(cb: (result: { tempFilePath: string; duration: number }) => void): void
  onError(cb: (err: Error) => void): void
}

export interface RecordStartOptions {
  duration?: number
  sampleRate?: number      // 采样率
  numberOfChannels?: number
  encodeBitRate?: number
  format?: 'mp3' | 'aac' | 'amr' | 'wav'
}

// ==================== 上传 ====================

/** 上传进度 */
export interface UploadProgress {
  progress: number        // 0-100
  totalBytes: number
  totalBytesSent: number
}

/** 上传结果 */
export interface UploadResult {
  url: string
  fileId?: string
}

// ==================== 平台适配 ====================

export type Platform = 'weapp' | 'alipay' | 'h5' | 'rn'
