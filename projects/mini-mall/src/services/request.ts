import Taro from '@tarojs/taro'
import type { ApiResponse } from '@/types'

/** 请求基础配置 */
const BASE_URL = process.env.NODE_ENV === 'development'
  ? 'http://localhost:3000/api'
  : 'https://api.example.com'

/** 请求超时时间（毫秒） */
const TIMEOUT = 15000

/** 请求拦截器 */
interface RequestInterceptor {
  onRequest?: (config: Taro.request.Option) => Taro.request.Option
  onResponse?: (response: Taro.request.SuccessCallbackResult) => Taro.request.SuccessCallbackResult
  onError?: (error: Error) => void
}

class Request {
  private interceptors: RequestInterceptor[] = []

  /** 添加拦截器 */
  use(interceptor: RequestInterceptor) {
    this.interceptors.push(interceptor)
  }

  /** 发起请求 */
  async request<T = unknown>(options: Taro.request.Option): Promise<ApiResponse<T>> {
    let config: Taro.request.Option = {
      url: `${BASE_URL}${options.url}`,
      method: options.method || 'GET',
      timeout: TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        ...options.header
      },
      ...options
    }

    // 执行请求拦截器
    for (const interceptor of this.interceptors) {
      if (interceptor.onRequest) {
        config = interceptor.onRequest(config)
      }
    }

    try {
      const response = await Taro.request({
        ...config,
        // 小程序环境中 Taro.request 返回类型处理
      } as any)

      let result = response

      // 执行响应拦截器
      for (const interceptor of this.interceptors) {
        if (interceptor.onResponse) {
          result = interceptor.onResponse(response)
        }
      }

      const data = result.data as ApiResponse<T>
      if (data.code !== 0) {
        Taro.showToast({ title: data.message || '请求失败', icon: 'none' })
        throw new Error(data.message || '请求失败')
      }

      return data
    } catch (error) {
      // 执行错误拦截器
      for (const interceptor of this.interceptors) {
        interceptor.onError?.(error as Error)
      }

      Taro.showToast({ title: '网络请求失败', icon: 'none' })
      throw error
    }
  }

  get<T = unknown>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'GET',
      data: params
    })
  }

  post<T = unknown>(url: string, data?: Record<string, any>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'POST',
      data
    })
  }

  put<T = unknown>(url: string, data?: Record<string, any>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'PUT',
      data
    })
  }

  delete<T = unknown>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'DELETE',
      data: params
    })
  }
}

export const request = new Request()

// 添加认证拦截器
request.use({
  onRequest(config) {
    const token = Taro.getStorageSync('token')
    if (token) {
      config.header = {
        ...config.header,
        Authorization: `Bearer ${token}`
      }
    }
    return config
  },
  onError(error) {
    console.error('Request error:', error)
  }
})
