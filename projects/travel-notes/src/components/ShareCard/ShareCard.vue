<template>
  <view class="share-card">
    <!--
      分享卡片 — Canvas 跨端绘制

      各平台 Canvas 差异：
      ┌──────────┬──────────────────────────────────────┐
      │ 平台     │ Canvas 实现                           │
      ├──────────┼──────────────────────────────────────┤
      │ weapp    │ 原生 Canvas 2D（新版 API）             │
      │ alipay   │ 原生 Canvas（旧版 API，无 2D 上下文）  │
      │ h5       │ HTML Canvas API（最完整）             │
      │ rn       │ react-native-canvas 或 Skia          │
      └──────────┴──────────────────────────────────────┘

      微信 Canvas 2D vs 旧版 Canvas：
      - 旧版：wx.createCanvasContext()，通过 draw() 提交
      - 新版（type="2d"）：标准 HTML Canvas API，
        与 Web Canvas 几乎一致，是推荐方式

      支付宝：只能使用旧版 API，无 Canvas 2D 支持
    -->

    <!-- 卡片预览区域 -->
    <view class="card-preview">
      <!-- 微信：使用 type="2d" 新版 Canvas -->
      <canvas
        v-if="isWeapp"
        id="share-canvas"
        type="2d"
        class="share-canvas"
        :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
      />

      <!-- 支付宝：旧版 Canvas（无 type 属性） -->
      <canvas
        v-else-if="isAlipay"
        id="share-canvas"
        class="share-canvas"
        :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
      />

      <!-- H5：标准 Canvas -->
      <canvas
        v-else-if="isH5"
        id="share-canvas"
        class="share-canvas"
        :width="canvasWidth"
        :height="canvasHeight"
      />
    </view>

    <!-- 操作按钮 -->
    <view class="card-actions">
      <button class="action-btn" @tap="drawCard">生成卡片</button>
      <button class="action-btn primary" @tap="saveCard">保存图片</button>
      <button class="action-btn" @tap="shareCard">分享</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'
import { isWeapp, isAlipay, isH5 } from '@/utils/platform'

const props = defineProps<{
  title: string
  location: string
  imageUrl: string
}>()

const canvasWidth = 300
const canvasHeight = 400
const cardImagePath = ref('')

/**
 * 绘制分享卡片
 *
 * 关键差异：
 * - 微信 type="2d"：使用标准 Canvas API，和 Web 几乎一致
 * - 支付宝旧版 Canvas：使用 Taro.createCanvasContext()，需要在 draw() 后回调
 * - H5：使用 querySelector 获取 canvas 元素，标准 API
 */
async function drawCard() {
  if (isWeapp()) {
    await drawCardWeapp()
  } else if (isAlipay()) {
    await drawCardAlipay()
  } else if (isH5()) {
    drawCardH5()
  }
}

/** 微信 Canvas 2D 绘制 */
async function drawCardWeapp() {
  Taro.showLoading({ title: '生成中...' })

  const query = Taro.createSelectorQuery()
  query.select('#share-canvas')
    .fields({ node: true, size: true })
    .exec((res: any) => {
      if (!res[0]) return
      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const dpr = Taro.getSystemInfoSync().pixelRatio
      canvas.width = canvasWidth * dpr
      canvas.height = canvasHeight * dpr
      ctx.scale(dpr, dpr)

      // 绘制背景
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)

      // 绘制标题
      ctx.fillStyle = '#333333'
      ctx.font = 'bold 20px sans-serif'
      ctx.fillText(props.title, 20, 40, canvasWidth - 40)

      // 绘制位置
      ctx.fillStyle = '#999999'
      ctx.font = '14px sans-serif'
      ctx.fillText(`📍 ${props.location}`, 20, 70)

      // 绘制底部分割线
      ctx.strokeStyle = '#e8eaec'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(20, 360)
      ctx.lineTo(canvasWidth - 20, 360)
      ctx.stroke()

      // 绘制底部水印
      ctx.fillStyle = '#c5c8ce'
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('来自 旅行笔记', canvasWidth / 2, 385)

      Taro.hideLoading()
      Taro.showToast({ title: '卡片已生成', icon: 'success' })
    })
}

/** 支付宝 Canvas 绘制（旧版 API） */
async function drawCardAlipay() {
  Taro.showLoading({ title: '生成中...' })

  const ctx = Taro.createCanvasContext('share-canvas')

  // 支付宝旧版 Canvas API — 注意参数差异
  ctx.setFillStyle('#ffffff')
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  ctx.setFillStyle('#333333')
  ctx.setFontSize(20)
  ctx.fillText(props.title, 20, 40)

  ctx.setFillStyle('#999999')
  ctx.setFontSize(14)
  ctx.fillText(`📍 ${props.location}`, 20, 70)

  ctx.setStrokeStyle('#e8eaec')
  ctx.setLineWidth(1)
  ctx.moveTo(20, 360)
  ctx.lineTo(canvasWidth - 20, 360)
  ctx.stroke()

  ctx.setFillStyle('#c5c8ce')
  ctx.setFontSize(12)
  ctx.setTextAlign('center')
  ctx.fillText('来自 旅行笔记', canvasWidth / 2, 385)

  // 支付宝必须调用 draw() 才能渲染
  ctx.draw(false, () => {
    Taro.hideLoading()
  })
}

/** H5 Canvas 绘制 */
function drawCardH5() {
  const canvas = document.getElementById('share-canvas') as HTMLCanvasElement
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  ctx.fillStyle = '#333333'
  ctx.font = 'bold 20px sans-serif'
  ctx.fillText(props.title, 20, 40)

  ctx.fillStyle = '#999999'
  ctx.font = '14px sans-serif'
  ctx.fillText(`📍 ${props.location}`, 20, 70)

  ctx.strokeStyle = '#e8eaec'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(20, 360)
  ctx.lineTo(canvasWidth - 20, 360)
  ctx.stroke()

  Taro.showToast({ title: '卡片已生成', icon: 'success' })
}

/** 保存卡片到相册 */
async function saveCard() {
  if (isWeapp() || isAlipay()) {
    // 小程序：先导出为图片，再保存
    try {
      const res = await Taro.canvasToTempFilePath({
        canvasId: 'share-canvas',
        fileType: 'png',
        quality: 1
      })
      cardImagePath.value = res.tempFilePath

      await Taro.saveImageToPhotosAlbum({
        filePath: res.tempFilePath
      })
      Taro.showToast({ title: '已保存到相册', icon: 'success' })
    } catch (err: any) {
      if (err.errMsg?.includes('auth deny')) {
        Taro.showModal({
          title: '需要相册权限',
          content: '请在设置中允许访问相册',
          success: (res) => {
            if (res.confirm) Taro.openSetting()
          }
        })
      }
    }
  } else if (isH5()) {
    // H5：直接下载
    const canvas = document.getElementById('share-canvas') as HTMLCanvasElement
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = 'travel-note-share.png'
    a.click()
  }
}

/** 分享 */
function shareCard() {
  // 各平台分享方式不同，见文档
  Taro.showToast({ title: '分享功能 — 见各平台实现', icon: 'none' })
}
</script>

<style lang="scss">
.share-card {
  padding: 24px;
}

.card-preview {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: #f6f8f9;
  border-radius: 12px;
}

.share-canvas {
  width: 300px;
  height: 400px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-actions {
  display: flex;
  gap: 16px;
  margin-top: 24px;

  .action-btn {
    flex: 1;
    height: 80px;
    font-size: 28px;
    border-radius: 8px;
    border: none;
    background: #f0f0f0;
    color: #333;
    display: flex;
    align-items: center;
    justify-content: center;

    &.primary {
      background: #2d8cf0;
      color: #fff;
    }
  }
}
</style>
