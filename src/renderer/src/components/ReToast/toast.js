// src/utils/toast.ts
import { createVNode, render } from 'vue'
import ToastComponent from './index.vue'

let toastInstance = null

function destroyToast() {
  if (toastInstance) {
    render(null, toastInstance.container)
    document.body.removeChild(toastInstance.container)
    toastInstance = null
  }
}

export function showToast(message) {
  // 防止重复创建
  destroyToast()

  const container = document.createElement('div')
  document.body.appendChild(container)

  const options = typeof message === 'string' ? { message } : message

  const vnode = createVNode(ToastComponent, {
    ...options,
    onAfterLeave: destroyToast
  })

  render(vnode, container)
  toastInstance = { container, vnode }
}

// 快捷方法
export const showLoading = (message = '加载中...') =>
  showToast({ message, type: 'loading', forbidClick: true, duration: 0 })

export const showSuccess = (message, duration = 3000) =>
  showToast({ message, type: 'success', duration })

export const showFail = (message, duration = 3000) => showToast({ message, type: 'fail', duration })
