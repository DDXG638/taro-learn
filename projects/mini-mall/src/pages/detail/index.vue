<template>
  <view class="detail-page">
    <!-- 商品图片轮播 -->
    <swiper
      v-if="product"
      class="image-swiper"
      :indicator-dots="true"
      :autoplay="true"
      :interval="4000"
      :duration="500"
      indicator-color="#ddd"
      indicator-active-color="#ff4d4f"
    >
      <swiper-item v-for="(img, index) in product.images" :key="index">
        <image :src="img" mode="aspectFill" class="swiper-image" />
      </swiper-item>
    </swiper>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <view class="skeleton-block skeleton-swiper" />
      <view class="skeleton-block skeleton-title" />
      <view class="skeleton-block skeleton-price" />
    </view>

    <!-- 商品信息 -->
    <view v-if="product" class="product-section">
      <view class="product-header">
        <view class="price-row">
          <text class="current-price">¥{{ selectedSku?.price || product.price }}</text>
          <text v-if="product.originalPrice" class="original-price">
            ¥{{ product.originalPrice }}
          </text>
        </view>
        <text class="product-title">{{ product.name }}</text>
        <text class="product-desc">{{ product.description }}</text>
        <view class="product-meta">
          <text>销量 {{ product.sales }}</text>
          <text v-if="product.rating">评分 {{ product.rating }}</text>
        </view>
      </view>

      <!-- SKU 选择 -->
      <view class="sku-section" @tap="showSkuPopup = true">
        <text class="section-label">规格</text>
        <view class="sku-trigger">
          <text class="selected-specs">
            {{ selectedSku ? selectedSku.specs.map(s => s.value).join(' / ') : '请选择规格' }}
          </text>
          <text class="arrow">›</text>
        </view>
      </view>
    </view>

    <!-- 商品详情 -->
    <view v-if="product" class="detail-section">
      <text class="section-title">商品详情</text>
      <view class="detail-content" v-html="product.detail" />
    </view>

    <!-- 底部操作栏 -->
    <view v-if="product" class="bottom-bar">
      <view class="bar-left">
        <view class="bar-icon" @tap="onGoHome">
          <text>🏠</text>
          <text class="bar-label">首页</text>
        </view>
        <view class="bar-icon" @tap="onGoCart">
          <text>🛒</text>
          <text class="bar-label">购物车</text>
          <view v-if="cartStore.totalCount" class="badge">{{ cartStore.totalCount }}</view>
        </view>
      </view>
      <view class="bar-right">
        <button class="btn-cart" @tap="showSkuPopup = true">加入购物车</button>
        <button class="btn-buy" @tap="onBuyNow">立即购买</button>
      </view>
    </view>

    <!-- SKU 选择弹窗 -->
    <view v-if="showSkuPopup && product" class="sku-popup-mask" @tap="showSkuPopup = false">
      <view class="sku-popup" @tap.stop>
        <view class="popup-header">
          <image
            :src="selectedSku?.image || product.images[0]"
            class="popup-image"
            mode="aspectFill"
          />
          <view class="popup-info">
            <text class="popup-price">¥{{ selectedSku?.price || product.price }}</text>
            <text class="popup-stock">
              库存 {{ selectedSku?.stock ?? product.skus.reduce((s, sku) => s + sku.stock, 0) }} 件
            </text>
            <text class="popup-selected">
              已选：{{ selectedSku ? selectedSku.specs.map(s => s.value).join(' / ') : '未选择' }}
            </text>
          </view>
          <view class="popup-close" @tap="showSkuPopup = false">✕</view>
        </view>

        <scroll-view class="popup-body" scroll-y>
          <!-- 颜色规格 -->
          <view
            v-for="(specGroup, gIdx) in specGroups"
            :key="gIdx"
            class="spec-group"
          >
            <text class="spec-title">{{ specGroup.label }}</text>
            <view class="spec-values">
              <view
                v-for="val in specGroup.values"
                :key="val"
                class="spec-value"
                :class="{ active: selectedSpecs[specGroup.label] === val }"
                @tap="onSpecSelect(specGroup.label, val)"
              >
                {{ val }}
              </view>
            </view>
          </view>

          <!-- 数量选择 -->
          <view class="quantity-row">
            <text class="spec-title">数量</text>
            <view class="quantity-stepper">
              <view class="qty-btn" @tap="onQuantityChange(-1)">−</view>
              <text class="qty-value">{{ quantity }}</text>
              <view class="qty-btn" @tap="onQuantityChange(1)">+</view>
            </view>
          </view>
        </scroll-view>

        <view class="popup-footer">
          <button class="confirm-btn" @tap="onAddToCart">确认加入购物车</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import type { Product, Sku } from '@/types'
import { fetchProductDetail } from '@/services/mock'
import { useCartStore } from '@/stores/cart'

const cartStore = useCartStore()

const product = ref<Product | null>(null)
const loading = ref(true)
const showSkuPopup = ref(false)
const quantity = ref(1)

// SKU 选择状态
const selectedSpecs = ref<Record<string, string>>({})

/** 从 SKU 列表中提取规格分组 */
const specGroups = computed(() => {
  if (!product.value) return []
  const groups: Record<string, Set<string>> = {}
  product.value.skus.forEach(sku => {
    sku.specs.forEach(spec => {
      if (!groups[spec.label]) groups[spec.label] = new Set()
      groups[spec.label].add(spec.value)
    })
  })
  return Object.entries(groups).map(([label, values]) => ({
    label,
    values: Array.from(values)
  }))
})

/** 根据选中的规格匹配 SKU */
const selectedSku = computed<Sku | null>(() => {
  if (!product.value) return null
  return product.value.skus.find(sku =>
    sku.specs.every(spec => selectedSpecs.value[spec.label] === spec.value)
  ) || null
})

/** 选择规格 */
function onSpecSelect(label: string, value: string) {
  selectedSpecs.value = {
    ...selectedSpecs.value,
    [label]: value
  }
  quantity.value = 1
}

/** 修改数量 */
function onQuantityChange(delta: number) {
  const newVal = quantity.value + delta
  if (newVal >= 1) {
    quantity.value = newVal
  }
}

/** 加入购物车 */
function onAddToCart() {
  if (!product.value) return
  if (!selectedSku.value) {
    Taro.showToast({ title: '请选择规格', icon: 'none' })
    return
  }
  cartStore.addToCart(product.value, selectedSku.value, quantity.value)
  Taro.showToast({ title: '已加入购物车', icon: 'success' })
  showSkuPopup.value = false
  quantity.value = 1
}

/** 立即购买 */
function onBuyNow() {
  if (!selectedSku.value) {
    showSkuPopup.value = true
    return
  }
  cartStore.addToCart(product.value!, selectedSku.value, quantity.value)
  Taro.switchTab({ url: '/pages/cart/index' })
}

function onGoHome() {
  Taro.switchTab({ url: '/pages/index/index' })
}

function onGoCart() {
  Taro.switchTab({ url: '/pages/cart/index' })
}

onMounted(async () => {
  const instance = Taro.getCurrentInstance()
  const id = instance.router?.params?.id as string

  if (id) {
    try {
      const result = await fetchProductDetail(id)
      product.value = result
    } catch {
      Taro.showToast({ title: '加载失败', icon: 'none' })
    }
  }
  loading.value = false
})
</script>

<style lang="scss">
.detail-page {
  background: #f5f5f5;
  padding-bottom: 120px;
}

// 轮播图
.image-swiper {
  width: 100%;
  height: 750px;
  background: #fff;

  .swiper-image {
    width: 100%;
    height: 100%;
  }
}

// 商品信息
.product-section {
  margin: 20px;
  padding: 24px;
  background: #fff;
  border-radius: 16px;
}

.product-header {
  .price-row {
    display: flex;
    align-items: baseline;
  }

  .current-price {
    font-size: 48px;
    font-weight: 600;
    color: #ff4d4f;
  }

  .original-price {
    margin-left: 12px;
    font-size: 28px;
    color: #999;
    text-decoration: line-through;
  }

  .product-title {
    display: block;
    margin-top: 16px;
    font-size: 34px;
    font-weight: 500;
    line-height: 1.4;
  }

  .product-desc {
    display: block;
    margin-top: 8px;
    font-size: 26px;
    color: #999;
  }

  .product-meta {
    display: flex;
    gap: 24px;
    margin-top: 12px;
    font-size: 24px;
    color: #999;
  }
}

// SKU 选择区域
.sku-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20px;
  padding: 24px;
  background: #fff;
  border-radius: 16px;

  .section-label {
    font-size: 28px;
    color: #333;
  }

  .sku-trigger {
    display: flex;
    align-items: center;
  }

  .selected-specs {
    font-size: 28px;
    color: #999;
  }

  .arrow {
    margin-left: 8px;
    font-size: 36px;
    color: #ccc;
  }
}

// 详情
.detail-section {
  margin: 20px;
  padding: 24px;
  background: #fff;
  border-radius: 16px;

  .section-title {
    display: block;
    font-size: 32px;
    font-weight: 500;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid #eee;
  }
}

// 底部操作栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  height: 100px;
  padding: 0 24px;
  background: #fff;
  border-top: 1px solid #eee;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);

  .bar-left {
    display: flex;
    gap: 32px;
    margin-right: 24px;
  }

  .bar-icon {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 22px;
    color: #666;
  }

  .bar-label {
    margin-top: 4px;
    font-size: 20px;
  }

  .badge {
    position: absolute;
    top: -8px;
    right: -12px;
    min-width: 28px;
    height: 28px;
    line-height: 28px;
    text-align: center;
    font-size: 20px;
    color: #fff;
    background: #ff4d4f;
    border-radius: 14px;
  }

  .bar-right {
    display: flex;
    flex: 1;
    gap: 16px;
  }

  .btn-cart, .btn-buy {
    flex: 1;
    height: 72px;
    line-height: 72px;
    text-align: center;
    font-size: 28px;
    border-radius: 36px;
    border: none;
    padding: 0;
  }

  .btn-cart {
    color: #fff;
    background: linear-gradient(135deg, #ff9a56, #ff6b35);
  }

  .btn-buy {
    color: #fff;
    background: linear-gradient(135deg, #ff4d4f, #f5222d);
  }
}

// SKU 弹窗
.sku-popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.sku-popup {
  background: #fff;
  border-radius: 24px 24px 0 0;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  padding: 24px;
  border-bottom: 1px solid #eee;
  position: relative;

  .popup-image {
    width: 180px;
    height: 180px;
    border-radius: 12px;
    margin-right: 20px;
  }

  .popup-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .popup-price {
    font-size: 40px;
    font-weight: 600;
    color: #ff4d4f;
  }

  .popup-stock {
    margin-top: 8px;
    font-size: 24px;
    color: #999;
  }

  .popup-selected {
    margin-top: 4px;
    font-size: 24px;
    color: #666;
  }

  .popup-close {
    position: absolute;
    top: 16px;
    right: 24px;
    font-size: 36px;
    color: #999;
    padding: 8px;
  }
}

.popup-body {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.spec-group {
  margin-bottom: 24px;

  .spec-title {
    display: block;
    font-size: 28px;
    color: #333;
    margin-bottom: 16px;
  }

  .spec-values {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .spec-value {
    padding: 10px 24px;
    font-size: 26px;
    color: #333;
    background: #f5f5f5;
    border-radius: 8px;
    border: 2px solid transparent;

    &.active {
      color: #ff4d4f;
      background: #fff1f0;
      border-color: #ff4d4f;
    }
  }
}

.quantity-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 24px;
  border-top: 1px solid #eee;

  .quantity-stepper {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .qty-btn {
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    color: #333;
    background: #f5f5f5;
    border-radius: 8px;
  }

  .qty-value {
    width: 72px;
    text-align: center;
    font-size: 28px;
  }
}

.popup-footer {
  padding: 16px 24px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));

  .confirm-btn {
    width: 100%;
    height: 88px;
    line-height: 88px;
    text-align: center;
    font-size: 30px;
    color: #fff;
    background: #ff4d4f;
    border-radius: 44px;
    border: none;
    padding: 0;
  }
}

// 骨架屏/加载
.loading-container {
  padding: 20px;

  .skeleton-block {
    background: linear-gradient(90deg, #f0f0f0, #e0e0e0, #f0f0f0);
    background-size: 200%;
    animation: shimmer 1.5s infinite;
    border-radius: 8px;
  }

  .skeleton-swiper { height: 750px; }
  .skeleton-title { height: 48px; margin-top: 24px; width: 60%; }
  .skeleton-price { height: 36px; margin-top: 16px; width: 40%; }
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
