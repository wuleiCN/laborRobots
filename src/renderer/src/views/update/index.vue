<!-- Sys.vue 或专门的 Update.vue -->
<template>
  <div>
    <!-- <div v-if="updateStatus === 'idle'">
      <el-button @click="checkUpdate">检查更新</el-button>
    </div>

    <div v-else-if="updateStatus === 'checking'">正在检查更新...</div>

    <div v-else-if="updateStatus === 'available'">
      <p>发现新版本：{{ newVersion }}</p>
      <p>{{ releaseNotes }}</p>
      <el-button type="primary" @click="downloadUpdate">立即下载</el-button>
    </div>

    <div v-else-if="updateStatus === 'downloading'">
      下载中：{{ progressPercent }}%
      <el-progress :percentage="progressPercent" />
    </div>

    <div v-else-if="updateStatus === 'ready'">
      <el-button type="success" @click="quitAndInstall">立即重启并更新</el-button>
    </div>

    <div v-else-if="updateStatus === 'latest'">当前已是最新版本！</div> -->
  </div>
</template>
<script setup>
// 在 Vue 组件中
import { ref, onMounted, onUnmounted } from 'vue'

const updateStatus = ref(null)
const updateInfo = ref(null)
const downloadProgress = ref(0)

onMounted(() => {
  // 监听来自主进程的更新消息
  window.electron.on('update-message', (event, { type, data }) => {
    switch (type) {
      case 'available':
        updateStatus.value = 'available'
        updateInfo.value = data
        // 可以在这里显示一个模态框提示用户有新版本
        break
      case 'download-progress':
        updateStatus.value = 'downloading'
        downloadProgress.value = data.percent
        break
      case 'update-downloaded':
        updateStatus.value = 'downloaded'
        // 提示用户重启应用以完成更新
        if (confirm('新版本已下载完成，是否立即重启应用进行安装？')) {
          window.electron.invoke('update-quit-and-install')
        }
        break
      case 'error':
        console.error('更新失败:', data)
        // 可以给一个轻量级的错误提示
        break
    }
  })
})

onUnmounted(() => {
  window.electron.removeAllListeners('update-message')
})

// 触发下载更新的方法
const startDownloadUpdate = () => {
  window.electron.invoke('update-download')
}
</script>
