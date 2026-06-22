# MapPicker — 地图选点组件

这是项目二最核心的跨端封装案例，展示了如何通过平台文件后缀处理不同平台的地图实现。

## 各平台实现

| 平台文件 | 底层实现 | 特点 |
|---------|---------|------|
| MapPicker.weapp.vue | 微信 `map` 组件 + `bindregionchange` | 原生支持，功能最完整 |
| MapPicker.alipay.vue | 支付宝 `map` 组件 + `onRegionChange` | 不支持 chooseLocation，用地图手势替代 |
| MapPicker.h5.vue | DIV 模拟（实际项目用高德/腾讯 SDK） | 需要第三方 SDK |
| MapPicker.rn.vue | View 模拟（实际项目用 react-native-maps） | 需要原生模块 |

## 使用方式

```vue
<template>
  <MapPicker
    :latitude="30.28"
    :longitude="120.15"
    @change="onLocationChange"
  />
</template>

<script setup>
import MapPicker from '@/components/MapPicker/MapPicker'
</script>
```
