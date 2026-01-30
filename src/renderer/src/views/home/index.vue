<!-- @format -->

<template>
  <ReTopBar :pro-name="false" :is-back="false" />
  <div class="centent-box m-0-40">
    <div class="flex-left">
      <div class="top-wrap">
        <div class="title-text m-b-15">{{ displayType === '10' ? '项目' : '企业' }}名称</div>
        <div class="pro-name title-black">{{ projectName }}</div>
      </div>
      <div class="bottom-wrap m-b-15">
        <div class="welcome-text title-black m-b-15 scale-out-bl">
          <div class="content-text">{{ welcomeText }}</div>
        </div>
        <img class="slide-top" src="@/assets/home/xianxian@2x.png" @click="open = true" />
      </div>
    </div>
    <div class="flex-rigth">
      <div class="menu-top title-black">
        <div id="user-info" class="menu-item pointer" @click="toPaths('toUserInfo')">
          <div class="user-info-icon base-icon" />
          <div>个人中心</div>
        </div>
        <div class="menu-item pointer" @click="toPaths('toDevice')">
          <div class="device-set-icon base-icon" />
          <div>设备设置</div>
        </div>
        <div class="menu-item pointer" @click="toSys">
          <div class="sys-set-icon base-icon" />
          <div>系统设置</div>
        </div>
      </div>
      <div class="card-wrap">
        <div
          id="workers-enter"
          class="workers-enter card-item pointer"
          @click="toPaths('workerEnter')"
        >
          <div class="card-item-label">劳务进场</div>
          <div class="card-label-boder"></div>
        </div>
        <div id="exit-settle" class="exit-settle card-item pointer" @click="toPaths('workerExit')">
          <div class="card-item-label">离场结算</div>
          <div class="card-label-boder"></div>
        </div>
        <div id="safety-edu" class="safety-education card-item pointer" @click="toPaths('toEdu')">
          <div class="card-item-label">安全教育</div>
          <div class="card-label-boder"></div>
        </div>
      </div>
    </div>
  </div>
  <el-tour v-model="open">
    <el-tour-step target="#workers-enter" placement="right" title="劳务进场:">
      <div style="color: #383838; font-size: 16px">
        这是工人劳务进场功能，请您准备好身份证和银行卡，刷身份证和人证比对成功后，进行个人信息和工班信息的填写，最后签订进场合同
      </div>
    </el-tour-step>
    <el-tour-step target="#safety-edu" placement="left" title="安全教育:">
      <div style="color: #383838; font-size: 16px">
        工人劳务进场完成后，可以在这里进行安全教育培训，观看安全教育视频后考试
      </div>
    </el-tour-step>
    <el-tour-step target="#exit-settle" placement="left" title="离场结算:">
      <div style="color: #383838; font-size: 16px">
        这是工人劳务退场功能，退场前请先确认工班信息无误，然后签订退场合同
      </div>
    </el-tour-step>
    <el-tour-step target="#user-info" placement="bottom" title="个人信息:">
      <div style="color: #383838; font-size: 16px">
        工人进场完成后，可以在这里查看工人的工班信息、劳动合同、安全教育培训以及考试成绩
      </div>
    </el-tour-step>
  </el-tour>
  <ReBottomBar :is-time="false" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { resetAllStoresWithPersist } from '@/utils/storeCleaner.js'
import { useGirlVoice } from '@/utils/index.js'
import { useUserStore } from '../../store/modules/sys.js'
import { showFail } from '@/components/ReToast/toast.js'
import { detail } from '@/api/device.js'
import { ElLoading, ElMessageBox } from 'element-plus'

defineOptions({
  name: 'Home'
})
const router = useRouter()

const projectName = ref('')
const userStore = useUserStore()
let sysId = ref('')
let loading = null
let hasAnnouncedUnconfigured = false // 标记是否已播报“未配置”
let displayType = ref('10')

let welcomeText = ref('你好,我是饷饷,欢迎使用劳务智能一体机！')
let timer = ref(null)
const open = ref(false)
const { speakWithGirlVoice } = useGirlVoice()
const toPaths = (e) => {
  if (sysId.value && sysId.value !== '') {
    switch (e) {
      case 'workerEnter':
        workerEnter()
        break
      case 'workerExit':
        workerExit()
        break
      case 'toEdu':
        toEdu()
        break
      case 'toUserInfo':
        toUserInfo()
        break
      case 'toDevice':
        toDevice()
        break
      default:
        break
    }
  } else {
    showFail('请先进行系统配置')
  }
}
const workerEnter = () => {
  userStore.enterType = 1
  router.push('/workerEnter')
}
const workerExit = () => {
  userStore.enterType = 2
  router.push('/workerEnter')
}
const toEdu = () => {
  router.push({
    path: '/safetyEducation',
    query: { category: 'edu' }
  })
}
const toUserInfo = () => {
  router.push({
    path: '/userInfo',
    query: { category: 'user' }
  })
}
const toDevice = () => {
  router.push({
    path: '/passWord',
    query: { category: 'device' }
  })
}
const toSys = () => {
  router.push({
    path: '/passWord',
    query: { category: 'sys' }
  })
}
const deviceDetail = async (retryCount = 0) => {
  // 第一次调用时显示 loading
  if (retryCount === 0) {
    loading = ElLoading.service({
      lock: true,
      text: '正在连接设备服务...',
      background: 'rgba(0, 0, 0, 0.7)'
    })
    hasAnnouncedUnconfigured = false
  }

  // 最多重试 6 次（约 30 秒），防止无限等待
  if (retryCount >= 6) {
    loading?.close()
    projectName.value = '设备服务未就绪'
    showFail('设备服务未启动，请检查本地服务是否运行')
    return false
  }

  try {
    const res = await detail()

    // ✅ 场景 1：请求成功，但 result 为空 → 设备未配置
    if (res.code === 1000 && !res?.result) {
      loading?.close()
      projectName.value = '未命名项目'
      if (!hasAnnouncedUnconfigured) {
        speakWithGirlVoice('请先进行系统配置')
        hasAnnouncedUnconfigured = true
      }

      ElMessageBox.confirm('设备尚未配置，请前往【系统设置】完成初始化。', '提示', {
        confirmButtonText: '去配置',
        type: 'warning'
      })
        .then(() => {
          router.push({ path: '/passWord', query: { category: 'sys' } })
        })
        .catch(() => {
          // 用户点击遮罩层关闭，可选处理
        })

      return false
    }

    // ✅ 场景 2：请求成功且有 result → 配置已存在
    if (res.code === 1000 && res?.result) {
      loading?.close()

      sysId.value = res.result.id
      displayType.value = res.result.displayType
      return true
    }

    // ❌ 其他情况（如 code !== 1000）视为服务未就绪，继续重试
    throw new Error('Service not ready or invalid response')
  } catch (error) {
    console.warn(`设备连接失败， ${1000 + retryCount * 500}ms 后重试...`, error)

    // ❌ 失败时不关闭 loading，继续重试
    await new Promise((r) => setTimeout(r, 1000 + retryCount * 500))
    return deviceDetail(retryCount + 1)
  }
}
onMounted(async () => {
  speakWithGirlVoice(welcomeText.value)
  await deviceDetail()
  projectName.value = localStorage.getItem('projectName') || '请先进行系统配置'
  resetAllStoresWithPersist()
  userStore.enterType = null
  timer.value = setTimeout(() => {
    welcomeText.value = '嗨！需要帮助吗？点击响响看看!'
    speakWithGirlVoice(welcomeText.value)
  }, 6000)
})
onUnmounted(() => {
  clearTimeout(timer.value)
})
</script>
<style lang="scss" scoped>
.centent-box {
  display: flex;
  flex-direction: row;
  height: 583px;
  .flex-left {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .top-wrap {
      font-size: 23px;
      .title-text {
        color: #ff8d1a;
      }
      .pro-name {
        width: 276px;
        height: 90px;
        line-height: 34px;
      }
    }
    .bottom-wrap {
      font-size: 23px;
      width: 323px;
      .welcome-text {
        width: 323px;
        height: 146px;
        text-align: center;
        background: url('@/assets/home/label-box@2x.png') no-repeat no-repeat;
        background-size: 100% 100%;
        .content-text {
          margin-left: 50%;
          transform: translateX(-50%);
          padding-top: 25px;
          width: 228px;
          text-align: center;
        }
      }
      img {
        width: 93px;
        height: 93px;
      }
    }
  }
  .flex-rigth {
    width: 930px;
    padding-left: 35px;
    .menu-top {
      display: flex;
      justify-content: space-around;
      .menu-item {
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 23.02px;
        width: 260px;
        height: 88px;
        text-align: center;
        border-radius: 50px;
        border: 2px solid #fff8f2;
        background: linear-gradient(to bottom, #ffffff, #fff8f2, #fcefde);
        .user-info-icon {
          background: url('@/assets/home/user-icon@2x.png') no-repeat no-repeat;
        }
        .device-set-icon {
          background: url('@/assets/home/devive-icon@2x.png') no-repeat no-repeat;
        }
        .sys-set-icon {
          background: url('@/assets/home/sys-icon@2x.png') no-repeat no-repeat;
        }
        .base-icon {
          width: 40px;
          height: 44px;
          margin-right: 10px;
          background-size: 100% 100%;
        }
      }
    }
    .card-wrap {
      display: flex;
      .card-item {
        width: 310px;
        height: 440px;
        font-size: 32px;
        margin-top: 40px;
        background-size: 100% 100% !important;
      }
      .card-item-label {
        margin-top: 33px;
        margin-left: 60px;
        color: #ffffff;
      }
      .workers-enter {
        background: url('@/assets/home/group1@2x.png') no-repeat no-repeat;
      }
      .exit-settle {
        background: url('@/assets/home/group2@2x.png') no-repeat no-repeat;
      }
      .safety-education {
        background: url('@/assets/home/group3@2x.png') no-repeat no-repeat;
      }
      .card-label-boder {
        width: 42px;
        height: 10px;
        margin-left: 60px;
        margin-top: 10px;
        border-radius: 15px;
        background: #fff;
      }
    }
  }
}
</style>
