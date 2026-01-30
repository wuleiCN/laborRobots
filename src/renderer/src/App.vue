<template>
  <el-config-provider :locale="currentLocale">
    <div id="scale-wrapper">
      <div id="app">
        <AutoUpdater />
        <router-view />
      </div>
    </div>
  </el-config-provider>
</template>

<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import AutoUpdater from '@/views/update/index.vue'
import { useRouter } from 'vue-router'
import { permission } from '@/api/sys.js'

const currentLocale = computed(() => zhCn)
const router = useRouter()

let idleTimer = null
const IDLE_TIME = 10 * 60 * 1000 // 10 minutes

// 缩放逻辑
function scaleToFit() {
  const wrapper = document.getElementById('scale-wrapper')
  const app = document.getElementById('app')
  if (!wrapper || !app) return

  const scaleX = wrapper.clientWidth / 1366
  const scaleY = wrapper.clientHeight / 768
  const scale = Math.min(scaleX, scaleY)

  app.style.transform = `scale(${scale})`
  app.style.transformOrigin = 'top left'
}

const permissionConfig = () => {
  return permission().then((res) => {
    if (res.code === 1000) return res.result?.data
    else return false
  })
}

// 待机控制
const resetIdleTimer = async () => {
  const p = await permissionConfig()
  if (router.currentRoute.value.path === '/standbyPage' && p) return
  clearTimeout(idleTimer)
  idleTimer = setTimeout(() => {
    router.push('/standbyPage')
  }, IDLE_TIME)
}

// 监听路由：从待机页返回时重置计时
watch(
  () => router.currentRoute.value.path,
  (path) => {
    if (path !== '/standbyPage') {
      resetIdleTimer()
    }
  }
)

onMounted(() => {
  scaleToFit()
  window.addEventListener('resize', scaleToFit)
  window.addEventListener('touchstart', resetIdleTimer, true)
  if (import.meta.env.DEV) {
    window.addEventListener('mousedown', resetIdleTimer, true)
  }
  resetIdleTimer()
})

onUnmounted(() => {
  window.removeEventListener('resize', scaleToFit)
  window.removeEventListener('touchstart', resetIdleTimer, true)
  if (import.meta.env.DEV) {
    window.removeEventListener('mousedown', resetIdleTimer, true)
  }
  clearTimeout(idleTimer)
})
</script>

<style>
body {
  margin: 0;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
#scale-wrapper {
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
}
#app {
  width: 1366px;
  height: 768px;
  position: absolute;
  top: 0;
  left: 0;
}
</style>
