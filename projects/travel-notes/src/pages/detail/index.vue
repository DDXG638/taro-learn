<template>
  <view class="detail-page">
    <template v-if="note">
      <!-- 图片轮播 -->
      <view v-if="note.images.length > 0" class="image-section">
        <swiper
          :indicator-dots="note.images.length > 1"
          indicator-color="#ddd"
          indicator-active-color="#2d8cf0"
          class="image-swiper"
        >
          <swiper-item v-for="(img, i) in note.images" :key="i">
            <image
              :src="img.remoteUrl || img.tempFilePath"
              mode="aspectFill"
              class="swiper-img"
              @tap="onPreviewImages(i)"
            />
          </swiper-item>
        </swiper>
      </view>

      <!-- 标题区 -->
      <view class="title-section">
        <text class="note-title">{{ note.title }}</text>
        <view class="title-meta">
          <text class="meta-time">🕐 {{ formatFullDate(note.createTime) }}</text>
          <text v-if="!note.isSynced" class="meta-sync">📴 未同步</text>
        </view>
      </view>

      <!-- 位置信息 -->
      <view class="location-section">
        <view class="location-card">
          <text class="location-label">📍 {{ note.location.name || note.location.address || '未知地点' }}</text>
          <text class="location-coords">
            {{ note.location.latitude.toFixed(4) }}, {{ note.location.longitude.toFixed(4) }}
          </text>
          <!-- 小程序地图展示 -->
          <map
            v-if="note.location.latitude !== 0"
            class="detail-map"
            :latitude="note.location.latitude"
            :longitude="note.location.longitude"
            :markers="[locationMarker]"
            :scale="14"
            :enable-zoom="false"
            :enable-scroll="false"
          />
        </view>
      </view>

      <!-- 语音播放 -->
      <view v-if="note.voice" class="voice-section">
        <view class="voice-card">
          <text class="voice-label">🔊 语音笔记</text>
          <text class="voice-duration">时长：{{ formatVoiceDuration(note.voice.duration) }}</text>
          <button class="play-voice-btn" @tap="onPlayVoice">
            {{ isPlayingVoice ? '⏸ 暂停' : '▶️ 播放' }}
          </button>
        </view>
      </view>

      <!-- 富文本内容 -->
      <view class="content-section">
        <view class="content-html">
          <rich-text :nodes="note.content" />
        </view>
      </view>

      <!-- 标签 -->
      <view v-if="note.tags.length > 0" class="tag-section">
        <text
          v-for="tag in note.tags"
          :key="tag"
          class="note-tag"
        >{{ tag }}</text>
      </view>
    </template>

    <!-- 加载中 -->
    <view v-else class="loading-container">
      <text>加载中...</text>
    </view>

    <!-- 底部操作栏 -->
    <view v-if="note" class="bottom-bar">
      <button class="bar-btn" @tap="onShare">📤 分享</button>
      <button class="bar-btn" @tap="onEdit">✏️ 编辑</button>
      <button class="bar-btn danger" @tap="onDelete">🗑 删除</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useNotesStore } from '@/stores/notes'
import type { MapMarker } from '@/types'

const store = useNotesStore()
const note = computed(() => store.currentNote)
const isPlayingVoice = ref(false)

const locationMarker = computed<MapMarker>(() => ({
  id: 'detail-loc',
  latitude: note.value?.location.latitude || 0,
  longitude: note.value?.location.longitude || 0,
  title: note.value?.location.name || '',
  width: 30,
  height: 30
}))

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

function formatVoiceDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}分${s}秒`
}

function onPreviewImages(index: number) {
  const urls = (note.value?.images || []).map(i => i.remoteUrl || i.tempFilePath)
  Taro.previewImage({ urls, current: urls[index] })
}

function onPlayVoice() {
  if (!note.value?.voice?.tempFilePath) {
    Taro.showToast({ title: '语音文件不可用', icon: 'none' })
    return
  }
  const audio = Taro.createInnerAudioContext()
  audio.src = note.value.voice.tempFilePath
  isPlayingVoice.value = true
  audio.onEnded(() => { isPlayingVoice.value = false })
  audio.onError(() => {
    isPlayingVoice.value = false
    Taro.showToast({ title: '播放失败', icon: 'none' })
  })
  audio.play()
}

function onShare() {
  // 各平台分享方式不同：
  // 微信：useShareAppMessage + button open-type="share"
  // 支付宝：onShareAppMessage
  // H5：Web Share API 或自定义
  Taro.showToast({ title: '分享功能（见组件 ShareCard）', icon: 'none' })
}

function onEdit() {
  Taro.showToast({ title: '编辑功能开发中', icon: 'none' })
}

function onDelete() {
  Taro.showModal({
    title: '删除笔记',
    content: '确定要删除这条笔记吗？此操作不可恢复。'
  }).then(res => {
    if (res.confirm && note.value) {
      store.deleteNote(note.value.id)
      Taro.showToast({ title: '已删除', icon: 'success' })
      setTimeout(() => Taro.navigateBack(), 1000)
    }
  })
}

onMounted(() => {
  const instance = Taro.getCurrentInstance()
  const id = instance.router?.params?.id as string
  if (id) {
    const found = store.getNoteById(id)
    if (found) {
      store.currentNote = found
    } else {
      Taro.showToast({ title: '笔记不存在', icon: 'none' })
    }
  }
})
</script>

<style lang="scss">
.detail-page {
  background: #f6f8f9;
  min-height: 100vh;
  padding-bottom: 120px;
}

.image-swiper {
  width: 100%;
  height: 500px;

  .swiper-img { width: 100%; height: 100%; }
}

.title-section {
  margin: 16px;
  padding: 24px;
  background: #fff;
  border-radius: 12px;

  .note-title {
    display: block;
    font-size: 36px;
    font-weight: 600;
    color: #333;
    line-height: 1.4;
  }

  .title-meta {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 12px;
  }

  .meta-time { font-size: 24px; color: #999; }
  .meta-sync { font-size: 22px; color: #ff9900; }
}

.location-section {
  margin: 0 16px 16px;
}

.location-card {
  padding: 20px;
  background: #fff;
  border-radius: 12px;

  .location-label { display: block; font-size: 28px; color: #333; }
  .location-coords { display: block; margin-top: 4px; font-size: 22px; color: #999; }
}

.detail-map {
  width: 100%;
  height: 240px;
  margin-top: 12px;
  border-radius: 8px;
}

.voice-section {
  margin: 0 16px 16px;
}

.voice-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #e8f8f0;
  border-radius: 12px;

  .voice-label { font-size: 28px; color: #333; }
  .voice-duration { margin-left: 16px; font-size: 24px; color: #666; flex: 1; }

  .play-voice-btn {
    padding: 10px 24px;
    font-size: 26px;
    color: #fff;
    background: #19be6b;
    border-radius: 20px;
    border: none;
  }
}

.content-section {
  margin: 0 16px 16px;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  font-size: 30px;
  line-height: 1.8;
  color: #333;
}

.tag-section {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 0 16px 16px;
  padding: 20px;
  background: #fff;
  border-radius: 12px;

  .note-tag {
    padding: 8px 20px;
    font-size: 24px;
    color: #2d8cf0;
    background: #e8f4fd;
    border-radius: 20px;
  }
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100px 0;
  font-size: 28px;
  color: #999;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 16px;
  padding: 16px 24px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background: #fff;
  border-top: 1px solid #e8eaec;
  z-index: 100;

  .bar-btn {
    flex: 1;
    height: 72px;
    font-size: 28px;
    border-radius: 8px;
    border: none;
    background: #f6f8f9;
    color: #333;
    display: flex;
    align-items: center;
    justify-content: center;

    &.danger {
      color: #ed4014;
      background: #fff1f0;
    }
  }
}
</style>
