<template>
  <map-picker-impl
    :latitude="latitude"
    :longitude="longitude"
    @change="(loc) => emit('change', loc)"
    @cancel="() => emit('cancel')"
  />
</template>

<script setup lang="ts">
/**
 * MapPicker 入口组件
 *
 * Taro 会根据构建平台自动选择对应的实现文件：
 * - weapp 构建 → MapPicker.weapp.vue
 * - alipay 构建 → MapPicker.alipay.vue
 * - h5 构建   → MapPicker.h5.vue
 * - rn 构建   → MapPicker.rn.vue
 *
 * 当前文件作为类型声明的入口，实际通过 alias 或
 * 直接在使用处 import 对应文件。
 *
 * 使用示例：
 * import MapPicker from '@/components/MapPicker/MapPicker.weapp'
 * 或通过条件：
 * let MapPicker
 * if (process.env.TARO_ENV === 'weapp') {
 *   MapPicker = require('./MapPicker.weapp.vue').default
 * }
 */
import MapPickerImpl from './MapPicker.weapp.vue'

defineProps<{
  latitude: number
  longitude: number
}>()

const emit = defineEmits<{
  (e: 'change', location: { latitude: number; longitude: number; address?: string; name?: string }): void
  (e: 'cancel'): void
}>()
</script>
