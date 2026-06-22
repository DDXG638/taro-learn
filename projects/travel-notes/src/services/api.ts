import Taro from '@tarojs/taro'

const BASE_URL = 'https://api.example.com'

/** 通用请求封装 */
async function request<T>(options: Taro.request.Option): Promise<T> {
  const token = Taro.getStorageSync('token')
  const res = await Taro.request({
    ...options,
    url: `${BASE_URL}${options.url}`,
    header: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.header
    },
    timeout: 15000
  })
  if (res.statusCode === 200) {
    return res.data as T
  }
  throw new Error(`Request failed: ${res.statusCode}`)
}

export function get<T>(url: string, params?: Record<string, any>) {
  return request<T>({ url, method: 'GET', data: params })
}

export function post<T>(url: string, data?: Record<string, any>) {
  return request<T>({ url, method: 'POST', data })
}
