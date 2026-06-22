<template>
  <view class="map-picker">
    <!--
      支付宝小程序 map 组件差异：
      - 不支持 bindregionchange 事件（需要用 onRegionChange）
      - show-location 属性名称不同
      - 标记点 (markers) 属性结构有差异
      - 不支持 chooseLocation API，只能用地图手势
    -->
    <map
      id="travel-map"
      class="map-view"
      :latitude="centerLat"
      :longitude="centerLng"
      :scale="scale"
      :markers="markers"
      :show-location="true"
      onRegionChange="onRegionChange"
      @tap="onMapTap"
    />
    <!-- 中心点标记 -->
    <view class="center-marker">
      <text class="marker-icon">📍</text>
    </view>
    <!-- 底部信息栏 -->
    <view class="location-bar">
      <view class="location-info">
        <text class="location-address">{{ currentAddress || '移动地图选择位置（支付宝不支持原生选点）' }}</text>
        <text class="location-coords">
          {{ centerLat.toFixed(6) }}, {{ centerLng.toFixed(6) }}
        </text>
      </view>
      <button class="confirm-btn" @tap="onConfirm">确定位置</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'
import type { MapMarker } from '@/types'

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
const scale = ref(15)
const currentAddress = ref('')
const markers = ref<MapMarker[]>([])

function onRegionChange(e: any) {
  // 支付宝 map 的 regionchange 事件结构
  if (e.type === 'end') {
    centerLat.value = e.latitude
    centerLng.value = e.longitude
    currentAddress.value = `${e.latitude.toFixed(4)}, ${e.longitude.toFixed(4)}`
  }
}

function onMapTap(e: any) {
  const { latitude, longitude } = e.detail
  centerLat.value = latitude
  centerLng.value = longitude
  currentAddress.value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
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
  position: relative;
  width: 100%;
  height: 100vh;
}

.map-view {
  width: 100%;
  height: 100%;
}

.center-marker {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -100%);
  z-index: 100;
  pointer-events: none;

  .marker-icon { font-size: 48px; }
}

.location-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 20px 24px;
  padding-bottom: calc(20px + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
  z-index: 200;
}

.location-info {
  flex: 1;
  min-width: 0;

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

.confirm-btn {
  margin-left: 16px;
  padding: 12px 32px;
  font-size: 28px;
  color: #fff;
  background: #1677ff;
  border-radius: 8px;
  border: none;
}
</style>
