<template>
  <view class="map-picker">
    <!--
      React Native 端地图：
      实际项目中需要 react-native-maps 并做原生桥接
      参考：https://github.com/react-native-maps/react-native-maps
    -->
    <view class="rn-placeholder">
      <text class="rn-icon">🗺️</text>
      <text class="rn-title">RN 端地图选点</text>
      <text class="rn-hint">需要安装 react-native-maps 原生模块</text>
      <text class="rn-coords">
        当前坐标：{{ centerLat.toFixed(4) }}, {{ centerLng.toFixed(4) }}
      </text>
    </view>

    <view class="rn-controls">
      <button class="locate-btn" @tap="onLocateMe">定位到当前位置</button>
      <button class="confirm-btn" @tap="onConfirm">确定</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'

const props = defineProps<{
  latitude: number
  longitude: number
}>()

const emit = defineEmits<{
  (e: 'change', location: { latitude: number; longitude: number }): void
}>()

const centerLat = ref(props.latitude)
const centerLng = ref(props.longitude)

async function onLocateMe() {
  try {
    const res = await Taro.getLocation({ type: 'gcj02' })
    centerLat.value = res.latitude
    centerLng.value = res.longitude
  } catch {
    // 定位失败
  }
}

function onConfirm() {
  emit('change', {
    latitude: centerLat.value,
    longitude: centerLng.value
  })
}
</script>

<style lang="scss">
.map-picker {
  flex: 1;
}

.rn-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;

  .rn-icon { font-size: 80px; }
  .rn-title { margin-top: 24px; font-size: 32px; font-weight: 500; color: #333; }
  .rn-hint { margin-top: 12px; font-size: 24px; color: #999; }
  .rn-coords { margin-top: 16px; font-size: 22px; color: #2d8cf0; }
}

.rn-controls {
  display: flex;
  gap: 16px;
  padding: 20px;

  .locate-btn, .confirm-btn {
    flex: 1;
    height: 80px;
    font-size: 28px;
    border-radius: 8px;
    border: none;
  }

  .locate-btn { background: #f0f0f0; color: #333; }
  .confirm-btn { background: #2d8cf0; color: #fff; }
}
</style>
