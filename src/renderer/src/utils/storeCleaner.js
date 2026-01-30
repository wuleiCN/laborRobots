// utils/storeCleaner.js (增强版)
import { store } from '../../src/store/index.js' // 导入您的 Pinia 实例

const storagesKey = ['electron-user', 'electron-worker', 'photo']
// 👇 要忽略的 Store ID 列表（黑名单）
const EXCLUDED_STORE_IDS = new Set([
  'electron-config' // 忽略 photo store
  // 可以添加更多，如 'temp', 'cache' 等
])

export function resetAllStoresWithPersist() {
  try {
    // 1. 重置内存中的 Store 状态
    // 获取所有已注册的 store ID（来自 state 对象的 keys）
    const allStoreIds = Object.keys(store.state.value || {})

    for (const id of allStoreIds) {
      if (EXCLUDED_STORE_IDS.has(id)) {
        console.log(`⏭️ 跳过 Store:${id}`)
        continue
      }

      // 通过 defineStore 返回的函数获取实例（标准方式）
      const useStoreFn = store._s.get(id)?.constructor
      if (!useStoreFn) continue

      // 创建或获取 store 实例
      const storeInstance = useStoreFn()
      if (typeof storeInstance.$reset === 'function') {
        storeInstance.$reset()
      }
    }

    // 2. 专门清理插件创建的持久化存储
    clearPersistedData()

    console.log('所有 Store 状态及持久化数据已清除')
    return true
  } catch (error) {
    console.error('清除失败:', error)
    return false
  }
}

export function clearPersistedData() {
  if (typeof window === 'undefined') return

  // 清理 localStorage 和 sessionStorage 中插件存储的数据
  const storages = [localStorage, sessionStorage]

  storages.forEach((storage) => {
    storagesKey.forEach((key) => {
      storage.removeItem(key)
      // 如果您使用了自定义 key，可能还需要其他清理逻辑
    })
  })
}
