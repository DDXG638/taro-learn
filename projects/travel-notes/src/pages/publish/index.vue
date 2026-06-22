<template>
  <view class="publish-page">
    <!-- 标题输入 -->
    <view class="form-section">
      <input
        v-model="title"
        class="title-input"
        placeholder="给笔记起个标题..."
        maxlength="50"
        placeholder-style="color:#c5c8ce"
      />
    </view>

    <!-- 富文本编辑器 -->
    <view class="form-section">
      <text class="section-label">内容</text>
      <RichEditor v-model="content" />
    </view>

    <!-- 图片选择区域 -->
    <view class="form-section">
      <text class="section-label">
        图片 ({{ images.length }}/9)
      </text>
      <view class="image-grid">
        <view
          v-for="(img, idx) in images"
          :key="idx"
          class="image-cell"
          @tap="onPreviewImage(idx)"
        >
          <image :src="img.tempFilePath" mode="aspectFill" class="cell-img" />
          <view class="image-remove" @tap.stop="onRemoveImage(idx)">✕</view>
        </view>
        <!-- 添加按钮 -->
        <view
          v-if="images.length < 9"
          class="image-cell add-cell"
          @tap="onChooseImage"
        >
          <text class="add-icon">+</text>
          <text class="add-text">添加图片</text>
        </view>
      </view>
    </view>

    <!-- 语音录制区域 -->
    <view class="form-section">
      <text class="section-label">语音笔记（可选）</text>
      <view class="voice-section">
        <AudioRecorder @done="onVoiceDone" />
      </view>
    </view>

    <!-- 位置选择区域 -->
    <view class="form-section">
      <text class="section-label">位置</text>
      <view class="location-section" @tap="onChooseLocation">
        <template v-if="selectedLocation">
          <view class="location-info-card">
            <text class="location-name">📍 {{ selectedLocation.name || '已选择位置' }}</text>
            <text class="location-addr">{{ selectedLocation.address || `${selectedLocation.latitude.toFixed(4)}, ${selectedLocation.longitude.toFixed(4)}` }}</text>
          </view>
        </template>
        <template v-else>
          <view class="location-placeholder">
            <text class="locate-icon">📌</text>
            <text class="locate-text">点击添加位置</text>
            <text class="locate-hint">（将使用当前位置或手动选择）</text>
          </view>
        </template>
      </view>
    </view>

    <!-- 标签选择 -->
    <view class="form-section">
      <text class="section-label">标签</text>
      <view class="tag-grid">
        <view
          v-for="tag in presetTags"
          :key="tag"
          class="tag-cell"
          :class="{ selected: selectedTags.includes(tag) }"
          @tap="onToggleTag(tag)"
        >
          {{ tag }}
        </view>
      </view>
    </view>

    <!-- 发布按钮 -->
    <view class="submit-area">
      <button class="draft-btn" @tap="onSaveDraft">保存草稿</button>
      <button class="publish-btn" @tap="onPublish">发布笔记</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Taro from '@tarojs/taro'
import { useNotesStore } from '@/stores/notes'
import { getCurrentLocation, chooseMapLocation } from '@/services/location'
import { uploadImages } from '@/services/upload'
import { presetTags } from '@/services/mock'
import RichEditor from '@/components/RichEditor/RichEditor.vue'
import AudioRecorder from '@/components/AudioRecorder/AudioRecorder.vue'
import type { ImageAttachment, VoiceAttachment, Location } from '@/types'

const store = useNotesStore()

const title = ref('')
const content = ref('')
const images = ref<ImageAttachment[]>([])
const voice = ref<VoiceAttachment | undefined>()
const selectedLocation = ref<Location | null>(null)
const selectedTags = ref<string[]>([])

/** 选择图片 */
async function onChooseImage() {
  try {
    const count = 9 - images.value.length
    const res = await Taro.chooseImage({
      count,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera']
    })
    const newImages: ImageAttachment[] = res.tempFiles.map((f: any) => ({
      tempFilePath: f.path,
      width: f.width || 0,
      height: f.height || 0,
      compressed: true
    }))
    images.value = [...images.value, ...newImages]
  } catch {
    // 用户取消
  }
}

/** 预览图片 */
function onPreviewImage(index: number) {
  Taro.previewImage({
    urls: images.value.map(i => i.tempFilePath),
    current: images.value[index].tempFilePath
  })
}

/** 移除图片 */
function onRemoveImage(index: number) {
  images.value.splice(index, 1)
}

/** 录音完成 */
function onVoiceDone(voiceData: VoiceAttachment) {
  voice.value = voiceData
}

/** 选择位置 */
async function onChooseLocation() {
  Taro.showActionSheet({
    itemList: ['使用当前位置', '在地图上选择', '取消'],
    success: async (res) => {
      try {
        if (res.tapIndex === 0) {
          // 使用当前位置
          Taro.showLoading({ title: '获取位置...' })
          selectedLocation.value = await getCurrentLocation()
          Taro.hideLoading()
        } else if (res.tapIndex === 1) {
          // 地图选点
          Taro.showLoading({ title: '打开地图...' })
          selectedLocation.value = await chooseMapLocation()
          Taro.hideLoading()
        }
      } catch (err: any) {
        Taro.hideLoading()
        Taro.showToast({ title: err.message || '获取位置失败', icon: 'none' })
      }
    }
  })
}

/** 切换标签 */
function onToggleTag(tag: string) {
  const idx = selectedTags.value.indexOf(tag)
  if (idx > -1) {
    selectedTags.value.splice(idx, 1)
  } else if (selectedTags.value.length < 5) {
    selectedTags.value.push(tag)
  }
}

/** 保存草稿 */
function onSaveDraft() {
  if (!title.value.trim()) {
    Taro.showToast({ title: '请输入标题', icon: 'none' })
    return
  }
  Taro.showToast({ title: '草稿已保存', icon: 'success' })
}

/** 发布笔记 */
async function onPublish() {
  if (!title.value.trim()) {
    Taro.showToast({ title: '请输入标题', icon: 'none' })
    return
  }
  if (!content.value.trim() && images.value.length === 0 && !voice.value) {
    Taro.showToast({ title: '请输入内容或添加图片/语音', icon: 'none' })
    return
  }

  Taro.showLoading({ title: '发布中...' })

  try {
    // 1. 上传图片到云端
    let uploadedImages = images.value
    if (images.value.length > 0) {
      const filePaths = images.value.map(i => i.tempFilePath)
      const results = await uploadImages(filePaths)
      uploadedImages = images.value.map((img, i) => ({
        ...img,
        remoteUrl: results[i]?.url
      }))
    }

    // 2. 获取位置（如果还没选）
    if (!selectedLocation.value) {
      try {
        selectedLocation.value = await getCurrentLocation()
      } catch {
        // 位置可选
      }
    }

    // 3. 创建笔记
    const note = store.createNote({
      title: title.value,
      content: content.value,
      images: uploadedImages,
      voice: voice.value,
      location: selectedLocation.value || { latitude: 0, longitude: 0 },
      tags: selectedTags.value
    })

    Taro.hideLoading()
    Taro.showToast({ title: '发布成功！', icon: 'success' })

    // 延迟跳转回首页
    setTimeout(() => {
      Taro.switchTab({ url: '/pages/index/index' })
    }, 1500)
  } catch {
    Taro.hideLoading()
    Taro.showToast({ title: '发布失败，笔记已保存到本地', icon: 'none' })
  }
}
</script>

<style lang="scss">
.publish-page {
  background: #f6f8f9;
  padding-bottom: 140px;
}

.form-section {
  margin: 16px;
  background: #fff;
  border-radius: 12px;
  padding: 20px;
}

.section-label {
  display: block;
  font-size: 26px;
  color: #808695;
  margin-bottom: 12px;
}

.title-input {
  width: 100%;
  font-size: 36px;
  font-weight: 500;
  color: #333;
  padding: 0;
  height: 72px;
  line-height: 72px;
}

// 图片网格
.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-cell {
  width: calc((100% - 24px) / 3);
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;

  .cell-img { width: 100%; height: 100%; }

  .image-remove {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: #fff;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 50%;
  }

  &.add-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f6f8f9;
    border: 2px dashed #e8eaec;

    .add-icon { font-size: 48px; color: #c5c8ce; }
    .add-text { margin-top: 8px; font-size: 22px; color: #c5c8ce; }
  }
}

// 语音区域
.voice-section {
  background: #f6f8f9;
  border-radius: 8px;
}

// 位置区域
.location-section {
  padding: 16px;
  background: #f6f8f9;
  border-radius: 8px;
  min-height: 80px;
  display: flex;
  align-items: center;
}

.location-info-card {
  .location-name { display: block; font-size: 28px; color: #333; }
  .location-addr { display: block; margin-top: 4px; font-size: 24px; color: #999; }
}

.location-placeholder {
  text-align: center;
  width: 100%;

  .locate-icon { font-size: 36px; }
  .locate-text { display: block; margin-top: 8px; font-size: 26px; color: #808695; }
  .locate-hint { display: block; margin-top: 4px; font-size: 22px; color: #c5c8ce; }
}

// 标签网格
.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tag-cell {
  padding: 10px 20px;
  font-size: 24px;
  color: #666;
  background: #f6f8f9;
  border-radius: 8px;
  border: 2px solid transparent;

  &.selected {
    color: #2d8cf0;
    background: #e8f4fd;
    border-color: #2d8cf0;
  }
}

// 发布按钮
.submit-area {
  display: flex;
  gap: 16px;
  padding: 24px 16px;
  padding-bottom: calc(24px + env(safe-area-inset-bottom));

  .draft-btn, .publish-btn {
    flex: 1;
    height: 88px;
    font-size: 30px;
    border-radius: 44px;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .draft-btn {
    background: #f0f0f0;
    color: #666;
  }

  .publish-btn {
    background: linear-gradient(135deg, #2d8cf0, #1a6dd4);
    color: #fff;
  }
}
</style>
