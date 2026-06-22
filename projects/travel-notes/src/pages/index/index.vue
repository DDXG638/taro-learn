<template>
  <view class="index-page">
    <!-- 地图区域（折叠卡片） -->
    <view class="map-card">
      <view class="map-card-header">
        <view class="header-left">
          <text class="location-icon">📍</text>
          <text class="current-location">
            {{ currentAddress || '获取位置中...' }}
          </text>
        </view>
        <button class="locate-btn" @tap="onRefreshLocation">
          <text>🔄</text>
        </button>
      </view>
      <!-- 地图缩略图区域（点击可进入全屏地图） -->
      <view class="map-thumb" @tap="onOpenFullMap">
        <map
          v-if="showMap"
          class="mini-map"
          :latitude="currentLat"
          :longitude="currentLng"
          :markers="mapMarkers"
          :scale="12"
          :show-location="true"
          :enable-zoom="false"
          :enable-scroll="false"
          :enable-rotate="false"
        />
        <view class="map-overlay">
          <text class="overlay-text">查看附近笔记 ({{ nearbyCount }})</text>
        </view>
      </view>
    </view>

    <!-- 筛选标签 -->
    <view class="tag-filter">
      <scroll-view scroll-x :show-scrollbar="false" class="tag-scroll">
        <view
          v-for="tag in filterTags"
          :key="tag"
          class="tag-item"
          :class="{ active: activeTag === tag }"
          @tap="onTagFilter(tag)"
        >
          {{ tag }}
        </view>
      </scroll-view>
    </view>

    <!-- 笔记列表 -->
    <scroll-view
      class="note-list"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <view
        v-for="note in filteredNotes"
        :key="note.id"
        class="note-card"
        @tap="onNoteTap(note)"
      >
        <!-- 图片预览 -->
        <view v-if="note.images.length > 0" class="note-images">
          <image
            v-for="(img, i) in note.images.slice(0, 3)"
            :key="i"
            :src="img.tempFilePath || img.remoteUrl"
            mode="aspectFill"
            class="note-image"
            :class="{ 'multi-2': note.images.length === 2, 'multi-3': note.images.length >= 3 }"
          />
        </view>

        <!-- 笔记内容 -->
        <view class="note-body">
          <text class="note-title">{{ note.title }}</text>
          <text class="note-preview">{{ stripHtml(note.content).slice(0, 80) }}</text>
        </view>

        <!-- 底部信息 -->
        <view class="note-footer">
          <view class="footer-left">
            <text class="note-location">📍 {{ note.location.name || note.location.address || '未知地点' }}</text>
            <text v-if="note.distance" class="note-distance">{{ note.distance }}</text>
          </view>
          <text class="note-time">{{ formatDate(note.createTime) }}</text>
        </view>

        <!-- 标签 -->
        <view v-if="note.tags.length > 0" class="note-tags">
          <text v-for="tag in note.tags" :key="tag" class="note-tag">{{ tag }}</text>
          <!-- 语音标记 -->
          <view v-if="note.voice" class="voice-badge">
            <text class="voice-icon">🔊</text>
            <text>{{ note.voice.duration }}s</text>
          </view>
        </view>
      </view>

      <!-- 无内容 -->
      <view v-if="filteredNotes.length === 0 && !refreshing" class="empty-notes">
        <text class="empty-icon">📝</text>
        <text class="empty-text">还没有旅行笔记</text>
        <text class="empty-hint">去「记录」页写下你的第一篇吧</text>
      </view>
    </scroll-view>

    <!-- 同步状态条 -->
    <view v-if="store.unsyncedCount > 0" class="sync-bar" @tap="store.syncNotes()">
      <text>📤 {{ store.unsyncedCount }} 条笔记未同步，点击同步</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useNotesStore } from '@/stores/notes'
import { getCurrentLocation } from '@/services/location'
import { calcDistance, formatDistance } from '@/services/location'
import type { TravelNote, MapMarker } from '@/types'

const store = useNotesStore()
const currentLat = ref(30.2741)
const currentLng = ref(120.1551)
const currentAddress = ref('')
const showMap = ref(true)
const refreshing = ref(false)
const nearbyCount = ref(0)
const activeTag = ref('全部')

const filterTags = ['全部', '风景', '美食', '住宿', '徒步', '海滩', '古镇', '城市']

const mapMarkers = computed<MapMarker[]>(() =>
  store.notes.map(note => ({
    id: note.id,
    latitude: note.location.latitude,
    longitude: note.location.longitude,
    title: note.title,
    iconPath: '',
    width: 20,
    height: 20,
    callout: {
      content: note.title.slice(0, 10),
      display: 'BYCLICK'
    }
  }))
)

const filteredNotes = computed(() => {
  let result = store.notes
  if (activeTag.value !== '全部') {
    result = result.filter(n => n.tags.includes(activeTag.value))
  }
  // 计算距离
  return result.map(note => ({
    ...note,
    distance: formatDistance(calcDistance(
      currentLat.value, currentLng.value,
      note.location.latitude, note.location.longitude
    ))
  }))
})

function stripHtml(html: string): string {
  return html ? html.replace(/<[^>]+>/g, '') : ''
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

async function onRefreshLocation() {
  try {
    const loc = await getCurrentLocation()
    currentLat.value = loc.latitude
    currentLng.value = loc.longitude
    currentAddress.value = loc.address || `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`
  } catch {
    Taro.showToast({ title: '定位失败', icon: 'none' })
  }
}

function onOpenFullMap() {
  Taro.showToast({ title: '全屏地图开发中（见 MapPicker 组件）', icon: 'none' })
}

function onTagFilter(tag: string) {
  activeTag.value = tag
}

async function onRefresh() {
  refreshing.value = true
  await store.fetchRemoteNotes()
  refreshing.value = false
}

function onLoadMore() {
  // 分页加载（使用 Mock 数据时已全部加载）
}

function onNoteTap(note: TravelNote) {
  Taro.navigateTo({ url: `/pages/detail/index?id=${note.id}` })
}

onMounted(async () => {
  store.loadLocalNotes()
  if (store.notes.length === 0) {
    await store.fetchRemoteNotes()
  }
  nearbyCount.value = store.notes.length
  await onRefreshLocation()
})
</script>

<style lang="scss">
.index-page {
  background: #f6f8f9;
  min-height: 100vh;
  padding-bottom: 120px;
}

// 地图卡片
.map-card {
  margin: 16px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.map-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;

  .header-left {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .location-icon { font-size: 28px; margin-right: 8px; }
  .current-location { font-size: 26px; color: #333; }

  .locate-btn {
    background: none;
    border: none;
    font-size: 28px;
    padding: 4px;
    margin-left: 12px;
  }
}

.map-thumb {
  position: relative;
  width: 100%;
  height: 240px;

  .mini-map {
    width: 100%;
    height: 100%;
  }

  .map-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 16px;
    background: linear-gradient(transparent, rgba(0,0,0,0.4));

    .overlay-text {
      font-size: 24px;
      color: #fff;
    }
  }
}

// 标签筛选
.tag-filter {
  background: #fff;
  padding: 16px 0;
}

.tag-scroll {
  display: flex;
  white-space: nowrap;
  padding: 0 16px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  height: 52px;
  padding: 0 20px;
  margin-right: 12px;
  font-size: 24px;
  color: #666;
  background: #f6f8f9;
  border-radius: 26px;

  &.active {
    color: #fff;
    background: #2d8cf0;
  }
}

// 笔记列表
.note-list {
  padding: 12px 16px;
}

.note-card {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 16px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.note-images {
  display: flex;
  gap: 4px;
  padding: 4px;

  .note-image {
    width: 100%;
    height: 320px;
    border-radius: 8px 8px 0 0;

    &.multi-2 { width: 50%; height: 240px; }
    &.multi-3 { width: 33.33%; height: 200px; }
  }
}

.note-body {
  padding: 16px 20px 0;

  .note-title {
    display: block;
    font-size: 32px;
    font-weight: 500;
    color: #333;
  }

  .note-preview {
    display: block;
    margin-top: 8px;
    font-size: 26px;
    color: #808695;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;

  .footer-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .note-location {
    font-size: 22px;
    color: #999;
  }

  .note-distance {
    font-size: 22px;
    color: #2d8cf0;
  }

  .note-time {
    font-size: 22px;
    color: #c5c8ce;
  }
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 20px 16px;

  .note-tag {
    padding: 4px 12px;
    font-size: 20px;
    color: #2d8cf0;
    background: #e8f4fd;
    border-radius: 4px;
  }

  .voice-badge {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 12px;
    font-size: 20px;
    color: #19be6b;
    background: #e8f8f0;
    border-radius: 4px;
  }
}

// 空状态
.empty-notes {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;

  .empty-icon { font-size: 80px; }
  .empty-text { margin-top: 20px; font-size: 28px; color: #999; }
  .empty-hint { margin-top: 8px; font-size: 24px; color: #c5c8ce; }
}

// 同步栏
.sync-bar {
  position: fixed;
  bottom: 100px;
  left: 16px;
  right: 16px;
  padding: 16px 24px;
  text-align: center;
  font-size: 26px;
  color: #fff;
  background: #2d8cf0;
  border-radius: 12px;
  z-index: 50;
}
</style>
