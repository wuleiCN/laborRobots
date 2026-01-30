<!-- @format -->

<template>
  <ReTopBar />
  <div class="sys-set-box">
    <div class="sys-set-box-left">
      <div class="sys-box-wrap">
        <img src="../../assets/component/serial-number@2x.png" alt="" />
        <div class="wrap-item">序列号：{{ sysFormData.serialNumber }}</div>
      </div>
      <div class="sys-box-wrap">
        <img src="../../assets/component/server-address@2x.png" alt="" />
        <div class="wrap-item" @click="openKeyBoard('serverAddress')">
          服务器地址：{{ sysFormData.serverAddress }}
        </div>
      </div>
      <div class="sys-box-wrap">
        <img src="../../assets/component/secret-icon@2x.png" alt="" />
        <div class="wrap-item" @click="openKeyBoard('appid')">APPID：{{ sysFormData.appid }}</div>
      </div>
      <div class="sys-box-wrap">
        <img src="../../assets/component/version-icon@2x.png" alt="" />
        <div class="connect-internet">
          通信测试：<span :style="{ color: connectInternet ? '#39B54A' : '#FF5F60' }">{{
            connectInternet ? '联网成功' : '断开连接'
          }}</span>
          <el-button
            type="danger"
            round
            style="margin-left: 40px; margin-bottom: 5px"
            @click="toIDCard"
            >初始化设备</el-button
          >
        </div>
      </div>
    </div>
    <div class="sys-set-box-right">
      <div class="sys-box-wrap">
        <div class="wrap-item" @click="openKeyBoard('ipAddress')">
          IP地址：{{ sysFormData.ipAddress }}
        </div>
      </div>
      <div class="sys-box-wrap">
        <div class="wrap-item" @click="openKeyBoard('port')">端口号：{{ sysFormData.port }}</div>
      </div>
      <div class="sys-box-wrap">
        <div class="wrap-item single-line-ellipsis">appsecret：{{ sysFormData.appsecret }}</div>
      </div>
      <div class="sys-box-wrap version-wrap">
        <div style="padding-left: 15px">版本号：{{ sysFormData.version }}（已是最新版本）</div>
        <img class="update-img" src="../../assets/component/update-icon@2x.png" alt="" />
      </div>
    </div>
  </div>
  <div
    class="round-button btn pointer user"
    :class="{ 'shake-horizontal': finished }"
    @click="saveOrUpdateFn"
  >
    <img src="../../assets/component/select-icon@2x.png" />
    <div>完成且退出</div>
  </div>
  <ReKeyBoard
    v-if="isKeyBoard"
    ref="keyboardRef"
    v-model="sysFormData[keyboardClass]"
    :keyboard-class="keyboardClass"
    @on-change="onChange"
    @on-close="onClose"
  />
  <ReBottomBar />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import ReKeyBoard from '../../components/ReKeyBoard/index.vue'
import { useRouter } from 'vue-router'
import { getSecretKey, saveOrUpdate, detail } from '@/api/device.js'
import { validate } from '@/utils/validate.js'
import { ElMessageBox } from 'element-plus'
import { useWorkerStore } from '../../store/modules/worker.js'
import { useConfigStoreHook } from '../../store/modules/config.js'
import { showSuccess, showFail } from '@/components/ReToast/toast.js'

import { ref, onMounted, reactive, onUnmounted } from 'vue'
defineOptions({
  name: 'Sys'
})
const router = useRouter()
const configStore = useConfigStoreHook()
const keyboardClass = ref('simple-keyboard')
const isKeyBoard = ref(false)
const finished = ref(false)

let sysFormData = reactive({
  id: null,
  serialNumber: 'sn123',
  serverAddress: '',
  appid: '',
  ipAddress: '',
  port: '8080',
  appsecret: '',
  version: '1.1.0'
})
const rules = {
  serialNumber: [{ required: true, message: '序列号不能为空' }],
  serverAddress: [{ required: true, message: '请填写服务器地址' }],
  appid: [{ required: true, message: '请输入appid' }],
  ipAddress: [{ required: true, message: '请输入IP地址' }],
  port: [{ required: true, message: '请填写端口号' }],
  appsecret: [{ required: true, message: '请输入appsecret' }]
}
const connectInternet = ref(navigator.onLine)
const onChange = (c) => {
  sysFormData[keyboardClass.value] = c
  console.log(c)
}
const onClose = async () => {
  isKeyBoard.value = false
  if (keyboardClass.value === 'appid') {
    getSecretKeyFn()
  }
}
const openKeyBoard = (e) => {
  keyboardClass.value = e
  isKeyBoard.value = true
}
const updateOnlineStatus = () => {
  connectInternet.value = navigator.onLine
}

const deviceDetail = () => {
  return detail().then((res) => {
    if (res.code === 1000 && res.result) {
      Object.assign(sysFormData, res?.result)
      configStore.sysData = res?.result
    }
  })
}
const saveOrUpdateFn = () => {
  if (validate(sysFormData, rules)) {
    ElMessageBox.confirm('确定修改系统配置吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      saveOrUpdate({
        ...sysFormData
      }).then((res) => {
        if (res.code === 1000) {
          useWorkerStore().worker.projectName = res.result?.projectName
          useWorkerStore().worker.projectId = res.result?.id
          localStorage.setItem('projectName', res.result?.projectName)
          localStorage.setItem('projectId', res.result?.id)
          showSuccess('修改配置成功')
          deviceDetail()
          router.push('/home')
        } else {
          showFail(res?.message || '修改配置失败')
        }
      })
    })
  } else {
    finished.value = true
    setTimeout(() => {
      finished.value = false
    }, 400)
  }
}
const getSecretKeyFn = () => {
  getSecretKey({
    serialNumber: sysFormData.serialNumber,
    appid: sysFormData.appid
  }).then((res) => {
    if (res.code === 1000) {
      sysFormData.appsecret = res.result.appsecret
    } else {
      showFail(res?.message || '获取失败')
    }
  })
}
onMounted(async () => {
  await deviceDetail()
  window.addEventListener('online', () => {
    console.log('网络已连接')
    connectInternet.value = true
    // 执行网络连接后的操作
  })
  window.addEventListener('offline', () => {
    console.log('网络已断开')
    connectInternet.value = false
    // 执行网络断开后的操作
  })
})
const toIDCard = () => {
  ElMessageBox.confirm('重置设备会清除所以数据，是否继续？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    router.push({
      path: '/workerEnter',
      query: { category: 'sys' }
    })
  })
}
onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
})
</script>
<style lang="scss" scoped>
.sys-set-box {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background-color: #ffffff;
  font-weight: bold;
  font-size: 23px;
  color: #808080;
  padding-left: 119px;
  .sys-set-box-left {
    height: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    img {
      width: 76px;
      height: 76px;
      margin-right: 32px;
    }
  }
  .wrap-item {
    width: 360px;
    height: 46px;
    background: #f2f2f2;
    padding-left: 15px;
  }
  .sys-box-wrap {
    display: flex;
    align-items: center;
    height: 76px;
    line-height: 46px;
  }
  .connect-internet {
    padding-left: 15px;
  }
  .sys-set-box-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: space-evenly;
    .update-img {
      width: 32px;
      height: 32px;
    }
    .version-wrap {
      display: flex;
    }
  }
}
.round-button {
  position: fixed;
  z-index: 1001;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 64px;
  border-radius: 50px;
  color: #ffffff;
  font-weight: 500;
  font-size: 23px;
  img {
    width: 30px;
    height: 27px;
    margin-right: 10px;
  }
}
.user {
  bottom: 10px;
  right: 42%;
}
</style>
