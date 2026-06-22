<template>
  <view class="map-picker">
    <map
      id="travel-map"
      class="map-view"
      :latitude="centerLat"
      :longitude="centerLng"
      :scale="scale"
      :markers="markers"
      :show-location="true"
      @regionchange="onRegionChange"
      @tap="onMapTap"
    />
    <!-- 中心点标记 -->
    <view class="center-marker">
      <text class="marker-icon">📍</text>
    </view>
    <!-- 底部信息栏 -->
    <view class="location-bar">
      <view class="location-info">
        <text class="location-address">{{ currentAddress || '移动地图选择位置' }}</text>
        <text class="location-coords">
          {{ centerLat.toFixed(6) }}, {{ centerLng.toFixed(6) }}
        </text>
      </view>
      <button class="confirm-btn" @tap="onConfirm">确定位置</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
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

/** 地图区域变化（拖拽地图时触发） */
function onRegionChange(e: any) {
  if (e.type === 'end' && e.detail?.centerLocation) {
    centerLat.value = e.detail.centerLocation.latitude
    centerLng.value = e.detail.centerLocation.longitude
    // 获取地址（实际项目中调用逆地理编码 API）
    updateAddress(centerLat.value, centerLng.value)
  }
}

/** 点击地图选点 */
function onMapTap(e: any) {
  const { latitude, longitude } = e.detail
  centerLat.value = latitude
  centerLng.value = longitude
  updateAddress(latitude, longitude)
}

/** 更新地址信息 */
async function updateAddress(lat: number, lng: number) {
  // 实际项目中调用逆地理编码
  // import { reverseGeocode } from '@/services/location'
  // currentAddress.value = await reverseGeocode(lat, lng)
  currentAddress.value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
}

/** 确认选点 */
function onConfirm() {
  emit('change', {
    latitude: centerLat.value,
    longitude: centerLng.value,
    address: currentAddress.value
  })
}

/** 使用微信原生 chooseLocation（可选方案） */
async function useNativeChoose() {
  try {
    const res = await Taro.chooseLocation({})
    emit('change', {
      latitude: res.latitude,
      longitude: res.longitude,
      address: res.address,
      name: res.name
    })
  } catch {
    // 用户取消
    emit('cancel')
  }
}

onMounted(() => {
  updateAddress(centerLat.value, centerLng.value)
})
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

  .marker-icon {
    font-size: 48px;
  }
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
  background: #2d8cf0;
  border-radius: 8px;
  border: none;
}
</style>
