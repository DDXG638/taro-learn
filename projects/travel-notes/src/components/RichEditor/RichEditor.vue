<template>
  <view class="rich-editor">
    <!--
      富文本编辑器 — 多端方案

      ┌──────────┬──────────────────────────────────────┐
      │ 平台     │ 实现方案                              │
      ├──────────┼──────────────────────────────────────┤
      │ weapp    │ 小程序原生 editor 组件（基础富文本）    │
      │ alipay   │ 小程序原生 editor 组件（功能更受限）    │
      │ h5       │ div[contenteditable] 或第三方库       │
      │ rn       │ WebView 嵌套或 TextInput multiline   │
      └──────────┴──────────────────────────────────────┘

      小程序 editor 组件限制：
      - 不支持直接插入图片（需要先上传，再用 insertImage API）
      - 不支持表格
      - 不支持部分 CSS 样式
      - 支付宝的 editor 功能比微信更少
    -->

    <!-- 工具栏 -->
    <view class="editor-toolbar">
      <view class="tool-btn" @tap="insertBold">
        <text class="tool-icon bold">B</text>
      </view>
      <view class="tool-btn" @tap="insertImage">
        <text class="tool-icon">🖼</text>
      </view>
      <view class="tool-btn" @tap="insertHeading">
        <text class="tool-icon">H</text>
      </view>
      <view class="tool-btn" @tap="insertQuote">
        <text class="tool-icon">❝</text>
      </view>
      <view class="tool-btn" @tap="insertDivider">
        <text class="tool-icon">—</text>
      </view>
    </view>

    <!-- 小程序环境：使用原生 editor 组件 -->
    <view v-if="isMiniProgram" class="editor-wrapper">
      <!--
        小程序 editor 组件属性差异：
        - 微信：placeholder, showImgSize, showImgToolbar, showImgResize
        - 支付宝：仅支持基础 placeholder，不支持图片相关属性
      -->
      <editor
        id="travel-editor"
        class="editor-content"
        :placeholder="editorPlaceholder"
        :show-img-size="isWeapp"
        :show-img-toolbar="isWeapp"
        :show-img-resize="isWeapp"
        @ready="onEditorReady"
        @input="onEditorInput"
        @blur="onEditorBlur"
      />
    </view>

    <!-- H5 环境：使用 contenteditable -->
    <view v-if="isH5" class="editor-wrapper">
      <view
        ref="contentEditableRef"
        class="editor-content h5-editor"
        contenteditable="true"
        :placeholder="editorPlaceholder"
        @input="onH5Input"
      />
    </view>

    <!-- 图片插入区域 -->
    <view class="image-insert-area" v-if="showImageInsert">
      <text class="insert-hint">选择要插入的图片：</text>
      <view class="image-list">
        <view
          v-for="(img, idx) in selectedImages"
          :key="idx"
          class="image-item"
          @tap="onInsertImageToEditor(img)"
        >
          <image :src="img.tempFilePath" mode="aspectFill" class="thumb" />
        </view>
        <view class="image-item add-btn" @tap="onChooseImage">
          <text>+</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Taro from '@tarojs/taro'
import { isWeapp, isMiniProgram, isH5 } from '@/utils/platform'
import type { ImageAttachment } from '@/types'

const modelValue = defineModel<string>({ default: '' })

const editorPlaceholder = '请输入旅行笔记内容...'
const showImageInsert = ref(false)
const selectedImages = ref<ImageAttachment[]>([])

let editorCtx: any = null

function onEditorReady() {
  // 小程序 editor 组件就绪
  Taro.createSelectorQuery()
    .select('#travel-editor')
    .context((res: any) => {
      editorCtx = res.context
    })
    .exec()
}

function onEditorInput(e: any) {
  modelValue.value = e.detail.html
}

function onEditorBlur(e: any) {
  modelValue.value = e.detail.html
}

function onH5Input(e: any) {
  modelValue.value = e.target.innerHTML
}

/** 粗体 */
function insertBold() {
  if (isMiniProgram() && editorCtx) {
    editorCtx.format('bold')
  } else if (isH5()) {
    document.execCommand('bold')
  }
}

/** 标题 */
function insertHeading() {
  if (isMiniProgram() && editorCtx) {
    editorCtx.format('header', 'H3')
  } else if (isH5()) {
    document.execCommand('formatBlock', false, 'h3')
  }
}

/** 引用 */
function insertQuote() {
  if (isMiniProgram() && editorCtx) {
    editorCtx.format('blockquote')
  } else if (isH5()) {
    document.execCommand('formatBlock', false, 'blockquote')
  }
}

/** 分割线 */
function insertDivider() {
  if (isMiniProgram() && editorCtx) {
    editorCtx.insertDivider()
  } else if (isH5()) {
    document.execCommand('insertHorizontalRule')
  }
}

/** 选择图片 */
async function onChooseImage() {
  try {
    const res = await Taro.chooseImage({
      count: 3 - selectedImages.value.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera']
    })
    const newImages: ImageAttachment[] = res.tempFiles.map((f: any) => ({
      tempFilePath: f.path,
      width: f.width || 0,
      height: f.height || 0,
      compressed: true
    }))
    selectedImages.value = [...selectedImages.value, ...newImages]
    showImageInsert.value = true
  } catch {
    // 用户取消
  }
}

/** 插入图片到编辑器 */
function insertImage() {
  if (selectedImages.value.length === 0) {
    onChooseImage()
    return
  }
  showImageInsert.value = true
}

async function onInsertImageToEditor(img: ImageAttachment) {
  // 小程序环境：先上传再插入
  if (isMiniProgram() && editorCtx) {
    // 实际项目：先 uploadFile 到 CDN，再 insertImage
    editorCtx.insertImage({
      src: img.tempFilePath,
      width: '100%',
      alt: '旅行图片'
    })
  } else if (isH5()) {
    document.execCommand('insertImage', false, img.tempFilePath)
  }
}
</script>

<style lang="scss">
.rich-editor {
  background: #fff;
}

.editor-toolbar {
  display: flex;
  padding: 12px 16px;
  border-bottom: 1px solid #e8eaec;
  gap: 8px;
}

.tool-btn {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f6f8f9;
  border-radius: 8px;

  .tool-icon {
    font-size: 28px;

    &.bold {
      font-weight: 700;
      font-style: italic;
      font-family: Georgia, serif;
    }
  }
}

.editor-wrapper {
  padding: 16px 24px;
  min-height: 400px;
}

.editor-content {
  width: 100%;
  min-height: 400px;
  font-size: 28px;
  line-height: 1.8;
  color: #333;
  outline: none;

  &.h5-editor {
    border: none;
    padding: 0;

    &:empty::before {
      content: attr(placeholder);
      color: #c5c8ce;
    }
  }
}

.image-insert-area {
  padding: 20px 24px;
  border-top: 1px solid #e8eaec;

  .insert-hint {
    font-size: 26px;
    color: #666;
  }
}

.image-list {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.image-item {
  width: 140px;
  height: 140px;
  border-radius: 8px;
  overflow: hidden;

  &.add-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    color: #c5c8ce;
    background: #f6f8f9;
    border: 2px dashed #e8eaec;
  }

  .thumb {
    width: 100%;
    height: 100%;
  }
}
</style>
