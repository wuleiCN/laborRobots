// src/renderer/src/utils/BankCardReader.js （追加以下方法）

let pollInterval = null
let pollStartTime = null
let pollOptions = null

// src/renderer/src/utils/BankCardReader.js

let bankWebsocket = null
let bankConnected = false
let bankMessageCallback = null

const BANK_WS_URL = 'ws://127.0.0.1:19880' // 银行卡服务地址

/**
 * 连接银行卡 WebSocket 服务
 */
function connectBankServer() {
  return new Promise((resolve, reject) => {
    if (bankConnected && bankWebsocket?.readyState === WebSocket.OPEN) {
      resolve()
      return
    }

    if (!window.WebSocket) {
      reject(new Error('浏览器不支持 WebSocket'))
      return
    }

    bankWebsocket = new WebSocket(BANK_WS_URL)

    bankWebsocket.onopen = () => {
      bankConnected = true
      console.log('[BankCard] WebSocket 连接成功')
      resolve()
    }

    bankWebsocket.onclose = () => {
      bankConnected = false
      console.log('[BankCard] WebSocket 连接已关闭')
    }

    bankWebsocket.onerror = (err) => {
      console.error('[BankCard] 连接失败:', err)
      reject(new Error('银行卡读卡服务未启动，请确认已运行银行读卡程序'))
    }

    bankWebsocket.onmessage = (event) => {
      try {
        // 使用 JSON.parse 替代 eval（更安全）
        const jsonObj = JSON.parse(event.data)
        if (bankMessageCallback) {
          bankMessageCallback(jsonObj)
        }
      } catch (e) {
        console.error('[BankCard] 消息解析失败:', event.data, e)
      }
    }
  })
}

/**
 * 发送银行卡指令（内部使用）
 */
function sendBankCommand(commandJson) {
  if (!bankConnected) {
    console.warn('[BankCard] 尝试发送指令但未连接，将自动重连')
    connectBankServer()
      .then(() => {
        bankWebsocket.send(JSON.stringify(commandJson))
      })
      .catch(console.error)
    return
  }
  bankWebsocket.send(JSON.stringify(commandJson))
}

// ==================== 银行卡专用 API ====================

export const BankCardReader = {
  /**
   * 设置消息回调（用于接收读卡结果）
   * @param {Function} callback - (data) => { ... }
   */
  setMessageCallback(callback) {
    bankMessageCallback = callback
  },

  /**
   * 读取银行卡基本信息
   * @param {number} iType - 卡类型（参考银行读卡器文档）
   */
  readCardBas(iType) {
    const data = { bizcode: '1002', body: { iType } }
    sendBankCommand(data)
  },

  /**
   * 读取电子现金/芯片信息
   * @param {number} iTimeout - 超时（秒）
   * @param {string} pBtype - 业务类型
   */
  readECard(iTimeout, pBtype) {
    const data = { bizcode: '3001', body: { iTimeout, pBtype } }
    sendBankCommand(data)
  },

  /**
   * 读取 M1 卡（如社保卡、公交卡）
   */
  readM1Card(iMode, Addr, pKey) {
    const data = { bizcode: '4001', body: { iMode, Addr, pKey } }
    sendBankCommand(data)
  },

  /**
   * 请求插卡（等待用户插入银行卡）
   * @param {number} iTimeout - 超时时间（秒）
   */
  reqCard(iTimeout = 30) {
    const data = { bizcode: '8001', body: { iTimeout } }
    sendBankCommand(data)
  },

  /**
   * 手动连接（可选）
   */
  connect() {
    return connectBankServer()
  },

  /**
   * 断开连接
   */
  disconnect() {
    if (bankWebsocket) {
      bankWebsocket.close()
      bankConnected = false
    }
  }
}

/**
 * 开始定时寻卡（轮询）
 * @param {Object} options
 * @param {number} [options.interval=2000] - 轮询间隔（毫秒）
 * @param {number} [options.timeout=30000] - 总超时时间（毫秒）
 * @param {number} [options.iType=1] - 卡类型（用于 readCardBas）
 * @param {Function} options.onSuccess - (data) => 成功回调
 * @param {Function} options.onTimeout - () => 超时回调
 */
export function startPolling(options = {}) {
  console.log('[BankCard] 开始轮询')
  // 默认配置
  const config = {
    interval: 2000,
    timeout: 30000,
    iType: 1,
    onSuccess: () => {},
    onTimeout: () => {},
    ...options
  }

  // 如果已在轮询，先停止
  stopPolling()

  pollOptions = config
  pollStartTime = Date.now()

  // 立即尝试一次
  doPoll()

  // 启动定时器
  pollInterval = setInterval(() => {
    if (Date.now() - pollStartTime > config.timeout) {
      stopPolling()
      config.onTimeout()
      return
    }
    doPoll()
  }, config.interval)

  // 设置消息回调（仅本次轮询使用）
  BankCardReader.setMessageCallback((data) => {
    // 判断是否为有效读卡结果（根据你的协议调整条件）
    if (data.recode === '2' && data.body?.pOutInfo) {
      stopPolling()
      config.onSuccess(data.body)
    }
    // 其他消息可选择透传给全局监听器（可选）
  })
}

/**
 * 执行一次寻卡操作
 */
export function doPoll() {
  // 方式1：发送“请求插卡”指令（推荐，由设备主动检测）
  BankCardReader.reqCard(Math.ceil(pollOptions.interval / 1000))

  // 方式2：或直接尝试读卡（根据设备行为选择其一）
  // BankCardReader.readCardBas(pollOptions.iType);
}

/**
 * 停止轮询
 */
export function stopPolling() {
  console.log('[BankCard] 停止轮询')
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
  pollStartTime = null
  pollOptions = null
}
