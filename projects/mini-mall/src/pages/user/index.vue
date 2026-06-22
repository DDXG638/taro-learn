<template>
  <view class="user-page">
    <!-- 用户头部（自定义导航栏区域） -->
    <view class="user-header">
      <!-- 占位：状态栏高度 -->
      <view class="status-bar" />
      <!-- 导航栏 -->
      <view class="nav-bar">
        <text class="nav-title">我的</text>
      </view>

      <!-- 用户信息卡片 -->
      <view class="user-card">
        <!-- 未登录 -->
        <view v-if="!userStore.isLoggedIn" class="login-section" @tap="onLogin">
          <view class="avatar-placeholder">
            <text>👤</text>
          </view>
          <text class="login-text">{{ userStore.loginButtonText }}</text>
        </view>

        <!-- 已登录 -->
        <view v-else class="user-info">
          <image :src="userStore.userInfo?.avatar" class="avatar" mode="aspectFill" />
          <view class="user-detail">
            <text class="nickname">{{ userStore.userInfo?.nickname }}</text>
            <text class="user-id">ID: {{ userStore.userInfo?.id }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 订单区域 -->
    <view class="section">
      <view class="section-header" @tap="onViewOrders">
        <text class="section-title">我的订单</text>
        <text class="section-arrow">查看全部 ›</text>
      </view>
      <view class="order-actions">
        <view
          v-for="action in orderActions"
          :key="action.key"
          class="order-action"
          @tap="onOrderAction(action.key)"
        >
          <text class="action-icon">{{ action.icon }}</text>
          <text class="action-label">{{ action.label }}</text>
        </view>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="section">
      <view
        v-for="menu in menuItems"
        :key="menu.key"
        class="menu-item"
        @tap="onMenuTap(menu.key)"
      >
        <text class="menu-icon">{{ menu.icon }}</text>
        <text class="menu-label">{{ menu.label }}</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view v-if="userStore.isLoggedIn" class="section">
      <view class="menu-item logout-btn" @tap="onLogout">
        <text class="menu-label">退出登录</text>
      </view>
    </view>

    <!-- 平台标识（开发调试用） -->
    <view class="platform-badge">
      <text>当前平台：{{ userStore.platform }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import Taro from '@tarojs/taro'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'

const userStore = useUserStore()
const cartStore = useCartStore()

const orderActions = [
  { key: 'pending', icon: '📦', label: '待付款' },
  { key: 'paid', icon: '💳', label: '待发货' },
  { key: 'shipped', icon: '🚚', label: '待收货' },
  { key: 'completed', icon: '✅', label: '已完成' }
]

const menuItems = [
  { key: 'address', icon: '📍', label: '收货地址' },
  { key: 'favorites', icon: '❤️', label: '我的收藏' },
  { key: 'coupons', icon: '🎫', label: '优惠券' },
  { key: 'service', icon: '💬', label: '客服中心' },
  { key: 'settings', icon: '⚙️', label: '设置' }
]

/** 登录 */
async function onLogin() {
  Taro.showLoading({ title: '登录中...' })
  try {
    await userStore.login()
    Taro.hideLoading()
    Taro.showToast({ title: '登录成功', icon: 'success' })
  } catch {
    Taro.hideLoading()
  }
}

/** 退出登录 */
function onLogout() {
  Taro.showModal({
    title: '提示',
    content: '确定要退出登录吗？'
  }).then(res => {
    if (res.confirm) {
      userStore.logout()
      cartStore.clear()
      Taro.showToast({ title: '已退出', icon: 'success' })
    }
  })
}

function onViewOrders() {
  Taro.navigateTo({ url: '/pages/orders/index' })
}

function onOrderAction(status: string) {
  Taro.navigateTo({ url: `/pages/orders/index?status=${status}` })
}

function onMenuTap(key: string) {
  Taro.showToast({ title: `${key} 功能开发中`, icon: 'none' })
}
</script>

<style lang="scss">
.user-page {
  background: #f5f5f5;
  min-height: 100vh;
}

// 头部
.user-header {
  background: linear-gradient(135deg, #ff4d4f, #ff7875);
  padding-bottom: 40px;
}

.status-bar {
  height: env(safe-area-inset-top);
  // 小程序中 Taro 会自动处理 statusBarHeight
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88px;

  .nav-title {
    font-size: 34px;
    font-weight: 500;
    color: #fff;
  }
}

// 用户卡片
.user-card {
  margin: 0 32px;
  padding: 32px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 16px;
}

.login-section {
  display: flex;
  align-items: center;

  .avatar-placeholder {
    width: 100px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    font-size: 48px;
  }

  .login-text {
    margin-left: 24px;
    font-size: 32px;
    color: #fff;
  }
}

.user-info {
  display: flex;
  align-items: center;

  .avatar {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    border: 4px solid rgba(255, 255, 255, 0.4);
  }

  .user-detail {
    margin-left: 24px;
  }

  .nickname {
    display: block;
    font-size: 34px;
    font-weight: 500;
    color: #fff;
  }

  .user-id {
    display: block;
    margin-top: 8px;
    font-size: 24px;
    color: rgba(255, 255, 255, 0.7);
  }
}

// 通用卡片区域
.section {
  margin: 20px;
  padding: 0 24px;
  background: #fff;
  border-radius: 16px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 0;
  border-bottom: 1px solid #f5f5f5;

  .section-title {
    font-size: 30px;
    font-weight: 500;
  }

  .section-arrow {
    font-size: 26px;
    color: #999;
  }
}

// 订单操作
.order-actions {
  display: flex;
  padding: 24px 0;
}

.order-action {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;

  .action-icon {
    font-size: 44px;
  }

  .action-label {
    margin-top: 12px;
    font-size: 24px;
    color: #666;
  }
}

// 菜单
.menu-item {
  display: flex;
  align-items: center;
  padding: 28px 0;
  border-bottom: 1px solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  .menu-icon {
    font-size: 36px;
    margin-right: 20px;
  }

  .menu-label {
    flex: 1;
    font-size: 28px;
    color: #333;
  }

  .menu-arrow {
    font-size: 32px;
    color: #ccc;
  }
}

.logout-btn {
  justify-content: center;

  .menu-label {
    text-align: center;
    color: #ff4d4f;
    flex: none;
  }
}

// 平台标识
.platform-badge {
  display: flex;
  justify-content: center;
  padding: 40px 0;
  font-size: 22px;
  color: #ccc;
}
</style>
