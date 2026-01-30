<template>
  <ReTopBar />
  <div class="contract-complete-box">
    <div class="info-title title-style">
      请再次核对您的{{ type === 1 || !type ? '进场' : '退场' }}资料
    </div>
    <div class="info-cards">
      <div class="tab-scroll-container">
        <div
          ref="tabContainerRef"
          class="tab-scroll-container"
          @mousedown="handleDragStart"
          @touchstart="handleDragStart"
          @mouseup="handleDragEnd"
          @touchend="handleDragEnd"
          @mouseleave="handleDragEnd"
          @mousemove="handleDragMove"
          @touchmove="handleDragMove"
        >
          <div
            v-for="(tab, i) in contractList"
            :key="i"
            :ref="(el) => el && (tabRefs[tab.id] = el)"
            @click="switchTab(tab.id)"
          >
            <div class="card-item pointer" @click="openDetailsDialog(tab.content)">
              <div class="is-status">已签订</div>
              <div class="contract-details">
                <div class="contract-icon labor-contract"></div>
                <div class="contract-name title-style">{{ tab.name }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="type" class="footer-btn">
      <div class="round-button btn pointer" style="margin-right: 96px" @click="toSignContract">
        <img src="../../assets/component/reset-icon@2x.png" style="margin-right: 20px" />
        <div>重 签</div>
      </div>
      <div class="round-button btn pointer" @click="toHome">
        <img src="../../assets/component/select-icon@2x.png" style="margin-right: 20px" />
        <div>完成且退出</div>
      </div>
    </div>
  </div>
  <ContractDialog v-if="contractVisible" ref="contractDialogRef" />
  <ReBottomBar />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import ContractDialog from './components/contract-dialog.vue'

import { useRouter } from 'vue-router'
import { useUserStoreHook } from '../../store/modules/sys.js'
import { useWorkerStore } from '@/store/modules/worker.js'
import {
  contractPrint,
  contractExit,
  contractNo,
  saveOrUpdateContract,
  exitContract,
  getOut,
  exitNo
} from '@/api/user.js'
import { formatChineseDate, parseTime } from '@/utils/index.js'
import { ElMessageBox, ElLoading } from 'element-plus'
import { nextTick, ref, onMounted, reactive } from 'vue'
import { showSuccess, showFail } from '@/components/ReToast/toast.js'

defineOptions({
  name: 'CompleteContract'
})
const router = useRouter()
let worker = reactive({})
const contractList = ref([])
let type = ref(null)
let loading = null

let contractNub = ref('')
let contractExitNub = ref('')
const date = formatChineseDate(new Date())[0]
let contract = ref('')
let contractForm = reactive({
  workerId: '',
  contractNo: '',
  workerSignPath: '',
  workerSignDate: date,
  contractPath: '',
  signDate: date,
  startDate: '2026-01-10',
  endDate: '2027-01-09',
  lineType: '',
  payType: '10',
  rate: 200.0,
  hasVideo: 1,
  jobDate: date,
  corpSignX: 150.5,
  corpSignY: 800.0,
  coopCorpSignX: 300.0,
  coopCorpSignY: 800.0,
  groupLeaderSignX: 450.0,
  groupLeaderSignY: 800.0
})

let exitContractForm = reactive({
  workerId: '',
  exitNo: '',
  workerSignPath: '',
  workerSignDate: date,
  exitPath: '',
  isPayAll: 1,
  laborSignX: 150.5,
  laborSignY: 800.0,
  coopCorpSignX: 300.0,
  coopCorpSignY: 800.0,
  groupLeaderSignX: 450.0,
  groupLeaderSignY: 800.0
})

const contractDialogRef = ref(null)
let contractVisible = ref(false)
const openDetailsDialog = (content) => {
  contractVisible.value = true
  nextTick(() => {
    contractDialogRef.value.openDialog(content)
  })
}
// 存储Tab的DOM引用（用于滚动定位）
const tabRefs = ref({})

// 拖拽相关状态
const tabContainerRef = ref(null) // 滚动容器Ref
const isDragging = ref(false) // 是否正在拖拽
const startX = ref(0) // 拖拽起始X坐标
const startScrollLeft = ref(0) // 拖拽起始滚动位置

// 切换Tab并滚动定位
const switchTab = (tab) => {
  const targetEl = tabRefs.value[tab]
  if (targetEl) {
    targetEl.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center' // 居中显示选中的Tab
    })
  }
}

// 拖拽开始
const handleDragStart = (e) => {
  isDragging.value = true
  // 兼容触屏和鼠标事件
  const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX
  startX.value = clientX
  startScrollLeft.value = tabContainerRef.value.scrollLeft
  // 阻止文本选中（优化体验）
  // e.preventDefault()
}

// 拖拽移动
const handleDragMove = (e) => {
  if (!isDragging.value) return
  const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX
  // 计算横向偏移量（反向：往左拖→滚动条右移，往右拖→滚动条左移）
  const diffX = clientX - startX.value
  tabContainerRef.value.scrollLeft = startScrollLeft.value - diffX
}

// 拖拽结束
const handleDragEnd = () => {
  isDragging.value = false
}
const handleGenerate = (content) => {
  const c = content
  let s = ''
  let r = ''
  let e = ''
  r = c.match(
    /<em class="redTextCss contractNo" style="color: Red;"><span style="font-family: 仿宋_GB2312; font-size: 15px; letter-spacing: 1px; text-wrap-mode: wrap;">.*?<\/span><\/em>/gi
  )
  e = c.match(/<span class="yzt-esign">.*?<\/span>/gi)

  if (r && r.length) {
    const b = type.value === 1 ? contractNub.value : contractExitNub.value
    for (var index = 0; index < r.length; index++) {
      s = c.replace(r[index], `<span class="contractNo">` + b + '</span>')
    }
  }
  if (e && e.length && useWorkerStore().workerSignPath !== '') {
    for (var i = 0; i < e.length; i++) {
      s = c.replace(
        e[i],
        `<span class="yzt-esign"><img style="width:80px;height:30px;" src="${useWorkerStore().workerSignPath}" alt="" />` +
          '</span>'
      )
    }
  }
  return s
}
const getContractNo = () => {
  const g = !type.value || type.value === 1 ? contractNo : exitNo
  return g().then((res) => {
    if (res.code === 1000) {
      if (!type.value || type.value === 1) {
        contractNub.value = res.result?.contractNo
      } else {
        contractExitNub.value = res.result?.exitNo
      }
    }
  })
}
const getContractList = () => {
  const contractFn = !type.value || type.value === 1 ? contractPrint : contractExit
  contractFn({
    id: worker.id
  }).then((res) => {
    if (res.code === 1000) {
      let c = ''
      c = contract.value = handleGenerate(res.result)
      contractList.value.push({
        id: 1,
        name: type.value === 1 ? '双鉴双签合同' : '工资结算单(劳资版)',
        content: c
      })
    }
  })
}
const toSignContract = () => router.replace('/signContract')
const saveOrUpdateContractFn = () => {
  return saveOrUpdateContract({
    ...contractForm,
    workerId: worker.id,
    lineType: type.value === 1 ? '10' : '20',
    contractNo: contractNub.value,
    workerSignPath: useWorkerStore().workerSignPath,
    contractPath: contract.value,
    fingerprint: useWorkerStore().workerFingerPath
  }).then((res) => {
    if (res.code === 1000) {
      ElMessageBox.confirm('确定要进行进场操作吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        loading = ElLoading.service({
          lock: true,
          text: 'Loading',
          background: 'rgba(0, 0, 0, 0.7)'
        })
        showSuccess('进场成功')
        setTimeout(() => {
          loading.close()
          router.replace('/home')
        }, 1000)
      })
    } else {
      showFail(res?.message || '进场失败')
    }
  })
}

const exitSaveOrUpdateContract = () => {
  return exitContract({
    ...exitContractForm,
    workerId: worker.id,
    exitNo: contractExitNub.value,
    workerSignPath: useWorkerStore().workerSignPath,
    exitPath: contract.value,
    fingerprint: useWorkerStore().workerFingerPath
  }).then((res) => {
    if (res.code === 1000) {
      ElMessageBox.confirm('确定要进行退场操作吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        loading = ElLoading.service({
          lock: true,
          text: 'Loading',
          background: 'rgba(0, 0, 0, 0.7)'
        })
        await getOut({
          ...worker,
          endTime: parseTime(new Date(), '{y}-{m}-{d}'),
          enterAndRetreatCondition: 0
        })
          .then((res) => {
            if (res.code === 1000) {
              showSuccess('退场成功')
            } else {
              showFail(res?.message || '退场失败')
            }
          })
          .catch(() => {
            loading.close()
          })
        setTimeout(() => {
          loading.close()
          router.replace('/home')
        }, 1000)
      })
    } else {
      showFail(res?.message || '退场失败')
    }
  })
}

const toHome = async () => {
  if (type.value === 1) {
    await saveOrUpdateContractFn()
  } else {
    await exitSaveOrUpdateContract()
  }
}
onMounted(async () => {
  type.value = useUserStoreHook()?.enterType
  worker = useWorkerStore().worker
  await getContractNo()
  getContractList()
})
</script>
<style lang="scss" scoped>
.contract-complete-box {
  display: flex;
  justify-content: space-evenly;
  flex-direction: column;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .info-cards {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    .card-item {
      touch-action: manipulation; /* 禁用双击缩放，提升点击响应 */
      cursor: pointer;
      width: 287px;
      height: 215px;
      background: url('@/assets/wokerEnter/card-bg2@2x.png') no-repeat no-repeat;
      background-size: 100% 100%;
      .is-status {
        text-align: end;
        margin-right: 20px;
        line-height: 35px;
      }
      .contract-details {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-top: 20px;
        .contract-icon {
          width: 68px;
          height: 67px;
        }
        .labor-contract {
          background: url('@/assets/wokerEnter/Labor-Contract@2x.png') no-repeat no-repeat;
          background-size: 100% 100%;
        }
        .confirma-entry {
          background: url('@/assets/wokerEnter/Confirmation-Entry@2x.png') no-repeat no-repeat;
          background-size: 100% 100%;
        }
        .level-education {
          background: url('@/assets/wokerEnter/level-education@2x.png') no-repeat no-repeat;
          background-size: 100% 100%;
        }
        .contract-name {
          margin-top: 20px;
        }
      }
    }
  }
  .footer-btn {
    display: flex;
  }
  .round-button {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 286px;
    height: 88px;
    border-radius: 55px;
    color: #ffffff;
    font-weight: 500;
    font-size: 23px;
    img {
      width: 33px;
      height: 34px;
    }
  }
}
</style>
<style scoped src="../../style/scroll.css">
/* 滑动容器：横向滚动 + 隐藏滚动条 + 拖拽光标 */
</style>
