<template>
  <view class="mine-page">
    <!-- 头部 -->
    <view class="mine-header">
      <view class="header-bg" />
      <view class="user-card">
        <view class="avatar-wrap">
          <text class="avatar-text">🧳</text>
        </view>
        <text class="user-name">旅行者</text>
        <text class="user-stats">
          已记录 {{ store.notes.length }} 条旅行笔记
        </text>
      </view>
    </view>

    <!-- 数据概览 -->
    <view class="stats-row">
      <view class="stat-item">
        <text class="stat-num">{{ store.notes.length }}</text>
        <text class="stat-label">笔记</text>
      </view>
      <view class="stat-item">
        <text class="stat-num">{{ uniqueLocations }}</text>
        <text class="stat-label">到过的地方</text>
      </view>
      <view class="stat-item">
        <text class="stat-num">{{ uniqueTags }}</text>
        <text class="stat-label">标签</text>
      </view>
      <view class="stat-item">
        <text class="stat-num">{{ store.unsyncedCount }}</text>
        <text class="stat-label">待同步</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-item" @tap="store.syncNotes()">
        <text class="menu-icon">📤</text>
        <text class="menu-label">同步笔记</text>
        <text v-if="store.unsyncedCount > 0" class="menu-badge">{{ store.unsyncedCount }}</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="onExportData">
        <text class="menu-icon">📦</text>
        <text class="menu-label">导出数据</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="onClearCache">
        <text class="menu-icon">🧹</text>
        <text class="menu-label">清理缓存</text>
        <text class="menu-hint">{{ cacheSize }}</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="onAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-label">关于</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 平台信息 -->
    <view class="platform-info">
      <text>🏗 当前平台：{{ currentPlatform }}</text>
      <text>📱 系统：{{ systemInfo }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import { useNotesStore } from '@/stores/notes'
import { getPlatform } from '@/utils/platform'
import { estimateStorageSize } from '@/utils/storage'

const store = useNotesStore()
const currentPlatform = ref('')
const systemInfo = ref('')
const cacheSize = ref('计算中...')

/** 去重的地点数量 */
const uniqueLocations = computed(() => {
  const names = new Set(
    store.notes.map(n => n.location.name || n.location.address).filter(Boolean)
  )
  return names.size
})

/** 去重的标签数量 */
const uniqueTags = computed(() => {
  const tags = new Set(store.notes.flatMap(n => n.tags))
  return tags.size
})

async function onSyncNow() {
  await store.syncNotes()
}

function onExportData() {
  Taro.showToast({ title: '导出功能开发中', icon: 'none' })
}

function onClearCache() {
  Taro.showModal({
    title: '清理缓存',
    content: '将删除所有本地缓存的已同步笔记数据，未同步的数据会保留。'
  }).then(res => {
    if (res.confirm) {
      // 实际清理逻辑
      cacheSize.value = '0 KB'
      Taro.showToast({ title: '缓存已清理', icon: 'success' })
    }
  })
}

function onAbout() {
  Taro.showModal({
    title: '旅行笔记',
    content: '基于 Taro 4.x 构建的多端旅行笔记应用\nVue3 + TypeScript + Pinia\n支持微信/支付宝/H5/RN',
    showCancel: false
  })
}

onMounted(async () => {
  currentPlatform.value = getPlatform()
  try {
    const info = await Taro.getSystemInfo()
    systemInfo.value = `${info.platform} ${info.version}`
  } catch {
    systemInfo.value = '未知'
  }
  // 估算缓存大小
  const size = estimateStorageSize()
  cacheSize.value = size > 1024 * 1024
    ? `${(size / 1024 / 1024).toFixed(1)} MB`
    : `${(size / 1024).toFixed(1)} KB`
})
</script>

<style lang="scss">
.mine-page {
  background: #f6f8f9;
  min-height: 100vh;
}

.mine-header {
  position: relative;
  padding-bottom: 40px;

  .header-bg {
    height: 200px;
    background: linear-gradient(135deg, #2d8cf0, #5cadff);
  }
}

.user-card {
  position: absolute;
  bottom: 0;
  left: 32px;
  right: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

  .avatar-wrap {
    width: 100px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #e8f4fd;
    border-radius: 50%;
    margin-top: -50px;
  }

  .avatar-text { font-size: 48px; }

  .user-name {
    margin-top: 16px;
    font-size: 34px;
    font-weight: 500;
  }

  .user-stats {
    margin-top: 8px;
    font-size: 24px;
    color: #808695;
  }
}

.stats-row {
  display: flex;
  margin: 80px 16px 16px;
  padding: 24px 0;
  background: #fff;
  border-radius: 12px;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;

  .stat-num {
    font-size: 40px;
    font-weight: 600;
    color: #2d8cf0;
  }

  .stat-label {
    margin-top: 8px;
    font-size: 24px;
    color: #808695;
  }
}

.menu-section {
  margin: 16px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 24px 20px;
  border-bottom: 1px solid #f6f8f9;

  &:last-child { border-bottom: none; }

  .menu-icon { font-size: 32px; margin-right: 16px; }
  .menu-label { flex: 1; font-size: 28px; color: #333; }
  .menu-hint { font-size: 24px; color: #c5c8ce; margin-right: 8px; }

  .menu-badge {
    min-width: 36px;
    height: 36px;
    line-height: 36px;
    text-align: center;
    font-size: 22px;
    color: #fff;
    background: #ed4014;
    border-radius: 18px;
    margin-right: 8px;
  }

  .menu-arrow { font-size: 32px; color: #c5c8ce; }
}

.platform-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 0;
  font-size: 22px;
  color: #c5c8ce;
}
</style>
