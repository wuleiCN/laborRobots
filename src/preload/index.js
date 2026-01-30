// import { contextBridge } from 'electron'
// import { electronAPI } from '@electron-toolkit/preload'

// // Custom APIs for renderer
// const api = {}

// // Use `contextBridge` APIs to expose Electron APIs to
// // renderer only if context isolation is enabled, otherwise
// // just add to the DOM global.
// if (process.contextIsolated) {
//   try {
//     contextBridge.exposeInMainWorld('electron', electronAPI)
//     contextBridge.exposeInMainWorld('api', api)
//   } catch (error) {
//     console.error(error)
//   }
// } else {
//   window.electron = electronAPI
//   window.api = api
// }
// src/preload/index.js
import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// 扩展 API，添加 invoke 和 on
const api = {
  ...electronAPI,

  // 添加 invoke（用于主进程返回 Promise）
  invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),

  // 添加 on（用于监听主进程事件）
  on: (channel, listener) => {
    const allowedChannels = [
      'custom-download-progress',
      'java-ready',
      'java-failed',
      'service-status'
    ] // 可选：白名单
    if (!allowedChannels.includes(channel)) {
      throw new Error(`不允许监听频道: ${channel}`)
    }
    const subscription = (_event, ...args) => listener(...args)
    ipcRenderer.on(channel, subscription)
    return () => ipcRenderer.removeListener(channel, subscription)
  },
  send: (channel, data) => {
    const validChannels = ['splash-close', 'splash-error-close']
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data)
    }
  }
}

if (process.contextIsolated) {
  contextBridge.exposeInMainWorld('electron', api) // 👈 建议统一命名
} else {
  window.electron = api
}
