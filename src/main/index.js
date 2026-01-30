import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
import { app, shell, BrowserWindow, ipcMain, globalShortcut } from 'electron'
// import { autoUpdater } from 'electron-updater'
import { spawn } from 'child_process'
import path from 'path'
import net from 'net' // 用于检测端口
// import { join } from 'path'
import { createServer } from 'http'
import serve from 'serve-handler'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

let javaProcess = null
let isJavaReady = false

let mainWindow = null

// 禁用签名验证（仅测试用，生产建议开启）
// autoUpdater.autoDownload = false // 先不自动下载，由用户确认

// 一个辅助函数，用于检测Java服务的端口是否就绪
function isPortReady(port, host = '127.0.0.1', timeout = 30000) {
  return new Promise((resolve) => {
    const socket = net.createConnection(port, host)
    let isConnected = false

    socket.on('connect', () => {
      isConnected = true
      socket.end()
      resolve(true)
    })

    socket.on('error', () => {
      if (!isConnected) {
        resolve(false)
      }
    })

    setTimeout(() => {
      socket.destroy()
      resolve(false)
    }, timeout)
  })
}

// 核心：启动Java服务的函数
async function startJavaService(jarName = 'myapp-backend.jar') {
  if (javaProcess || isJavaReady) return true // 防止重复启动
  try {
    const isDev = !app.isPackaged
    let javaPath, jarPath

    if (isDev) {
      // 【开发环境】假设JRE和JAR与项目根目录同级
      const projectRoot = app.getAppPath()
      const baseDir = path.join(projectRoot, 'build')
      javaPath = path.join(baseDir, 'jre', 'bin', 'java')
      jarPath = path.join(baseDir, jarName)
    } else {
      // 【生产环境】从应用的extraResources目录读取
      // process.resourcesPath 指向应用程序的 `resources` 目录
      const resourcesPath = process.resourcesPath
      javaPath = path.join(resourcesPath, 'jre', 'bin', 'java')
      jarPath = path.join(resourcesPath, jarName)
    }

    console.log('Java路径:', javaPath)
    console.log('JAR路径:', jarPath)

    // 启动Java进程
    // 关键：使用绝对路径来确保找到你的自定义JRE
    javaProcess = spawn(
      javaPath,
      [
        '-Dfile.encoding=UTF-8', // 👈 核心：设置系统默认字符编码为 UTF-8
        '-Dsun.stdout.encoding=UTF-8', // 控制台输出编码（部分 JVM 需要）
        '-Dsun.stderr.encoding=UTF-8', // 错误流编码
        // 其他你已有的参数，如设备认证
        '-Ddevice.id=YOUR_DEVICE_ID',
        '-jar',
        jarPath
      ],
      {
        // 可选：指定工作目录，部分Java应用依赖相对路径
        // cwd: path.dirname(jarPath)
      }
    )

    // 监听进程输出（用于调试）
    javaProcess.stdout.on('data', (data) => {
      console.log(`[Java 输出]: ${data}`)
    })
    javaProcess.stderr.on('data', (data) => {
      console.error(`[Java 错误]: ${data}`)
    })

    javaProcess.on('close', (code, signal) => {
      console.log(`Java进程已退出，代码: ${code}, 信号: ${signal}`)
      // 可以在这里实现进程崩溃后自动重启的逻辑
      if (!app.isQuitting) {
        console.log('Java服务意外终止，尝试重启...')
        setTimeout(() => startJavaService(jarName), 3000)
      }
    })

    javaProcess.on('error', (err) => {
      console.error('启动Java进程失败:', err)
      // 处理启动失败，例如文件不存在、无权限等
    })

    // 等待Java服务端口就绪（假设你的JAR在8070端口提供服务）
    const PORT = 8070
    const maxAttempts = 30 // 最大尝试次数
    for (let i = 0; i < maxAttempts; i++) {
      const ready = await isPortReady(PORT)
      if (ready) {
        isJavaReady = true
        console.log('✅ Java 服务已就绪')
        // ===== 关键：通知渲染进程，并切换到主界面 =====
        // if (global.mainWindow) {
        //   const mainUrl = app.isPackaged
        //     ? `http://127.0.0.1:3000/index.html`
        //     : process.env['ELECTRON_RENDERER_URL']
        //   global.mainWindow.loadURL(mainUrl)
        //   // global.mainWindow.setBounds({ width: 1366, height: 768, x: 0, y: 0 })
        //   global.mainWindow.setFullScreen(true)
        //   global.mainWindow.resizable = true
        // }
        if (global.mainWindow && !app.isQuitting) {
          // 发送事件给当前正在显示的 splash.html
          global.mainWindow.webContents.send('java-ready')
        }
        return // 服务已启动，退出函数
      }
      // 等待1秒再试
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
    throw new Error(`Java服务在端口 ${PORT} 启动超时。`)
  } catch (error) {
    console.error('❌ Java 启动失败:', error)
    return false
  }
}
// 替换原来的 createWindow 函数
async function createWindow() {
  if (app.isPackaged) {
    // ===== 打包环境：启动本地 HTTP 服务器 =====
    const rendererPath = join(__dirname, '../renderer')
    const server = createServer((req, res) => {
      // 👇 关键：设置 CSP，允许连接 8083
      res.setHeader(
        'Content-Security-Policy',
        `
        default-src 'self';
        img-src 'self' data: https: http://vibktprfx-prod-prod-damo-eas-cn-shanghai.oss-cn-shanghai.aliyuncs.com;
        media-src 'self' https:;
        font-src 'self' data:;
        script-src 'self' 'unsafe-inline';
        style-src 'self' 'unsafe-inline';
        connect-src 'self' http://127.0.0.1:8083 http://127.0.0.1:8070 ws://127.0.0.1:19880 ws://127.0.0.1:3000 https://attnd.wzoj.net https://yzt.yztzn.com;
      `
          .replace(/\s+/g, ' ')
          .trim()
      )
      return serve(req, res, {
        public: rendererPath,
        cleanUrls: false
      })
    })

    const PORT = 3000
    await new Promise((resolve) => server.listen(PORT, resolve))

    const url = `http://127.0.0.1:${PORT}/splash.html`

    if (process.platform === 'win32') {
      app.commandLine.appendSwitch('high-dpi-support', '1')
    }

    mainWindow = new BrowserWindow({
      show: false,
      autoHideMenuBar: true,
      fullscreen: true,
      frame: false,
      resizable: false,
      ...(process.platform === 'linux' ? { icon } : {}),
      webPreferences: {
        devTools: true,
        nodeIntegration: false, // 建议关闭，用 preload 通信
        contextIsolation: true,
        sandbox: false,
        preload: join(__dirname, '../preload/index.js'),
        webSecurity: true // 现在可以开启！因为是 http://localhost
      }
    })

    mainWindow.loadURL(url)
  } else {
    // ===== 开发环境 =====
    // const url = `http://127.0.0.1:8070/splash.html`
    mainWindow = new BrowserWindow({
      width: 1366,
      height: 768,
      show: false,
      autoHideMenuBar: true,
      fullscreen: true,
      frame: false,
      ...(process.platform === 'linux' ? { icon } : {}),
      webPreferences: {
        devTools: true,
        nodeIntegration: true,
        contextIsolation: false,
        preload: join(__dirname, '../preload/index.js'),
        webSecurity: false,
        enableBlinkFeatures: 'WebHID'
      }
    })
    // mainWindow.loadURL(url)
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  }

  // 其余代码保持不变...
  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  globalShortcut.register('CommandOrControl+Shift+I', () => {
    if (mainWindow) {
      mainWindow.webContents.toggleDevTools()
    }
  })

  // 保存窗口引用（用于后续切换）
  global.mainWindow = mainWindow
  return mainWindow
}

// =============== 自动更新逻辑 ===============

// 在 app.whenReady() 最顶部添加
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  console.log('已有实例运行中，退出当前进程')
  app.quit()
} else {
  app.on('second-instance', () => {
    // 当用户再次启动应用时，聚焦已存在的窗口
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })

  app.whenReady().then(async () => {
    // 在app ready后启动Java服务
    try {
      // 在这里创建你的BrowserWindow并加载Vue3应用
      // Set app user model id for windows
      electronApp.setAppUserModelId('com.electron')

      // Default open or close DevTools by F12 in development
      // and ignore CommandOrControl + R in production.
      // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
      app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window)
      })

      // 🔹 第一步：注册所有 IPC 主进程监听器（关键！）
      ipcMain.on('splash-close', () => {
        if (global.mainWindow && !app.isQuitting) {
          const mainUrl = app.isPackaged
            ? `http://127.0.0.1:3000/index.html`
            : process.env['ELECTRON_RENDERER_URL']

          global.mainWindow.loadURL(mainUrl)
          global.mainWindow.setFullScreen(true)
          global.mainWindow.resizable = true
        }
      })

      ipcMain.on('splash-error-close', () => {
        app.quit()
      })

      // IPC test
      ipcMain.on('ping', () => console.log('pong'))

      // ipcMain.handle('call-card-reader', async (_, url) => {
      //   try {
      //     const res = await axios.get(url, { timeout: 5000 })
      //     return res.data
      //   } catch (error) {
      //     // 捕获 ERR_EMPTY_RESPONSE 等网络错误
      //     throw new Error(`读卡服务异常: ${error.message}`)
      //   }
      // })

      // 设置开机自启（可放在 createWindow 之后或菜单中）
      const enableAutoLaunch = () => {
        app.setLoginItemSettings({
          openAtLogin: true
        })
      }

      // 示例：首次启动时开启自启（或通过用户设置触发）
      if (app.isPackaged) {
        // 可选：默认开启自启
        enableAutoLaunch()
      }

      await createWindow()

      // ✅【核心】添加这行：初始化官方自动更新服务（必须在 createWindow 之后）
      require('update-electron-app')({
        notifyUser: true // 可选：发现有更新时显示默认对话框
      })

      shell.openPath('C:\\Program Files (x86)\\bankread\\ServiceMonitor.exe')
      shell.openPath('C:\\Program Files (x86)\\WebIC_V2.5\\WebIC.exe')

      // ✅ 再异步启动 Java（不阻塞 UI）
      setImmediate(() => {
        startJavaService('myapp-backend.jar')
      })
    } catch (error) {
      console.error('启动Java服务失败:', error)
      // 启动失败，可以给用户一个错误提示，然后退出应用
      app.quit()
    }
  })
}

// function createWindow() {
//   // Create the browser window.
//   const mainWindow = new BrowserWindow({
//     width: 1366,
//     height: 768,
//     show: false,
//     autoHideMenuBar: true,
//     fullscreen: true, // 是否全屏
//     frame: false,
//     ...(process.platform === 'linux' ? { icon } : {}),
//     webPreferences: {
//       devTools: true,
//       nodeIntegration: true,
//       webviewTag: true,
//       webSecurity: false,
//       preload: join(__dirname, '../preload/index.js'),
//       sandbox: false,
//       // eslint-disable-next-line no-dupe-keys
//       webSecurity: false
//     }
//   })

//   mainWindow.on('ready-to-show', () => {
//     mainWindow.show()
//   })

//   mainWindow.webContents.setWindowOpenHandler((details) => {
//     shell.openExternal(details.url)
//     return { action: 'deny' }
//   })
//   globalShortcut.register('CommandOrControl+Shift+I', () => {
//     if (mainWindow) {
//       mainWindow.webContents.toggleDevTools()
//     }
//   })

//   // HMR for renderer base on electron-vite cli.
//   // Load the remote URL for development or the local html file for production.
//   if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
//     mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
//   } else {
//     mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
//   }
// }

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
// 在应用退出前，终止Java进程
app.on('before-quit', () => {
  app.isQuitting = true
  // resetAllStoresWithPersist()
  if (javaProcess) {
    console.log('正在关闭Java服务...')
    javaProcess.kill('SIGTERM') // 先尝试优雅退出
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
