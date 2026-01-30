import { defineStore } from 'pinia'
import { store } from '../index.js'

export const useUserStore = defineStore('electron-user', {
  state: () => ({
    loginName: '',
    enterType: null
  }),
  actions: {
    /** 存储用户名 */
    SET_USERNAME(loginName) {
      this.loginName = loginName
    },
    SET_ENTERTYPE(type) {
      this.enterType = type
    }
  },
  persist: {
    enabled: true, // 开启持久化
    strategies: [
      {
        key: 'enterType', // 存储的 key
        paths: ['enterType'],
        storage: sessionStorage // 也可以使用 localStorage
      }
    ]
  }
})

export function useUserStoreHook() {
  return useUserStore(store)
}
