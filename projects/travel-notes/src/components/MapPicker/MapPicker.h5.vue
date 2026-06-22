<template>
  <view class="map-picker">
    <!--
      H5 端地图选点：
      - 实际项目中使用高德 JS API 2.0 或腾讯地图 SDK
      - 此处用占位实现演示结构，真实集成需要：
        1. index.html 中引入 SDK script
        2. 初始化地图实例
        3. 添加点击事件和中心标记
    -->
    <view id="h5-map-container" class="map-container">
      <view class="map-placeholder">
        <text class="placeholder-icon">🗺️</text>
        <text class="placeholder-text">
          H5 端地图选点
        </text>
        <text class="placeholder-hint">
          集成方案：高德 JS API 2.0 / 腾讯地图 SDK
        </text>
      </view>
    </view>

    <!-- 位置信息叠加层 -->
    <view class="location-overlay">
      <view class="location-card">
        <text class="location-address">{{ currentAddress || '点击地图选择位置' }}</text>
        <text class="location-coords">
          {{ centerLat.toFixed(6) }}, {{ centerLng.toFixed(6) }}
        </text>

        <!-- H5 端额外支持：搜索地址 -->
        <view class="address-search">
          <input
            class="search-input"
            v-model="searchText"
            placeholder="搜索地址..."
            @confirm="onSearch"
          />
          <button class="search-btn" @tap="onSearch">搜索</button>
        </view>
      </view>
      <button class="confirm-btn" @tap="onConfirm">确定位置</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { isH5 } from '@/utils/platform'

const props = defineProps<{
  latitude: number
  longitude: number
}>()

const emit = defineEmits<{
  (e: 'change', location: { latitude: number; longitude: number; address?: string; name?: string }): void
  (e: 'cancel'): void
}>()

const centerLat = ref(props.latitude)
const centerLng = ref(props.longitude)
const currentAddress = ref('')
const searchText = ref('')

/**
 * H5 端集成高德地图的代码示意（注释）
 *
 * 1. 在 index.html 中引入：
 *   <script src="https://webapi.amap.com/maps?v=2.0&key=YOUR_KEY"></script>
 *
 * 2. 初始化地图：
 *   const map = new AMap.Map('h5-map-container', {
 *     center: [centerLng.value, centerLat.value],
 *     zoom: 15
 *   })
 *
 * 3. 添加点选事件：
 *   map.on('click', (e) => {
 *     centerLat.value = e.lnglat.lat
 *     centerLng.value = e.lnglat.lng
 *   })
 *
 * 4. 地址搜索栏集成 AutoComplete：
 *   AMap.plugin('AMap.AutoComplete', () => { ... })
 */

function onSearch() {
  // 实际项目中使用高德 POI 搜索
  console.log('Search:', searchText.value)
}

function onConfirm() {
  emit('change', {
    latitude: centerLat.value,
    longitude: centerLng.value,
    address: currentAddress.value
  })
}
</script>

<style lang="scss">
.map-picker {
  width: 100%;
  height: 100vh;
  position: relative;
}

.map-container {
  width: 100%;
  height: 100%;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: #e8f4fd;

  .placeholder-icon {
    font-size: 80px;
  }

  .placeholder-text {
    margin-top: 20px;
    font-size: 34px;
    font-weight: 500;
    color: #2d8cf0;
  }

  .placeholder-hint {
    margin-top: 12px;
    font-size: 24px;
    color: #808695;
  }
}

.location-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 200;
}

.location-card {
  padding: 24px;
  background: #fff;
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.1);

  .location-address {
    display: block;
    font-size: 28px;
    color: #333;
  }

  .location-coords {
    display: block;
    margin-top: 4px;
    font-size: 22px;
    color: #999;
  }
}

.address-search {
  display: flex;
  margin-top: 16px;
  gap: 12px;

  .search-input {
    flex: 1;
    height: 64px;
    padding: 0 16px;
    font-size: 26px;
    background: #f6f8f9;
    border-radius: 8px;
    border: 1px solid #e8eaec;
  }

  .search-btn {
    height: 64px;
    padding: 0 24px;
    font-size: 26px;
    color: #fff;
    background: #2d8cf0;
    border-radius: 8px;
    border: none;
  }
}

.confirm-btn {
  width: 100%;
  height: 88px;
  line-height: 88px;
  text-align: center;
  font-size: 32px;
  color: #fff;
  background: #2d8cf0;
  border: none;
  border-radius: 0;
}
</style>
