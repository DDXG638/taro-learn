<template>
  <view class="index-page">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input" @tap="onSearchTap">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索商品</text>
      </view>
    </view>

    <!-- 分类标签 -->
    <scroll-view
      class="category-tabs"
      scroll-x
      :show-scrollbar="false"
    >
      <view
        v-for="cat in categories"
        :key="cat"
        class="category-tab"
        :class="{ active: currentCategory === cat }"
        @tap="onCategoryChange(cat)"
      >
        {{ cat }}
      </view>
    </scroll-view>

    <!-- 骨架屏 -->
    <view v-if="loading && products.length === 0" class="product-grid">
      <view v-for="i in 6" :key="i" class="product-card skeleton">
        <view class="skeleton-img" />
        <view class="skeleton-info">
          <view class="skeleton-line skeleton-title" />
          <view class="skeleton-line skeleton-price" />
        </view>
      </view>
    </view>

    <!-- 商品列表 -->
    <scroll-view
      v-else
      class="product-list"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onPullDownRefresh"
      @scrolltolower="onReachBottom"
    >
      <view class="product-grid">
        <view
          v-for="product in products"
          :key="product.id"
          class="product-card"
          @tap="onProductTap(product)"
        >
          <image
            class="product-img"
            :src="product.images[0]"
            mode="aspectFill"
            lazy-load
          />
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <view class="product-tags">
              <text
                v-for="tag in product.tags"
                :key="tag"
                class="product-tag"
              >{{ tag }}</text>
            </view>
            <view class="product-bottom">
              <view class="product-price">
                <text class="price-symbol">¥</text>
                <text class="price-value">{{ product.price }}</text>
                <text
                  v-if="product.originalPrice"
                  class="price-original"
                >¥{{ product.originalPrice }}</text>
              </view>
              <text class="product-sales">已售 {{ product.sales }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 加载更多 -->
      <view v-if="loading" class="load-more">
        <text>加载中...</text>
      </view>
      <view v-else-if="!hasMore" class="load-more">
        <text class="load-end">— 没有更多了 —</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import type { Product } from '@/types'
import { fetchProducts as fetchMockProducts } from '@/services/mock'

const products = ref<Product[]>([])
const loading = ref(false)
const refreshing = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const currentCategory = ref('全部')
const pageSize = 10

const categories = ['全部', '服饰', '数码', '家居', '运动']

/** 加载商品列表 */
async function loadProducts(reset = false) {
  if (loading.value) return
  loading.value = true

  if (reset) {
    currentPage.value = 1
    products.value = []
    hasMore.value = true
  }

  try {
    const result = await fetchMockProducts(currentPage.value, pageSize)
    if (reset) {
      products.value = result.list
    } else {
      products.value = [...products.value, ...result.list]
    }
    hasMore.value = result.hasMore
    currentPage.value++
  } catch {
    Taro.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

/** 下拉刷新 */
function onPullDownRefresh() {
  refreshing.value = true
  loadProducts(true)
}

/** 触底加载更多 */
function onReachBottom() {
  if (!loading.value && hasMore.value) {
    loadProducts()
  }
}

/** 切换分类 */
function onCategoryChange(cat: string) {
  currentCategory.value = cat
  // 实际应用中会根据分类过滤请求；Mock 中演示为重新加载
  loadProducts(true)
}

/** 搜索 */
function onSearchTap() {
  Taro.showToast({ title: '搜索功能开发中', icon: 'none' })
}

/** 跳转商品详情 */
function onProductTap(product: Product) {
  Taro.navigateTo({
    url: `/pages/detail/index?id=${product.id}`
  })
}

onMounted(() => {
  loadProducts(true)
})
</script>

<style lang="scss">
.index-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

// 搜索栏
.search-bar {
  padding: 16px;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 10;

  .search-input {
    display: flex;
    align-items: center;
    height: 64px;
    padding: 0 20px;
    background: #f5f5f5;
    border-radius: 32px;
  }

  .search-icon {
    margin-right: 12px;
    font-size: 28px;
  }

  .search-placeholder {
    font-size: 28px;
    color: #999;
  }
}

// 分类标签
.category-tabs {
  display: flex;
  white-space: nowrap;
  padding: 0 16px 16px;
  background: #fff;

  .category-tab {
    display: inline-flex;
    align-items: center;
    height: 56px;
    padding: 0 24px;
    margin-right: 16px;
    font-size: 26px;
    color: #666;
    background: #f5f5f5;
    border-radius: 28px;

    &.active {
      color: #fff;
      background: #ff4d4f;
    }
  }
}

// 商品网格
.product-list {
  flex: 1;
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 12px;
}

.product-card {
  width: calc(50% - 12px);
  margin: 6px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;

  .product-img {
    width: 100%;
    height: 340px;
    display: block;
  }

  .product-info {
    padding: 16px;
  }

  .product-name {
    font-size: 28px;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .product-tags {
    margin-top: 8px;
  }

  .product-tag {
    display: inline-block;
    padding: 2px 10px;
    margin-right: 8px;
    font-size: 20px;
    color: #ff4d4f;
    border: 1px solid #ff4d4f;
    border-radius: 4px;
  }

  .product-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 12px;
  }

  .product-price {
    .price-symbol {
      font-size: 24px;
      color: #ff4d4f;
    }

    .price-value {
      font-size: 36px;
      font-weight: 600;
      color: #ff4d4f;
    }

    .price-original {
      margin-left: 8px;
      font-size: 22px;
      color: #999;
      text-decoration: line-through;
    }
  }

  .product-sales {
    font-size: 20px;
    color: #999;
  }
}

// 骨架屏
.skeleton {
  .skeleton-img {
    width: 100%;
    height: 340px;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
  }

  .skeleton-info {
    padding: 16px;
  }

  .skeleton-line {
    height: 28px;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 4px;
    margin-top: 12px;
  }

  .skeleton-title {
    width: 80%;
  }

  .skeleton-price {
    width: 50%;
  }
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

// 加载更多
.load-more {
  display: flex;
  justify-content: center;
  padding: 32px;
  font-size: 26px;
  color: #999;

  .load-end {
    color: #ccc;
  }
}
</style>
