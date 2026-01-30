<!-- @format -->

<template>
  <ReTopBar />
  <div class="centent-box m-0-40">
    <div class="flex-left">
      <div class="bottom-wrap m-b-15">
        <div class="welcome-text title-black m-b-15 scale-out-bl">
          <div class="content-text">请把身份证放入读卡区！</div>
        </div>
        <img class="slide-top" src="@/assets/home/xianxian@2x.png" />
      </div>
    </div>
    <div class="flex-rigth">
      <div class="card-box">
        <div class="card-box-bg"></div>
      </div>
    </div>
  </div>
  <ReBottomBar />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { ElLoading, ElMessageBox } from 'element-plus'
import { useRouter, useRoute } from 'vue-router'
import { ref, onMounted, onUnmounted } from 'vue'
import { useWorkerStore } from '@/store/modules/worker.js'
import { uploadBase64Image, useGirlVoice } from '@/utils/index.js'
import { storeToRefs } from 'pinia'
import { showFail, showSuccess } from '@/components/ReToast/toast.js'
import { detail } from '@/api/user.js'
import { truncateData } from '@/api/device.js'
import { useConfigStoreHook } from '@/store/modules/config.js'
import { useUserStoreHook } from '../../store/modules/sys.js'

defineOptions({
  name: 'WokerEnter'
})
const projectId = localStorage.getItem('projectId')
const configStore = useConfigStoreHook()
const router = useRouter()
const route = useRoute()
const workerStore = useWorkerStore()
const { worker } = storeToRefs(workerStore) // 👈 响应式解构

const category = ref(null)
const type = ref(null)
let timer = ref(null)
let loading = null
const { speakWithGirlVoice } = useGirlVoice()
const getMsg = async () => {
  try {
    const res = await fetch('http://127.0.0.1:8083/?t=' + Date.now())
    const data = await res.json()
    if (data.statusCode === '500') {
      return null
    } else {
      clearInterval(timer.value)
      loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      const {
        name,
        sexDesc,
        nationDesc,
        birthday,
        address,
        IdNum,
        company,
        beginDate,
        endDate,
        photoBase64
      } = data
      worker.value.idCode = IdNum
      worker.value.empName = name
      worker.value.empSex = sexDesc === '男' ? 0 : 1
      worker.value.jobNo = sexDesc
      worker.value.idValiddate =
        beginDate.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3') +
        '-' +
        endDate.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')
      worker.value.dateOfBirth = birthday.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3')
      worker.value.empNation = nationDesc
      worker.value.idAgency = company
      worker.value.idAddress = address
      const photo = 'data:image/png;base64,' + photoBase64
      workerStore.photo = photo
      let t = null
      if (category.value === 'sys') {
        t = await getTruncateData(name, IdNum)
      }
      if (t !== null) return false
      const g = await getDetail(IdNum)
      if (!g) return false
      const result = await uploadBase64Image(
        photo,
        'http://127.0.0.1:8070/api/oss/upload?category=Naticeplace'
      )
      if (result.code === 1000) {
        worker.value.empNaticeplace = result.result
      }
      loading.close()
      router.push({
        path: '/faceRecognition'
      })
    }
  } catch (err) {
    showFail('读卡服务无响应，请重启读卡器程序')
    loading.close()
    console.log('err', err)
  }
}
const getDetail = (idCode) => {
  if (type.value) {
    return detail({
      idCode,
      projectId
    })
      .then((res) => {
        loading.close()
        if (res.code === 1000 && !res?.result) {
          if (type.value === 2) {
            showFail('未查到人员信息')
            return false
          } else {
            return true
          }
        } else if (res.code === 1000 && res?.result) {
          workerStore.RESET_WORKER(res.result)
          if (type.value === 1) {
            const msg =
              res.result.enterAndRetreatCondition === 0
                ? `${res.result.empName}在${res.result.endTime}已退场，是否重新进场？`
                : `${res.result.empName}在${res.result.endTime}已进场，是否重新登记？`
            ElMessageBox.confirm(msg, '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            })
              .then(() => {
                router.push({
                  path: '/faceRecognition'
                })
              })
              .catch(() => {
                router.replace('/home')
              })
          } else if (type.value === 2 && res.result.enterAndRetreatCondition === 0) {
            const msg = `${res.result.empName}在${res.result.endTime}已退场，是否重新退场？`
            ElMessageBox.confirm(msg, '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            })
              .then(() => {
                router.push({
                  path: '/faceRecognition'
                })
              })
              .catch(() => {
                router.replace('/home')
              })
          } else {
            return true
          }
          return false
        } else {
          showFail('查询人员失败')
          return false
        }
      })
      .catch((err) => {
        loading.close()
        showFail(err)
      })
  } else {
    router.push({
      path: '/faceRecognition',
      query: { category: category.value }
    })
    return false
  }
}
const getTruncateData = (realName, idCardNo) => {
  return truncateData({
    realName,
    idCardNo
  }).then((res) => {
    loading.close()
    if (res.code === 1000) {
      configStore.resetState()
      showSuccess('初始化设备成功')
      router.replace('/home')
    } else {
      showFail(res?.message || '初始化设备失败')
    }
    return false
  })
}
const readCard = () => {
  timer.value = setInterval(() => {
    getMsg()
  }, 2000)
}
onUnmounted(() => {
  timer.value && clearInterval(timer.value)
})
onMounted(() => {
  workerStore.resetState()
  category.value = route.query.category
  type.value = useUserStoreHook()?.enterType
  console.log('type.value', type.value)
  speakWithGirlVoice('请把身份证放在读卡区！')
  configStore.resetState()
  readCard()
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
    justify-content: flex-end;
    .bottom-wrap {
      font-size: 23px;
      .welcome-text {
        width: 323px;
        height: 112px;
        text-align: center;
        background: url('@/assets/wokerEnter/text-label@2x.png') no-repeat no-repeat;
        background-size: 100% 100%;
        .content-text {
          margin-left: 50%;
          transform: translateX(-50%);
          padding-top: 25px;
          width: 260px;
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
    .card-box {
      width: 858px;
      height: 515px;
      margin-top: 51px;
      margin-left: 72px;
      background: url('@/assets/wokerEnter/group@2x.png') no-repeat no-repeat;
      background-size: 100% 100%;
      .card-box-bg {
        width: 648px;
        height: 400px;
        margin-left: 50%;
        transform: translate(-50%, 67.5px);
        background: url('@/assets/wokerEnter/ID-card@2x.png') no-repeat no-repeat;
        background-size: 100% 100%;
      }
    }
  }
}
</style>
