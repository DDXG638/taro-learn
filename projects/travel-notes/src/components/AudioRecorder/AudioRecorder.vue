<template>
  <view class="audio-recorder">
    <!-- 录音状态显示 -->
    <view class="record-status">
      <!-- 未开始 -->
      <view v-if="status === 'idle'" class="idle-state">
        <text class="record-icon">🎙️</text>
        <text class="record-hint">点击下方按钮开始录音</text>
        <text class="record-format-hint">
          当前平台录音格式：{{ currentFormat }}
        </text>
      </view>

      <!-- 录音中 -->
      <view v-if="status === 'recording'" class="recording-state">
        <view class="pulse-icon">
          <text class="pulse-dot" />
        </view>
        <text class="record-time">{{ formatTime(recordDuration) }}</text>
        <text class="recording-hint">正在录音...</text>
      </view>

      <!-- 已停止 -->
      <view v-if="status === 'stopped'" class="stopped-state">
        <text class="record-icon">✅</text>
        <text class="record-duration">录音时长：{{ formatTime(recordDuration) }}</text>
        <!-- 播放预览 -->
        <view class="playback-bar">
          <button class="play-btn" @tap="togglePlay">
            {{ isPlaying ? '⏸' : '▶️' }}
          </button>
          <view class="play-progress">
            <view class="progress-track">
              <view class="progress-fill" :style="{ width: playProgress + '%' }" />
            </view>
            <text class="progress-time">{{ formatTime(playCurrentTime) }} / {{ formatTime(recordDuration) }}</text>
          </view>
        </view>
        <view class="action-row">
          <button class="re-record-btn" @tap="reRecord">重录</button>
          <button class="done-btn" @tap="onDone">使用</button>
        </view>
      </view>
    </view>

    <!-- 录音按钮 -->
    <view v-if="status !== 'stopped'" class="record-btn-area">
      <view
        class="record-btn"
        :class="{ recording: status === 'recording' }"
        @tap="onRecordToggle"
      >
        <text>{{ status === 'recording' ? '⏹ 停止录音' : '🎙️ 开始录音' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import { isWeapp, isAlipay, isH5 } from '@/utils/platform'
import type { RecordStatus, VoiceAttachment } from '@/types'

const emit = defineEmits<{
  (e: 'done', voice: VoiceAttachment): void
}>()

const status = ref<RecordStatus>('idle')
const recordDuration = ref(0)
const recordFilePath = ref('')
const recordFormat = ref('mp3')
const recordFileSize = ref(0)
const isPlaying = ref(false)
const playCurrentTime = ref(0)
const playProgress = ref(0)

let recordTimer: ReturnType<typeof setInterval> | null = null
let recorderManager: Taro.RecorderManager | null = null
let innerAudioContext: Taro.InnerAudioContext | null = null

/** 当前平台的默认录音格式 */
const currentFormat = computed(() => {
  // 微信：默认 mp3，支持 aac
  // 支付宝：仅支持 amr
  // H5：取决于浏览器（通常 webm 或 wav）
  if (isWeapp()) return 'mp3 (微信)'
  if (isAlipay()) return 'amr (支付宝 — 仅支持此格式)'
  if (isH5()) return 'webm/wav (浏览器相关)'
  return 'mp3'
})

function formatTime(seconds: number): string {
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}

/** 初始化录音管理器 */
function initRecorder() {
  // Taro.getRecorderManager 在各平台的实现：
  // weapp → wx.getRecorderManager()
  // alipay → my.getRecorderManager()
  // h5 → 基于 MediaRecorder API 的模拟实现
  recorderManager = Taro.getRecorderManager()

  recorderManager.onStart(() => {
    status.value = 'recording'
    recordDuration.value = 0
    startTimer()
  })

  recorderManager.onStop((res) => {
    status.value = 'stopped'
    recordFilePath.value = res.tempFilePath
    recordDuration.value = res.duration  // 注意：支付宝返回秒，微信返回毫秒
    // 微信 duration 单位是毫秒，需要转换
    if (isWeapp() && res.duration > 1000) {
      recordDuration.value = Math.round(res.duration / 1000)
    }
    stopTimer()
  })

  recorderManager.onError((err) => {
    Taro.showToast({ title: '录音失败', icon: 'none' })
    status.value = 'idle'
    stopTimer()
  })
}

function startTimer() {
  recordTimer = setInterval(() => {
    recordDuration.value++
  }, 1000)
}

function stopTimer() {
  if (recordTimer) {
    clearInterval(recordTimer)
    recordTimer = null
  }
}

/** 开始/停止录音 */
function onRecordToggle() {
  if (status.value === 'idle') {
    if (!recorderManager) initRecorder()
    recorderManager!.start({
      duration: 60000,               // 最长 60 秒
      sampleRate: isAlipay() ? 8000 : 16000,
      numberOfChannels: 1,
      encodeBitRate: 48000,
      format: isAlipay() ? 'amr' : 'mp3'  // 支付宝只支持 amr
    })
  } else if (status.value === 'recording') {
    recorderManager?.stop()
  }
}

/** 播放/暂停预览 */
function togglePlay() {
  if (!innerAudioContext) {
    innerAudioContext = Taro.createInnerAudioContext()
    innerAudioContext.src = recordFilePath.value
    innerAudioContext.onPlay(() => { isPlaying.value = true })
    innerAudioContext.onPause(() => { isPlaying.value = false })
    innerAudioContext.onStop(() => { isPlaying.value = false })
    innerAudioContext.onEnded(() => { isPlaying.value = false })
    innerAudioContext.onTimeUpdate(() => {
      playCurrentTime.value = innerAudioContext!.currentTime
      if (recordDuration.value > 0) {
        playProgress.value = (playCurrentTime.value / recordDuration.value) * 100
      }
    })
  }

  if (isPlaying.value) {
    innerAudioContext.pause()
  } else {
    innerAudioContext.play()
  }
}

/** 重新录制 */
function reRecord() {
  if (innerAudioContext) {
    innerAudioContext.destroy()
    innerAudioContext = null
  }
  status.value = 'idle'
  recordDuration.value = 0
  recordFilePath.value = ''
  playCurrentTime.value = 0
  playProgress.value = 0
}

/** 确认使用 */
function onDone() {
  emit('done', {
    tempFilePath: recordFilePath.value,
    duration: recordDuration.value,
    format: recordFormat.value,
    fileSize: recordFileSize.value
  })
}
</script>

<style lang="scss">
.audio-recorder {
  padding: 40px 24px;
}

.record-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 0;
}

.idle-state {
  text-align: center;

  .record-icon { font-size: 80px; }
  .record-hint { display: block; margin-top: 24px; font-size: 28px; color: #666; }
  .record-format-hint { display: block; margin-top: 12px; font-size: 22px; color: #999; }
}

.recording-state {
  text-align: center;

  .pulse-icon {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: rgba(237, 64, 20, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    animation: pulse 1.5s infinite;

    .pulse-dot {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #ed4014;
    }
  }

  .record-time {
    display: block;
    margin-top: 24px;
    font-size: 48px;
    font-weight: 300;
    color: #ed4014;
    font-variant-numeric: tabular-nums;
  }

  .recording-hint {
    display: block;
    margin-top: 8px;
    font-size: 24px;
    color: #999;
  }
}

.stopped-state {
  text-align: center;
  width: 100%;

  .record-icon { font-size: 64px; }
  .record-duration { display: block; margin-top: 16px; font-size: 28px; color: #333; }

  .playback-bar {
    display: flex;
    align-items: center;
    margin-top: 20px;
    padding: 0 24px;
    gap: 16px;
  }

  .play-btn {
    width: 72px;
    height: 72px;
    font-size: 32px;
    background: #f0f0f0;
    border: none;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }

  .play-progress {
    flex: 1;
  }

  .progress-track {
    height: 6px;
    background: #e8eaec;
    border-radius: 3px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: #2d8cf0;
    border-radius: 3px;
    transition: width 0.2s;
  }

  .progress-time {
    display: block;
    margin-top: 8px;
    font-size: 22px;
    color: #999;
    text-align: right;
  }

  .action-row {
    display: flex;
    gap: 24px;
    margin-top: 32px;
    padding: 0 24px;
    width: 100%;
  }

  .re-record-btn, .done-btn {
    flex: 1;
    height: 80px;
    font-size: 28px;
    border-radius: 8px;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .re-record-btn { background: #f5f5f5; color: #666; }
  .done-btn { background: #2d8cf0; color: #fff; }
}

.record-btn-area {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.record-btn {
  padding: 20px 60px;
  font-size: 30px;
  color: #2d8cf0;
  background: #e8f4fd;
  border-radius: 48px;

  &.recording {
    color: #fff;
    background: #ed4014;
  }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
}
</style>
