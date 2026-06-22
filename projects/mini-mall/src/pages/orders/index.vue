<template>
  <view class="orders-page">
    <!-- 订单状态 Tab -->
    <view class="order-tabs">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="order-tab"
        :class="{ active: activeTab === tab.key }"
        @tap="onTabChange(tab.key)"
      >
        {{ tab.label }}
      </view>
    </view>

    <!-- 订单列表 -->
    <scroll-view
      class="order-list"
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <view v-if="filteredOrders.length === 0" class="empty-orders">
        <text>暂无订单</text>
      </view>

      <view
        v-for="order in filteredOrders"
        :key="order.id"
        class="order-card"
      >
        <!-- 订单头部 -->
        <view class="order-header">
          <text class="order-id">订单号：{{ order.id }}</text>
          <text
            class="order-status"
            :style="{ color: statusColor[order.status] }"
          >
            {{ statusText[order.status] }}
          </text>
        </view>

        <!-- 订单商品 -->
        <view class="order-items">
          <view
            v-for="item in order.items"
            :key="item.id"
            class="order-item"
          >
            <image :src="item.image" class="order-item-img" mode="aspectFill" />
            <view class="order-item-info">
              <text class="order-item-name">{{ item.name }}</text>
              <text class="order-item-specs">
                {{ item.specs.map(s => s.value).join(' / ') }}
              </text>
              <view class="order-item-price-row">
                <text class="order-item-price">¥{{ item.price }}</text>
                <text class="order-item-qty">x{{ item.quantity }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 订单金额 -->
        <view class="order-footer">
          <text class="order-total">共 {{ order.items.length }} 件 合计：</text>
          <text class="order-total-price">¥{{ order.totalPrice.toFixed(2) }}</text>
        </view>

        <!-- 订单操作 -->
        <view class="order-actions">
          <text class="order-time">{{ order.createTime }}</text>
          <view class="order-btns">
            <button
              v-if="order.status === 'pending'"
              class="btn btn-primary"
              @tap="onPay(order)"
            >
              去支付
            </button>
            <button
              v-if="order.status === 'pending'"
              class="btn btn-default"
              @tap="onCancelOrder(order)"
            >
              取消订单
            </button>
            <button
              v-if="order.status === 'shipped'"
              class="btn btn-primary"
              @tap="onConfirm(order)"
            >
              确认收货
            </button>
            <button
              v-if="order.status === 'completed'"
              class="btn btn-default"
              @tap="onBuyAgain(order)"
            >
              再次购买
            </button>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Taro from '@tarojs/taro'
import type { Order, OrderStatus } from '@/types'
import { fetchOrders } from '@/services/mock'

const activeTab = ref<string>('all')
const orders = ref<Order[]>([])
const refreshing = ref(false)

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待付款' },
  { key: 'paid', label: '待发货' },
  { key: 'shipped', label: '待收货' },
  { key: 'completed', label: '已完成' }
]

const statusText: Record<OrderStatus, string> = {
  pending: '待付款',
  paid: '待发货',
  shipped: '待收货',
  completed: '已完成',
  cancelled: '已取消'
}

const statusColor: Record<OrderStatus, string> = {
  pending: '#ff4d4f',
  paid: '#faad14',
  shipped: '#1890ff',
  completed: '#52c41a',
  cancelled: '#999'
}

const filteredOrders = computed(() => {
  if (activeTab.value === 'all') return orders.value
  return orders.value.filter(o => o.status === activeTab.value)
})

function onTabChange(key: string) {
  activeTab.value = key
}

async function onRefresh() {
  refreshing.value = true
  try {
    orders.value = await fetchOrders()
  } finally {
    refreshing.value = false
  }
}

function onPay(order: Order) {
  Taro.showToast({ title: `支付订单 ${order.id}`, icon: 'none' })
}

function onCancelOrder(order: Order) {
  Taro.showModal({
    title: '取消订单',
    content: '确定要取消该订单吗？'
  }).then(res => {
    if (res.confirm) {
      Taro.showToast({ title: '订单已取消', icon: 'success' })
    }
  })
}

function onConfirm(order: Order) {
  Taro.showToast({ title: '确认收货成功', icon: 'success' })
}

function onBuyAgain(order: Order) {
  Taro.showToast({ title: '再次购买开发中', icon: 'none' })
}

onMounted(async () => {
  orders.value = await fetchOrders()

  // 如果有 status 参数，切换到对应 tab
  const instance = Taro.getCurrentInstance()
  const status = instance.router?.params?.status
  if (status) {
    activeTab.value = status as string
  }
})
</script>

<style lang="scss">
.orders-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

// Tab 栏
.order-tabs {
  display: flex;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.order-tab {
  flex: 1;
  text-align: center;
  padding: 24px 0;
  font-size: 28px;
  color: #666;
  position: relative;

  &.active {
    color: #ff4d4f;
    font-weight: 500;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 48px;
      height: 4px;
      background: #ff4d4f;
      border-radius: 2px;
    }
  }
}

// 订单列表
.order-list {
  flex: 1;
  padding: 20px;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 20px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #f5f5f5;

  .order-id {
    font-size: 24px;
    color: #999;
  }

  .order-status {
    font-size: 26px;
    font-weight: 500;
  }
}

.order-items {
  padding: 0 24px;
}

.order-item {
  display: flex;
  padding: 20px 0;
  border-bottom: 1px solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  .order-item-img {
    width: 120px;
    height: 120px;
    border-radius: 8px;
    margin-right: 16px;
    flex-shrink: 0;
  }

  .order-item-info {
    flex: 1;
    min-width: 0;
  }

  .order-item-name {
    display: block;
    font-size: 28px;
    line-height: 1.4;
  }

  .order-item-specs {
    display: block;
    margin-top: 4px;
    font-size: 24px;
    color: #999;
  }

  .order-item-price-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
  }

  .order-item-price {
    font-size: 28px;
    font-weight: 500;
    color: #ff4d4f;
  }

  .order-item-qty {
    font-size: 24px;
    color: #999;
  }
}

.order-footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 24px;
  border-top: 1px solid #f5f5f5;

  .order-total {
    font-size: 26px;
    color: #333;
  }

  .order-total-price {
    font-size: 30px;
    font-weight: 600;
    color: #ff4d4f;
  }
}

.order-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid #f5f5f5;

  .order-time {
    font-size: 24px;
    color: #999;
  }

  .order-btns {
    display: flex;
    gap: 12px;
  }

  .btn {
    padding: 10px 24px;
    font-size: 24px;
    border-radius: 28px;
    border: none;
    line-height: 1.5;

    &.btn-primary {
      color: #fff;
      background: #ff4d4f;
    }

    &.btn-default {
      color: #333;
      background: #f5f5f5;
    }
  }
}

// 空状态
.empty-orders {
  display: flex;
  justify-content: center;
  padding: 100px 0;
  font-size: 28px;
  color: #999;
}
</style>
