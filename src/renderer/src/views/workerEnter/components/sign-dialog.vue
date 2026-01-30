<template>
  <div class="sign-dialog-div">
    <el-dialog
      v-model="centerDialogVisible"
      custom-class="sign-dialog"
      title="请对照下方名字签写电子签名"
      width="1260"
      align-center
      center
    >
      <div class="sign-template">
        <!-- 参考文字（底层） -->
        <div class="sign-template-reference">{{ epName }}</div>

        <!-- 签名画布（顶层） -->
        <div class="sign-canvas-container">
          <canvas
            ref="signatureCanvas"
            class="signature-canvas"
            :width="canvasWidth"
            :height="canvasHeight"
            @mousedown="startDrawing"
            @mousemove="draw"
            @mouseup="stopDrawing"
            @mouseleave="stopDrawing"
            @touchstart="handleTouchStart"
            @touchmove="handleTouchMove"
            @touchend="handleTouchEnd"
          ></canvas>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="clearCanvas">重新签写</el-button>
          <el-button type="primary" @click="save">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import { useWorkerStore } from '../../../store/modules/worker.js'
import { useGirlVoice } from '../../..//utils/index.js'
import { showFail } from '@/components/ReToast/toast.js'

defineOptions({
  name: 'SignDialog'
})
const epName = ref('')

const emit = defineEmits(['saveSign'])

const centerDialogVisible = ref(false)
const { speakWithGirlVoice } = useGirlVoice()
const signatureCanvas = ref(null)

// 签名数据
let ctx = null
let isDrawing = false
const canvasWidth = 1258
const canvasHeight = 480

// 工具函数：将页面坐标转换为 Canvas 像素坐标
function getCanvasCoordinates(clientX, clientY) {
  const canvas = signatureCanvas.value
  if (!canvas) return { x: 0, y: 0 }

  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width // 实际宽度 / 显示宽度
  const scaleY = canvas.height / rect.height // 实际高度 / 显示高度

  const x = (clientX - rect.left) * scaleX
  const y = (clientY - rect.top) * scaleY

  return { x, y }
}

// 监听对话框显示/隐藏
watch(centerDialogVisible, (newVal) => {
  if (newVal) {
    nextTick(() => {
      initCanvas()
    })
  } else {
    // 对话框关闭时清除画布
    clearCanvas()
  }
})

const openDialog = () => {
  centerDialogVisible.value = true
}

// 初始化画布
const initCanvas = () => {
  if (!signatureCanvas.value) {
    console.error('Canvas 元素未找到')
    return
  }

  ctx = signatureCanvas.value.getContext('2d')
  if (!ctx) {
    console.error('无法获取 Canvas 2D 上下文')
    return
  }

  // 设置绘制样式
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 10
  ctx.strokeStyle = '#000000'

  // 设置抗锯齿
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // 清除画布（透明背景）
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)
  console.log('签名画布初始化完成')
}

// 开始绘制（鼠标）
const startDrawing = (e) => {
  e.preventDefault()
  isDrawing = true

  // const rect = signatureCanvas.value.getBoundingClientRect()
  // const x = e.clientX - rect.left
  // const y = e.clientY - rect.top
  const { x, y } = getCanvasCoordinates(e.clientX, e.clientY)

  ctx.beginPath()
  ctx.moveTo(x, y)
}

// 绘制（鼠标）
const draw = (e) => {
  if (!isDrawing) return
  e.preventDefault()
  const { x, y } = getCanvasCoordinates(e.clientX, e.clientY)
  // const rect = signatureCanvas.value.getBoundingClientRect()
  // const x = e.clientX - rect.left
  // const y = e.clientY - rect.top

  ctx.lineTo(x, y)
  ctx.stroke()
}

// 停止绘制
const stopDrawing = () => {
  if (isDrawing) {
    isDrawing = false
    ctx.closePath()
  }
}

// 触摸事件处理
const handleTouchStart = (e) => {
  e.preventDefault()
  isDrawing = true

  // const rect = signatureCanvas.value.getBoundingClientRect()
  const touch = e.touches[0]
  // const x = touch.clientX - rect.left
  // const y = touch.clientY - rect.top
  const { x, y } = getCanvasCoordinates(touch.clientX, touch.clientY)
  ctx.beginPath()
  ctx.moveTo(x, y)
}

const handleTouchMove = (e) => {
  if (!isDrawing) return
  e.preventDefault()

  // const rect = signatureCanvas.value.getBoundingClientRect()
  const touch = e.touches[0]
  const { x, y } = getCanvasCoordinates(touch.clientX, touch.clientY)

  // const x = touch.clientX - rect.left
  // const y = touch.clientY - rect.top

  ctx.lineTo(x, y)
  ctx.stroke()
}

const handleTouchEnd = (e) => {
  e.preventDefault()
  stopDrawing()
}

// 清除画布
const clearCanvas = () => {
  if (!ctx) return
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)
}

// 检查画布是否有内容
const hasDrawing = () => {
  if (!ctx || !signatureCanvas.value) return false

  const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight)
  const data = imageData.data

  // 检查是否有非透明的像素
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 0) {
      return true
    }
  }

  return false
}

// 保存签名
const save = () => {
  if (!signatureCanvas.value) {
    showFail('签名板未初始化')
    return
  }

  if (!hasDrawing()) {
    showFail('请先签写您的姓名')
    return
  }

  const dataUrl = signatureCanvas.value.toDataURL('image/png')

  console.log('签名数据:', dataUrl)

  // 这里可以触发事件或调用父组件的方法
  emit('saveSign', dataUrl)
  // 可以在这里关闭对话框或保持打开
  centerDialogVisible.value = false
}

onMounted(() => {
  // 如果需要预初始化，可以在这里调用
  // 但由于对话框可能懒加载，所以通常在打开时初始化
  speakWithGirlVoice('请正楷书写全名!')
  epName.value = useWorkerStore()?.worker.empName || ''
})

defineExpose({
  openDialog,
  clearCanvas,
  getSignatureData: () => {
    if (!signatureCanvas.value) return ''
    return signatureCanvas.value.toDataURL('image/png')
  },
  hasDrawing: () => hasDrawing()
})
</script>

<style lang="scss" scoped>
.sign-dialog-div {
  .sign-template {
    position: relative;
    height: 526px;
    font-size: 300px;
    text-align: center;
    color: rgba(128, 128, 128, 0.7);
    font-family: 'KaiTi', '楷体', serif;

    .sign-template-reference {
      height: 480px;
      line-height: 480px; /* 垂直居中 */
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 1;
      pointer-events: none; /* 防止干扰绘制 */
    }

    .sign-canvas-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 480px;
      z-index: 2;

      .signature-canvas {
        width: 100%;
        height: 100%;
        cursor: crosshair;
        touch-action: none; /* 防止移动端默认行为 */
      }
    }
  }
}

// 如果需要修改对话框样式
:deep(.sign-dialog) {
  .el-dialog__body {
    padding: 20px;
  }
}
</style>
