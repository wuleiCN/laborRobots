import { defineStore } from 'pinia'
import { store } from '../index.js'

const initialState = {
  sysData: {
    id: null,
    serialNumber: '',
    serverAddress: '',
    appid: '',
    ipAddress: '',
    port: '8080',
    appsecret: '',
    version: '1.1.0',
    displayType: '10'
  }
}

export const useConfigStore = defineStore('electron-config', {
  state: () => ({ ...initialState }),
  actions: {
    SET_SYSDATA(data) {
      this.sysData = { ...this.sysData, ...data }
    },
    resetState() {
      Object.assign(this.$state, { ...initialState })
    }
  },
  persist: {
    enabled: true // 开启持久化
  }
})

export function useConfigStoreHook() {
  return useConfigStore(store)
}
