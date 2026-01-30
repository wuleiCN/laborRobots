<template>
  <Teleport to="body">
    <div v-if="visible" class="toast-overlay" :class="`toast-position-${position}`">
      <div class="toast-content">
        <div v-if="type === 'loading'" class="toast-loading">
          <div class="toast-loading-spinner"></div>
        </div>
        <div v-else-if="type === 'success'" class="toast-icon">
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          </svg>
        </div>
        <div v-else-if="type === 'fail'" class="toast-icon">
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path
              fill="currentColor"
              d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"
            />
          </svg>
        </div>
        <div v-else-if="icon" class="toast-icon" v-html="icon"></div>

        <div v-if="message" class="toast-message">{{ message }}</div>
      </div>
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps({
  message: { type: String, default: '' },
  type: {
    type: String,
    default: 'text', // 'text' | 'success' | 'fail' | 'loading'
    validator: (val) => ['text', 'success', 'fail', 'loading'].includes(val)
  },
  icon: { type: String, default: '' }, // 自定义 SVG 字符串
  duration: { type: Number, default: 2000 }, // ms, <=0 表示不自动关闭
  position: {
    type: String,
    default: 'center', // 'top' | 'center' | 'bottom'
    validator: (val) => ['top', 'center', 'bottom'].includes(val)
  },
  forbidClick: { type: Boolean, default: false } // 是否禁止背景点击
})

const visible = ref(false)
let timer = null

// 显示
const show = () => {
  if (props.forbidClick) {
    document.body.classList.add('toast-forbid-click')
  }
  visible.value = true

  if (props.duration > 0) {
    timer = window.setTimeout(() => {
      hide()
    }, props.duration)
  }
}

// 隐藏
const hide = () => {
  visible.value = false
  document.body.classList.remove('toast-forbid-click')
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

// 响应式更新（用于动态改变内容）
watch(() => [props.message, props.type], show)

// 初始显示
show()

// 组件卸载时清理
onUnmounted(() => {
  hide()
})
</script>

<style scoped>
.toast-overlay {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.toast-position-top {
  top: 20%;
}
.toast-position-center {
  top: 50%;
  transform: translateY(-50%);
}
.toast-position-bottom {
  bottom: 20%;
}

.toast-content {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  max-width: 80%;
  text-align: center;
  pointer-events: auto;
  backdrop-filter: blur(2px);
}

.toast-message {
  margin-top: 6px;
  word-break: break-all;
}

.toast-icon svg {
  width: 24px;
  height: 24px;
  color: #fff;
}

/* Loading spinner */
.toast-loading {
  width: 24px;
  height: 24px;
  animation: toast-spin 0.8s linear infinite;
}

.toast-loading-spinner {
  width: 100%;
  height: 100%;
  border: 2px solid transparent;
  border-top-color: #fff;
  border-radius: 50%;
}

@keyframes toast-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

<style>
/* 全局样式：禁止点击 */
.toast-forbid-click {
  overflow: hidden;
  pointer-events: none;
}
.toast-forbid-click * {
  pointer-events: none;
}
</style>
