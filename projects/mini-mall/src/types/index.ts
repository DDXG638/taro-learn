// ==================== 商品相关 ====================

/** 商品 SKU 规格项 */
export interface SkuSpec {
  label: string
  value: string
}

/** 商品 SKU */
export interface Sku {
  id: string
  specs: SkuSpec[]
  price: number
  stock: number
  image?: string
}

/** 商品信息 */
export interface Product {
  id: string
  name: string
  description: string
  images: string[]
  price: number
  originalPrice?: number
  skus: Sku[]
  category: string
  sales: number
  rating: number
  tags: string[]
  detail?: string
}

/** 购物车中的商品 */
export interface CartItem {
  id: string
  productId: string
  name: string
  image: string
  price: number
  skuId: string
  specs: SkuSpec[]
  quantity: number
  checked: boolean
}

// ==================== 订单相关 ====================

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled'

/** 订单 */
export interface Order {
  id: string
  items: CartItem[]
  totalPrice: number
  status: OrderStatus
  createTime: string
  remark?: string
}

// ==================== 用户相关 ====================

/** 平台类型 */
export type PlatformType = 'weapp' | 'alipay' | 'h5' | 'rn'

/** 用户信息 */
export interface UserInfo {
  id: string
  nickname: string
  avatar: string
  phone?: string
}

// ==================== 通用 ====================

/** 分页查询参数 */
export interface PaginationParams {
  page: number
  pageSize: number
}

/** 分页查询结果 */
export interface PaginatedResult<T> {
  list: T[]
  total: number
  hasMore: boolean
}

/** API 响应 */
export interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}
