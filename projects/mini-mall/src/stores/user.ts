import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import type { UserInfo, PlatformType } from '@/types'
import { getPlatform, isMiniProgram } from '@/utils/platform'
import { mockLogin } from '@/services/mock'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | null>(null)
  const token = ref<string | null>(null)
  const platform = ref<PlatformType>(getPlatform())

  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)

  /** 平台相关的登录按钮文案 */
  const loginButtonText = computed(() => {
    switch (platform.value) {
      case 'weapp': return '微信一键登录'
      case 'alipay': return '支付宝一键登录'
      case 'h5': return '手机号登录'
      case 'rn': return '登录/注册'
      default: return '登录'
    }
  })

  /** 从本地存储恢复登录状态 */
  function restoreLogin() {
    try {
      const savedToken = Taro.getStorageSync('token')
      const savedUser = Taro.getStorageSync('user_info')
      if (savedToken && savedUser) {
        token.value = savedToken
        userInfo.value = JSON.parse(savedUser)
      }
    } catch {
      // ignore
    }
  }

  /** 登录 */
  async function login() {
    // 小程序环境：调用平台登录接口获取 code
    if (isMiniProgram()) {
      try {
        const loginRes = await Taro.login()
        if (loginRes.code) {
          // 将 code 发送到后端换取 token（此处使用 mock）
          token.value = `mock_token_${platform.value}_${Date.now()}`
          userInfo.value = await mockLogin()
        }
      } catch {
        // 小程序登录失败，使用 mock
        token.value = `mock_token_${platform.value}`
        userInfo.value = await mockLogin()
      }
    } else {
      // H5 / RN 环境：使用 mock 登录
      token.value = `mock_token_${platform.value}`
      userInfo.value = await mockLogin()
    }

    if (token.value) {
      Taro.setStorageSync('token', token.value)
    }
    if (userInfo.value) {
      Taro.setStorageSync('user_info', JSON.stringify(userInfo.value))
    }
  }

  /** 退出登录 */
  function logout() {
    token.value = null
    userInfo.value = null
    Taro.removeStorageSync('token')
    Taro.removeStorageSync('user_info')
  }

  // 初始化时恢复登录状态
  restoreLogin()

  return {
    userInfo,
    token,
    platform,
    isLoggedIn,
    loginButtonText,
    login,
    logout,
    restoreLogin
  }
})
