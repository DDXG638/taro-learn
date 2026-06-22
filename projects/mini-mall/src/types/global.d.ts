/// <reference types="@tarojs/taro" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '*.png'
declare module '*.gif'
declare module '*.jpg'
declare module '*.jpeg'
declare module '*.svg'
declare module '*.css'
declare module '*.scss'
declare module '*.sass'
declare module '*.less'

/** Taro 页面配置类型声明 */
declare function definePageConfig(config: Record<string, any>): Record<string, any>

/** Taro 应用配置类型声明 */
declare function defineAppConfig(config: Record<string, any>): Record<string, any>

/** TARO_ENV 编译时常量 */
declare const TARO_ENV: 'weapp' | 'alipay' | 'h5' | 'rn' | 'swan' | 'tt' | 'qq' | 'jd' | 'quickapp'

declare namespace NodeJS {
  interface ProcessEnv {
    TARO_ENV: string
    NODE_ENV: 'development' | 'production'
  }
}
