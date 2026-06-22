/**
 * Mock 数据服务
 * 模拟后端 API 返回数据，用于开发和演示
 */
import type { Product, CartItem, Order, UserInfo } from '@/types'

/** 模拟网络延迟 */
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

/** Mock 商品列表 */
export const mockProducts: Product[] = Array.from({ length: 20 }, (_, i) => ({
  id: `prod_${i + 1}`,
  name: [
    '经典纯棉T恤', '轻薄防晒外套', '复古牛仔长裤', '简约休闲衬衫',
    '运动跑鞋', '真皮手提包', '智能手表', '降噪蓝牙耳机',
    '保温水杯', '便携充电宝', '家居拖鞋', '运动毛巾',
    '遮阳帽', '墨镜', '双肩背包', '瑜伽垫',
    '香薰蜡烛', '护手霜套装', '笔记本', '桌面台灯'
  ][i] || `商品 ${i + 1}`,
  description: '高品质精选商品，多端商城热销爆款',
  images: [
    `https://picsum.photos/seed/prod${i + 1}a/400/400`,
    `https://picsum.photos/seed/prod${i + 1}b/400/400`,
    `https://picsum.photos/seed/prod${i + 1}c/400/400`
  ],
  price: +(29.9 + i * 7.5).toFixed(2),
  originalPrice: +(29.9 + i * 7.5 + 30).toFixed(2),
  skus: [
    {
      id: `sku_${i + 1}_1`,
      specs: [{ label: '颜色', value: '黑色' }, { label: '尺寸', value: 'M' }],
      price: +(29.9 + i * 7.5).toFixed(2),
      stock: 100 + i * 10,
      image: `https://picsum.photos/seed/prod${i + 1}a/400/400`
    },
    {
      id: `sku_${i + 1}_2`,
      specs: [{ label: '颜色', value: '白色' }, { label: '尺寸', value: 'M' }],
      price: +(29.9 + i * 7.5).toFixed(2),
      stock: 80 + i * 5,
      image: `https://picsum.photos/seed/prod${i + 1}b/400/400`
    },
    {
      id: `sku_${i + 1}_3`,
      specs: [{ label: '颜色', value: '黑色' }, { label: '尺寸', value: 'L' }],
      price: +(29.9 + i * 7.5 + 5).toFixed(2),
      stock: 50 + i * 3,
      image: `https://picsum.photos/seed/prod${i + 1}a/400/400`
    }
  ],
  category: ['服饰', '数码', '家居', '运动'][i % 4],
  sales: 1000 + i * 137,
  rating: +(3.5 + Math.random() * 1.5).toFixed(1),
  tags: ['热销', '新品', '限时优惠'].slice(0, 1 + (i % 3)),
  detail: `<h3>商品详情</h3><p>这是一款高品质的商品，采用优质材料制作。</p><p>• 材质：环保安全</p><p>• 产地：中国</p><p>• 售后：7天无理由退换</p>`
}))

/** Mock 用户数据 */
export const mockUser: UserInfo = {
  id: 'user_001',
  nickname: '多端商城用户',
  avatar: 'https://picsum.photos/seed/avatar/200/200',
  phone: '138****8888'
}

/** Mock 订单数据 */
export const mockOrders: Order[] = [
  {
    id: 'order_001',
    items: [],
    totalPrice: 129.9,
    status: 'completed',
    createTime: '2024-01-15 14:30:00'
  },
  {
    id: 'order_002',
    items: [],
    totalPrice: 59.8,
    status: 'shipped',
    createTime: '2024-01-20 09:15:00'
  },
  {
    id: 'order_003',
    items: [],
    totalPrice: 299.0,
    status: 'pending',
    createTime: '2024-01-22 16:45:00'
  }
]

/** 模拟获取商品列表 */
export async function fetchProducts(page: number, pageSize = 10) {
  await delay()
  const start = (page - 1) * pageSize
  const list = mockProducts.slice(start, start + pageSize)
  return {
    list,
    total: mockProducts.length,
    hasMore: start + pageSize < mockProducts.length
  }
}

/** 模拟获取商品详情 */
export async function fetchProductDetail(id: string) {
  await delay()
  return mockProducts.find(p => p.id === id) || null
}

/** 模拟登录 */
export async function mockLogin(): Promise<UserInfo> {
  await delay(500)
  return { ...mockUser }
}

/** 模拟获取订单列表 */
export async function fetchOrders(): Promise<Order[]> {
  await delay()
  return [...mockOrders]
}
