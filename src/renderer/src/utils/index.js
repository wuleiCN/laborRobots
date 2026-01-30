/**
 * 格式化日期为中文格式：2025年12月10日    星期三
 * @param {Date|string} inputDate - 日期对象或日期字符串
 * @returns {string} 格式化后的中文日期字符串
 */
import { onBeforeUnmount } from 'vue'

export function formatChineseDate(inputDate) {
  // 处理输入日期
  let date
  if (inputDate instanceof Date) {
    date = inputDate
  } else if (typeof inputDate === 'string') {
    date = new Date(inputDate)
    if (isNaN(date.getTime())) {
      return '日期格式错误'
    }
  } else if (typeof inputDate === 'number') {
    date = new Date(inputDate)
  } else {
    date = new Date() // 默认当前日期
  }

  // 中文星期映射
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']

  // 获取年月日星期
  const year = date.getFullYear()
  const month = date.getMonth() + 1 // 月份从0开始，需要+1
  const day = date.getDate()
  const weekDay = date.getDay() // 0-6，0表示周日
  const y = `${year}年${month}月${day}日`
  const w = `星期${weekDays[weekDay]}`
  return [y, w]
}

// 使用示例
console.log(formatChineseDate(new Date())) // 当前日期格式
console.log(formatChineseDate('2025-12-10')) // 2025年12月10日    星期三
console.log(formatChineseDate('2024-01-15')) // 2024年1月15日    星期一

export function getBlobBydataURI(dataURI, type) {
  try {
    var binary = atob(dataURI.split(',')[1])
    var array = []
    for (var i = 0; i < binary.length; i++) {
      array.push(binary.charCodeAt(i))
    }
    return new Blob([new Uint8Array(array)], { type: type })
  } catch (err) {
    console.log(err)
    return null
  }
}

export function deepClone(source) {
  if (!source && typeof source !== 'object') {
    throw new Error('error arguments', 'deepClone')
  }
  const targetObj = source.constructor === Array ? [] : {}
  Object.keys(source).forEach((keys) => {
    if (source[keys] && typeof source[keys] === 'object') {
      targetObj[keys] = deepClone(source[keys])
    } else {
      targetObj[keys] = source[keys]
    }
  })
  return targetObj
}
/**
 * 将 Base64 字符串转换为 Blob
 * @param {string} base64 - 完整的 base64 字符串（含 data URL 头）
 * @returns {Blob}
 */
export function base64ToBlob(base64) {
  // 1. 分离 MIME 类型和数据
  const parts = base64.split(';base64,')
  if (parts.length !== 2) {
    throw new Error('Invalid base64 string')
  }

  const mimeType = parts[0].replace('data:', '')
  const raw = window.atob(parts[1]) // base64 解码为二进制字符串

  // 2. 转为 Uint8Array
  const uint8Array = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) {
    uint8Array[i] = raw.charCodeAt(i)
  }

  // 3. 创建 Blob
  return new Blob([uint8Array], { type: mimeType })
}

export async function uploadBase64Image(base64String, url, filename = 'image.png') {
  try {
    // 1. 转为 Blob
    const blob = base64ToBlob(base64String)

    // 2. 创建 File（可选，但推荐）
    const file = new File([blob], filename, { type: blob.type })

    // 3. 构建 FormData
    const formData = new FormData()
    formData.append('file', file) // 字段名需与后端一致（如 @RequestParam("file")）
    // 5. 上传
    const response = await fetch(url, {
      method: 'POST',
      body: formData
      // 注意：不要手动设置 Content-Type！浏览器会自动设为 multipart/form-data + boundary
    })

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status}`)
    }

    const result = await response.json()
    console.log('Upload success:', result)
    return result
  } catch (error) {
    console.error('Upload error:', error)
    throw error
  }
}

export function useGirlVoice() {
  let currentUtterance = null

  const speakWithGirlVoice = (text) => {
    // 停止当前正在播放的语音（可选：避免重叠）
    if (currentUtterance) {
      speechSynthesis.cancel()
    }

    const utterance = new SpeechSynthesisUtterance(text)
    currentUtterance = utterance

    // 获取语音列表（注意：需在用户交互后才能获取完整列表）
    const voices = speechSynthesis.getVoices()

    // 优先匹配少女音
    const girlVoice =
      voices.find((v) => v.name.includes('Huihui')) || // Windows 中文(简体) - 慧慧
      voices.find((v) => v.lang === 'zh-CN' && !v.name.includes('Kangkang')) || // 排除男声
      voices.find((v) => v.lang.startsWith('zh')) || // 任意中文
      null

    if (girlVoice) {
      utterance.voice = girlVoice
      utterance.pitch = 1.1 // 更高音调（少女感）
      utterance.rate = 0.9 // 稍慢语速
    }

    utterance.lang = 'zh-CN'
    utterance.addEventListener('end', () => {
      currentUtterance = null
    })

    speechSynthesis.speak(utterance)
  }

  // 组件卸载时停止所有语音
  onBeforeUnmount(() => {
    speechSynthesis.cancel()
    currentUtterance = null
  })

  return {
    speakWithGirlVoice
  }
}

export function parseTime(time, cFormat) {
  if (arguments.length === 0) {
    return null
  }
  const format = cFormat || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'object') {
    date = time
  } else {
    if (typeof time === 'string') {
      if (/^[0-9]+$/.test(time)) {
        // support "1548221490638"
        time = parseInt(time)
      } else {
        // support safari
        // https://stackoverflow.com/questions/4310953/invalid-date-in-safari
        time = time.replace(new RegExp(/-/gm), '/')
      }
    }

    if (typeof time === 'number' && time.toString().length === 10) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  const time_str = format.replace(/{([ymdhisa])+}/g, (result, key) => {
    const value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value]
    }
    return value.toString().padStart(2, '0')
  })
  return time_str
}
