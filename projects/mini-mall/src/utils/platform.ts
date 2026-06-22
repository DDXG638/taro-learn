import Taro from '@tarojs/taro'
import type { PlatformType } from '@/types'

/**
 * 获取当前平台类型
 * TARO_ENV 在编译时由 Taro 注入，运行时通过 process.env 访问
 * 值：weapp | alipay | h5 | rn | swan | tt | qq | jd | quickapp
 */
export function getPlatform(): PlatformType {
  const env = process.env.TARO_ENV
  if (env === 'weapp' || env === 'alipay' || env === 'h5' || env === 'rn') {
    return env
  }
  // 默认返回 weapp
  return 'weapp'
}

/** 是否为微信小程序 */
export function isWeapp(): boolean {
  return process.env.TARO_ENV === 'weapp'
}

/** 是否为支付宝小程序 */
export function isAlipay(): boolean {
  return process.env.TARO_ENV === 'alipay'
}

/** 是否为 H5 */
export function isH5(): boolean {
  return process.env.TARO_ENV === 'h5'
}

/** 是否为 React Native */
export function isRN(): boolean {
  return process.env.TARO_ENV === 'rn'
}

/** 是否为小程序环境（微信或支付宝） */
export function isMiniProgram(): boolean {
  return isWeapp() || isAlipay()
}

/**
 * 平台条件执行
 * 用法：platformSwitch({ weapp: () => {...}, h5: () => {...}, default: () => {...} })
 */
export function platformSwitch<T>(handlers: {
  weapp?: () => T
  alipay?: () => T
  h5?: () => T
  rn?: () => T
  default?: () => T
}): T | undefined {
  const platform = getPlatform()
  const handler = handlers[platform] ?? handlers.default
  return handler?.()
}

/**
 * 平台条件值
 * 用法：const title = platformValue({ weapp: '微信登录', alipay: '支付宝登录', default: '登录' })
 */
export function platformValue<T>(values: {
  weapp?: T
  alipay?: T
  h5?: T
  rn?: T
  default?: T
}): T | undefined {
  const platform = getPlatform()
  return values[platform] ?? values.default
}

/**
 * 获取平台特定的存储 key（解决不同平台存储隔离问题）
 */
export function getStorageKey(key: string): string {
  const prefix = getPlatform()
  return `${prefix}_${key}`
}

/**
 * H5 环境下的工具函数 - 判断是否在浏览器环境中
 * 用于避免在小程序环境中调用浏览器 API 导致的编译错误
 */
export function isBrowser(): boolean {
  if (isH5()) {
    return typeof window !== 'undefined' && typeof document !== 'undefined'
  }
  return false
}
