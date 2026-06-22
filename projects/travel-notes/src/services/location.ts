/**
 * 位置服务 — 多端差异处理
 *
 * 各平台位置能力对比：
 * ┌──────────┬──────────────────────────┬────────────────────────────┐
 * │ 平台     │ getLocation              │ chooseLocation             │
 * ├──────────┼──────────────────────────┼────────────────────────────┤
 * │ weapp    │ wx.getLocation          │ wx.chooseLocation          │
 * │ alipay   │ my.getLocation          │ ❌ 不支持                   │
 * │ h5       │ navigator.geolocation   │ 第三方地图选点 SDK          │
 * │ rn       │ @react-native-geolocation│ react-native-maps          │
 * └──────────┴──────────────────────────┴────────────────────────────┘
 */
import Taro from '@tarojs/taro'
import { isWeapp, isAlipay, isH5, isRN, isMiniProgram } from '@/utils/platform'
import type { Location } from '@/types'

/**
 * 获取用户当前位置
 *
 * ⚠️ 注意事项：
 * - 小程序需要在 app.json 中声明 scope.userLocation 权限
 * - H5 需要用户手动授权地理位置（HTTPS 环境下才可用）
 * - 支付宝小程序需要申请定位权限
 */
export async function getCurrentLocation(): Promise<Location> {
  // 小程序环境
  if (isMiniProgram()) {
    try {
      const res = await Taro.getLocation({
        type: 'gcj02',    // 国测局坐标系（微信/支付宝地图使用）
        altitude: false
      })
      return {
        latitude: res.latitude,
        longitude: res.longitude
      }
    } catch (err: any) {
      // 用户拒绝授权时引导设置
      if (err.errMsg?.includes('auth deny')) {
        Taro.showModal({
          title: '需要位置权限',
          content: '请在设置中允许获取你的位置信息',
          success: (modalRes) => {
            if (modalRes.confirm) {
              Taro.openSetting()
            }
          }
        })
      }
      throw err
    }
  }

  // H5 环境：使用浏览器原生 API
  if (isH5()) {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('浏览器不支持地理位置'))
        return
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        }),
        (err) => {
          switch (err.code) {
            case err.PERMISSION_DENIED:
              reject(new Error('用户拒绝了位置请求'))
              break
            case err.POSITION_UNAVAILABLE:
              reject(new Error('位置信息不可用'))
              break
            case err.TIMEOUT:
              reject(new Error('获取位置超时'))
              break
            default:
              reject(err)
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000  // 缓存 5 分钟
        }
      )
    })
  }

  // RN 环境
  // 实际项目中需要引入 @react-native-community/geolocation
  throw new Error('RN 环境需要集成原生定位模块')
}

/**
 * 打开地图选择位置
 *
 * ⚠️ 平台差异：
 * - 微信：Taro.chooseLocation 弹出地图选点
 * - 支付宝：没有 chooseLocation API，需要跳转到内置地图页面
 * - H5：需要引入高德/腾讯地图 JS SDK
 * - RN：需要 react-native-maps 或第三方
 */
export async function chooseMapLocation(): Promise<Location> {
  if (isWeapp()) {
    // 微信小程序：内置 chooseLocation
    const res = await Taro.chooseLocation({
      latitude: 0,
      longitude: 0
    })
    return {
      latitude: res.latitude,
      longitude: res.longitude,
      address: res.address,
      name: res.name
    }
  }

  if (isAlipay()) {
    // 支付宝小程序：不支持 chooseLocation
    // 替代方案：先获取当前定位，用地图组件配合手势选点
    Taro.showToast({ title: '请在地图上点击选择位置', icon: 'none' })
    // 返回默认位置（实际使用中由地图组件的 regionchange 事件获取）
    return {
      latitude: 30.2849,
      longitude: 120.1553,
      name: '请在地图上点击选点'
    }
  }

  if (isH5()) {
    // H5：提示需要集成第三方地图
    // 实际项目中使用高德 JS API 或腾讯地图
    Taro.showToast({ title: 'H5 端需集成地图 SDK', icon: 'none' })
    return {
      latitude: 30.2849,
      longitude: 120.1553
    }
  }

  throw new Error('当前平台不支持地图选点')
}

/**
 * 逆地理编码 — 根据坐标获取地址
 *
 * 需要后端 API 支持（腾讯/高德地图逆地理编码）
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  // 实际项目中调用自己的后端或第三方 API
  try {
    // 示例：调用高德逆地理编码
    const res = await Taro.request({
      url: `https://restapi.amap.com/v3/geocode/regeo`,
      data: {
        location: `${lng},${lat}`,
        key: 'YOUR_AMAP_KEY',
        extensions: 'base'
      }
    })
    const data = res.data as any
    return data?.regeocode?.formatted_address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
  }
}

/**
 * 计算两个坐标之间的距离（Haversine 公式）
 */
export function calcDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371000 // 地球半径（米）
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * 格式化距离显示
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`
  return `${(meters / 1000).toFixed(1)}km`
}
