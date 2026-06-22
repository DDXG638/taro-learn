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
declare module '*.scss'
declare module '*.css'

declare function definePageConfig(config: Record<string, any>): Record<string, any>
declare function defineAppConfig(config: Record<string, any>): Record<string, any>

declare namespace NodeJS {
  interface ProcessEnv {
    TARO_ENV: string
    NODE_ENV: 'development' | 'production'
  }
}
