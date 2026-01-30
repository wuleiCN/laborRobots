// src/main/updateManager.js
import { autoUpdater } from 'electron-updater'
import log from 'electron-log'

class UpdateManager {
  constructor(mainWindow) {
    this.mainWindow = mainWindow
    this.initialize()
  }

  initialize() {
    // 1. 配置日志
    log.transports.file.level = 'info'
    autoUpdater.logger = log

    // 2. 关键配置：不自动下载，让用户选择
    autoUpdater.autoDownload = false
    autoUpdater.autoInstallOnAppQuit = true // 退出时自动安装

    // 3. 【核心加速策略】配置镜像或自定义下载器
    this.setupDownloadMirror()

    // 4. 绑定事件监听
    this.setupEventListeners()
  }

  // 配置下载镜像（解决国内慢的问题）
  setupDownloadMirror() {
    // 方法A：使用官方代理（仅开源应用）
    autoUpdater.setFeedURL({
      provider: 'github',
      owner: 'your-github-username',
      repo: 'your-github-repo-name',
      url: 'https://update.electronjs.org' // 官方代理
    })
  }

  setupEventListeners() {
    // 检查更新开始
    autoUpdater.on('checking-for-update', () => {
      this.sendStatusToRenderer('checking')
    })

    // 有可用更新
    autoUpdater.on('update-available', (info) => {
      this.sendStatusToRenderer('available', info)
      // 可以在这里弹窗询问用户是否下载
    })

    // 无可用更新
    autoUpdater.on('update-not-available', () => {
      this.sendStatusToRenderer('not-available')
    })

    // 下载进度
    autoUpdater.on('download-progress', (progressObj) => {
      this.sendStatusToRenderer('download-progress', progressObj)
    })

    // 更新下载完成
    autoUpdater.on('update-downloaded', (info) => {
      this.sendStatusToRenderer('update-downloaded', info)
      // 可以在这里提示用户“更新已就绪，是否重启安装？”
    })

    // 错误处理
    autoUpdater.on('error', (err) => {
      log.error('更新错误:', err)
      this.sendStatusToRenderer('error', err.message)
    })
  }

  // 发送状态到渲染进程（你的Vue3应用）
  sendStatusToRenderer(type, data = null) {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send('update-message', { type, data })
    }
    // 同时打印到主进程日志
    console.log(`[Update] ${type}:`, data || '')
  }

  // 公共方法：开始检查更新
  checkForUpdates() {
    // 仅在打包后检查，开发环境跳过
    if (!process.env.ELECTRON_RENDERER_URL) {
      autoUpdater.checkForUpdates().catch((err) => {
        console.error('检查更新失败:', err)
      })
    } else {
      console.log('开发环境跳过更新检查')
    }
  }

  // 公共方法：开始下载更新（由用户触发）
  downloadUpdate() {
    autoUpdater.downloadUpdate()
  }

  // 公共方法：退出并安装更新
  quitAndInstall() {
    autoUpdater.quitAndInstall()
  }
}

export default UpdateManager
