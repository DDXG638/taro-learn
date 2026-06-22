/**
 * 文件上传服务 — 多端差异处理
 *
 * 各平台上传方式对比：
 * ┌──────────┬──────────────────────┬─────────────────────┐
 * │ 平台     │ 上传 API             │ 特点                │
 * ├──────────┼──────────────────────┼─────────────────────┤
 * │ weapp    │ Taro.uploadFile      │ 支持单文件上传      │
 * │ alipay   │ Taro.uploadFile      │ 参数名略有不同      │
 * │ h5       │ fetch + FormData     │ 支持多文件 + 进度   │
 * │ rn       │ fetch + FormData     │ 需要 RN 网络权限    │
 * └──────────┴──────────────────────┴─────────────────────┘
 */
import Taro from '@tarojs/taro'
import { isWeapp, isAlipay, isH5, isRN } from '@/utils/platform'
import type { UploadProgress, UploadResult } from '@/types'

const UPLOAD_URL = 'https://api.example.com/upload'

/** H5/RN 环境的上传实现（FormData + fetch） */
async function uploadViaFetch(
  filePath: string,
  fileName: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  // 对于 H5，filePath 可能是 blob URL 或 base64
  let blob: Blob
  if (filePath.startsWith('data:')) {
    const res = await fetch(filePath)
    blob = await res.blob()
  } else {
    const res = await fetch(filePath)
    blob = await res.blob()
  }

  const formData = new FormData()
  formData.append('file', blob, fileName)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', UPLOAD_URL)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress({
          progress: Math.round((e.loaded / e.total) * 100),
          totalBytes: e.total,
          totalBytesSent: e.loaded
        })
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText)
        resolve({ url: data.url, fileId: data.fileId })
      } else {
        reject(new Error(`Upload failed: ${xhr.status}`))
      }
    }

    xhr.onerror = () => reject(new Error('Network error'))
    xhr.send(formData)
  })
}

/** 小程序环境的单文件上传 */
async function uploadViaTaro(
  filePath: string,
  fileName: string,
  _onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  // 小程序的 uploadFile 不直接支持 progress 回调，但 Taro 封装后支持
  const res = await Taro.uploadFile({
    url: UPLOAD_URL,
    filePath,
    name: 'file',
    fileName,
    header: {
      'Content-Type': 'multipart/form-data'
    }
  })

  if (res.statusCode === 200) {
    const data = JSON.parse(res.data)
    return { url: data.url, fileId: data.fileId }
  }
  throw new Error(`Upload failed: ${res.statusCode}`)
}

/**
 * 统一上传入口 — 自动根据平台选择上传方式
 *
 * 上传图片文件
 */
export async function uploadImage(
  filePath: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  const fileName = `image_${Date.now()}.jpg`

  if (isH5() || isRN()) {
    return uploadViaFetch(filePath, fileName, onProgress)
  }

  // 微信/支付宝小程序
  return uploadViaTaro(filePath, fileName, onProgress)
}

/**
 * 上传音频文件
 *
 * ⚠️ 音频格式差异：
 * - 微信：默认 .mp3（示例率 8000/11025/12000/16000/22050/24000/32000/44100/48000）
 * - 支付宝：默认 .amr（仅支持 amr 格式）
 * - H5：取决于浏览器支持，通常 .wav 或 .webm
 *
 * 建议后端做格式转换统一
 */
export async function uploadAudio(
  filePath: string,
  format: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  const ext = format === 'amr' ? 'amr' : format === 'aac' ? 'aac' : 'mp3'
  const fileName = `audio_${Date.now()}.${ext}`

  if (isH5() || isRN()) {
    return uploadViaFetch(filePath, fileName, onProgress)
  }

  return uploadViaTaro(filePath, fileName, onProgress)
}

/**
 * 多张图片批量上传（H5 支持并行，小程序串行避免内存问题）
 */
export async function uploadImages(
  filePaths: string[],
  onProgress?: (index: number, progress: UploadProgress) => void
): Promise<UploadResult[]> {
  const results: UploadResult[] = []

  if (isH5()) {
    // H5 可以并行上传
    const tasks = filePaths.map((path, i) =>
      uploadImage(path, (p) => onProgress?.(i, p))
    )
    return Promise.all(tasks)
  }

  // 小程序串行上传（避免同时占用过多内存）
  for (let i = 0; i < filePaths.length; i++) {
    Taro.showLoading({ title: `上传中 ${i + 1}/${filePaths.length}` })
    try {
      const result = await uploadImage(filePaths[i], (p) => onProgress?.(i, p))
      results.push(result)
    } catch (e) {
      Taro.showToast({ title: `第 ${i + 1} 张上传失败`, icon: 'none' })
    }
  }
  Taro.hideLoading()
  return results
}
