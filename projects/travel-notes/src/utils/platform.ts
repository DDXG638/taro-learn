import type { Platform } from '@/types'

export function getPlatform(): Platform {
  const env = process.env.TARO_ENV
  if (env === 'weapp' || env === 'alipay' || env === 'h5' || env === 'rn') return env
  return 'weapp'
}

export function isWeapp(): boolean { return process.env.TARO_ENV === 'weapp' }
export function isAlipay(): boolean { return process.env.TARO_ENV === 'alipay' }
export function isH5(): boolean { return process.env.TARO_ENV === 'h5' }
export function isRN(): boolean { return process.env.TARO_ENV === 'rn' }
export function isMiniProgram(): boolean { return isWeapp() || isAlipay() }

export function platformSwitch<T>(handlers: {
  weapp?: () => T; alipay?: () => T; h5?: () => T; rn?: () => T; default?: () => T
}): T | undefined {
  const h = handlers[getPlatform()] ?? handlers.default
  return h?.()
}

export function platformValue<T>(values: {
  weapp?: T; alipay?: T; h5?: T; rn?: T; default?: T
}): T | undefined {
  return values[getPlatform()] ?? values.default
}

export function getStorageKey(key: string): string {
  return `${getPlatform()}_${key}`
}
