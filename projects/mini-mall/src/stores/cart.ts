import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import type { CartItem, Product, Sku } from '@/types'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  /** 购物车总数 */
  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  /** 选中商品总价 */
  const totalPrice = computed(() =>
    items.value
      .filter(item => item.checked)
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  /** 是否全部选中 */
  const isAllChecked = computed(() =>
    items.value.length > 0 && items.value.every(item => item.checked)
  )

  /** 选中商品数量 */
  const checkedCount = computed(() =>
    items.value.filter(item => item.checked).length
  )

  /** 从本地存储加载购物车 */
  function loadFromStorage() {
    try {
      const data = Taro.getStorageSync('cart_items')
      if (data) {
        items.value = JSON.parse(data)
      }
    } catch {
      // ignore
    }
  }

  /** 保存到本地存储 */
  function saveToStorage() {
    Taro.setStorageSync('cart_items', JSON.stringify(items.value))
  }

  /** 添加商品到购物车 */
  function addToCart(product: Product, sku: Sku, quantity = 1) {
    const existingIndex = items.value.findIndex(
      item => item.productId === product.id && item.skuId === sku.id
    )

    if (existingIndex > -1) {
      items.value[existingIndex].quantity += quantity
    } else {
      items.value.push({
        id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        productId: product.id,
        name: product.name,
        image: sku.image || product.images[0],
        price: sku.price,
        skuId: sku.id,
        specs: sku.specs,
        quantity,
        checked: true
      })
    }
    saveToStorage()
  }

  /** 更新商品数量 */
  function updateQuantity(cartItemId: string, quantity: number) {
    const item = items.value.find(i => i.id === cartItemId)
    if (item) {
      item.quantity = Math.max(1, quantity)
      saveToStorage()
    }
  }

  /** 切换选中状态 */
  function toggleCheck(cartItemId: string) {
    const item = items.value.find(i => i.id === cartItemId)
    if (item) {
      item.checked = !item.checked
      saveToStorage()
    }
  }

  /** 全选/取消全选 */
  function toggleAllCheck() {
    const checked = !isAllChecked.value
    items.value.forEach(item => {
      item.checked = checked
    })
    saveToStorage()
  }

  /** 删除商品 */
  function removeItem(cartItemId: string) {
    items.value = items.value.filter(i => i.id !== cartItemId)
    saveToStorage()
  }

  /** 删除已选商品 */
  function removeChecked() {
    items.value = items.value.filter(i => !i.checked)
    saveToStorage()
  }

  /** 清空购物车 */
  function clear() {
    items.value = []
    saveToStorage()
  }

  // 初始化时加载本地数据
  loadFromStorage()

  return {
    items,
    totalCount,
    totalPrice,
    isAllChecked,
    checkedCount,
    addToCart,
    updateQuantity,
    toggleCheck,
    toggleAllCheck,
    removeItem,
    removeChecked,
    clear,
    loadFromStorage
  }
})
