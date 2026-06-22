<template>
  <view class="cart-page">
    <!-- 空购物车 -->
    <view v-if="cartStore.items.length === 0" class="empty-cart">
      <text class="empty-icon">🛒</text>
      <text class="empty-text">购物车是空的</text>
      <button class="go-shopping" @tap="onGoShopping">去逛逛</button>
    </view>

    <!-- 购物车列表 -->
    <template v-else>
      <scroll-view class="cart-list" scroll-y>
        <!-- 店铺/标题栏 -->
        <view class="cart-header">
          <view class="header-check" @tap="cartStore.toggleAllCheck()">
            <view
              class="checkbox"
              :class="{ checked: cartStore.isAllChecked }"
            />
            <text>全选</text>
          </view>
          <text class="header-action" @tap="onEditToggle">
            {{ isEditing ? '完成' : '管理' }}
          </text>
        </view>

        <!-- 购物车商品项 -->
        <view
          v-for="item in cartStore.items"
          :key="item.id"
          class="cart-item"
        >
          <view class="item-check" @tap="cartStore.toggleCheck(item.id)">
            <view
              class="checkbox"
              :class="{ checked: item.checked }"
            />
          </view>
          <image :src="item.image" class="item-img" mode="aspectFill" />
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-specs">
              {{ item.specs.map(s => s.value).join(' / ') }}
            </text>
            <view class="item-bottom">
              <text class="item-price">¥{{ item.price }}</text>
              <!-- 数量调整 -->
              <view class="qty-stepper">
                <text
                  class="qty-btn"
                  :class="{ disabled: item.quantity <= 1 }"
                  @tap="onQtyChange(item.id, item.quantity - 1)"
                >−</text>
                <text class="qty-num">{{ item.quantity }}</text>
                <text
                  class="qty-btn"
                  @tap="onQtyChange(item.id, item.quantity + 1)"
                >+</text>
              </view>
            </view>
          </view>
          <!-- 编辑模式删除按钮 -->
          <view v-if="isEditing" class="item-delete" @tap="onDeleteItem(item.id)">
            <text>删除</text>
          </view>
        </view>
      </scroll-view>

      <!-- 底部结算栏 -->
      <view class="bottom-bar">
        <view class="bar-check" @tap="cartStore.toggleAllCheck()">
          <view
            class="checkbox"
            :class="{ checked: cartStore.isAllChecked }"
          />
          <text>全选</text>
        </view>
        <view class="bar-info">
          <text class="total-label">合计：</text>
          <text class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</text>
        </view>
        <button
          v-if="!isEditing"
          class="settle-btn"
          :disabled="cartStore.checkedCount === 0"
          @tap="onSettle"
        >
          结算 ({{ cartStore.checkedCount }})
        </button>
        <button
          v-else
          class="delete-btn"
          :disabled="cartStore.checkedCount === 0"
          @tap="onDeleteChecked"
        >
          删除 ({{ cartStore.checkedCount }})
        </button>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'
import { useCartStore } from '@/stores/cart'

const cartStore = useCartStore()
const isEditing = ref(false)

function onQtyChange(itemId: string, newQty: number) {
  if (newQty < 1) return
  cartStore.updateQuantity(itemId, newQty)
}

function onEditToggle() {
  isEditing.value = !isEditing.value
}

function onDeleteItem(itemId: string) {
  Taro.showModal({
    title: '提示',
    content: '确定要删除该商品吗？'
  }).then(res => {
    if (res.confirm) {
      cartStore.removeItem(itemId)
    }
  })
}

function onDeleteChecked() {
  if (cartStore.checkedCount === 0) return
  Taro.showModal({
    title: '提示',
    content: `确定要删除选中的 ${cartStore.checkedCount} 件商品吗？`
  }).then(res => {
    if (res.confirm) {
      cartStore.removeChecked()
      isEditing.value = false
    }
  })
}

function onSettle() {
  Taro.showToast({ title: '结算功能开发中', icon: 'none' })
}

function onGoShopping() {
  Taro.switchTab({ url: '/pages/index/index' })
}
</script>

<style lang="scss">
.cart-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

// 空购物车
.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;

  .empty-icon {
    font-size: 100px;
  }

  .empty-text {
    margin-top: 24px;
    font-size: 28px;
    color: #999;
  }

  .go-shopping {
    margin-top: 40px;
    padding: 16px 48px;
    font-size: 28px;
    color: #fff;
    background: #ff4d4f;
    border-radius: 40px;
    border: none;
  }
}

// 购物车列表
.cart-list {
  flex: 1;
  padding-bottom: 120px;
}

.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  background: #fff;
  margin-bottom: 2px;
  font-size: 28px;

  .header-check {
    display: flex;
    align-items: center;
  }

  .header-action {
    color: #ff4d4f;
  }
}

// 通用复选框
.checkbox {
  width: 36px;
  height: 36px;
  border: 2px solid #ddd;
  border-radius: 50%;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;

  &.checked {
    background: #ff4d4f;
    border-color: #ff4d4f;

    &::after {
      content: '✓';
      color: #fff;
      font-size: 24px;
    }
  }
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 24px;
  background: #fff;
  margin-bottom: 2px;
  position: relative;

  .item-check {
    flex-shrink: 0;
  }

  .item-img {
    width: 160px;
    height: 160px;
    border-radius: 8px;
    margin-right: 20px;
    flex-shrink: 0;
  }

  .item-info {
    flex: 1;
    min-width: 0;
  }

  .item-name {
    display: block;
    font-size: 28px;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .item-specs {
    display: block;
    margin-top: 8px;
    font-size: 24px;
    color: #999;
  }

  .item-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
  }

  .item-price {
    font-size: 32px;
    font-weight: 600;
    color: #ff4d4f;
  }

  .item-delete {
    position: absolute;
    right: 24px;
    bottom: 24px;
    padding: 8px 20px;
    font-size: 24px;
    color: #ff4d4f;
    border: 1px solid #ff4d4f;
    border-radius: 4px;
  }
}

// 数量调整
.qty-stepper {
  display: flex;
  align-items: center;
  gap: 2px;

  .qty-btn {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    background: #f5f5f5;
    border-radius: 4px;
    color: #333;

    &.disabled {
      color: #ccc;
    }
  }

  .qty-num {
    width: 56px;
    text-align: center;
    font-size: 26px;
    color: #333;
  }
}

// 底部结算栏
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

  .bar-check {
    display: flex;
    align-items: center;
    font-size: 28px;
    margin-right: 16px;
  }

  .bar-info {
    flex: 1;
    text-align: right;
    padding-right: 16px;
  }

  .total-label {
    font-size: 28px;
    color: #333;
  }

  .total-price {
    font-size: 36px;
    font-weight: 600;
    color: #ff4d4f;
  }

  .settle-btn {
    padding: 0 48px;
    height: 72px;
    line-height: 72px;
    font-size: 28px;
    color: #fff;
    background: #ff4d4f;
    border-radius: 36px;
    border: none;

    &[disabled] {
      background: #ccc;
    }
  }

  .delete-btn {
    padding: 0 48px;
    height: 72px;
    line-height: 72px;
    font-size: 28px;
    color: #ff4d4f;
    background: #fff1f0;
    border: 2px solid #ff4d4f;
    border-radius: 36px;

    &[disabled] {
      color: #ccc;
      border-color: #eee;
      background: #f5f5f5;
    }
  }
}
</style>
