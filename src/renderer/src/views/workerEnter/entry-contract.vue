<!-- @format -->

<template>
  <ReTopBar :is-back="false" :is-home="true" />
  <div class="contract-informa-box">
    <div class="info-title title-style">请签订您的{{ type === 1 ? '进场' : '退场' }}资料</div>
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
              <div class="is-status">未签订</div>
              <div class="contract-details">
                <div class="contract-icon labor-contract"></div>
                <div class="contract-name title-style">{{ tab.name }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="round-button btn pointer" @click="toSignContract">
      <img src="../../assets/component/edit-icon@2x.png" style="margin-right: 20px" />
      <div>批量签订</div>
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
import { contractPrint, contractExit, contractNo } from '@/api/user.js'
import { useGirlVoice } from '@/utils/index.js'

import { nextTick, ref, reactive, onMounted } from 'vue'
defineOptions({
  name: 'EntryInformation'
})
const router = useRouter()
let type = ref(null)
const { speakWithGirlVoice } = useGirlVoice()
let worker = reactive({})
const contractList = ref([])
let contractNub = ref('')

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
  // e.preventDefault()
}

// 拖拽移动
const handleDragMove = (e) => {
  if (!isDragging.value) return
  const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX
  // 计算横向偏移量（反向：往左拖→滚动条右移，往右拖→滚动条左移）
  const diffX = clientX - startX.value
  // tabContainerRef.value.scrollLeft = startScrollLeft.value - diffX
  // 只有移动超过一定阈值（比如 5px），才认为是拖拽
  if (diffX > 5) {
    isDragging.value = true
    e.preventDefault() // ✅ 此时可以 preventDefault（避免滚动/缩放）
    tabContainerRef.value.scrollLeft = startScrollLeft.value - (clientX - startX.value)
  }
}

// 拖拽结束
const handleDragEnd = () => {
  isDragging.value = false
}
const getContractList = () => {
  const contract = type.value === 1 ? contractPrint : contractExit
  contract({
    id: worker.id
  }).then((res) => {
    if (res.code === 1000) {
      const c = handleGenerate(res.result)
      contractList.value.push({
        id: 1,
        name: type.value === 1 ? '双鉴双签合同' : '工资结算单(劳资版)',
        content: c
      })
    }
  })
}
const getContractNo = () => {
  return contractNo().then((res) => {
    if (res.code === 1000) {
      contractNub.value = res.result?.contractNo
    }
  })
}
const handleGenerate = (content) => {
  const c = content
  let s = ''
  let r = ''
  r = c.match(
    /<em class="redTextCss contractNo" style="color: Red;"><span style="font-family: 仿宋_GB2312; font-size: 15px; letter-spacing: 1px; text-wrap-mode: wrap;">.*?<\/span><\/em>/gi
  )

  if (r && r.length) {
    for (var index = 0; index < r.length; index++) {
      s = c.replace(r[index], `<span class="contractNo">` + contractNub.value + '</span>')
    }
    console.log('s', s)
  }
  return s
}
const toSignContract = () => router.push('/signContract')

onMounted(async () => {
  type.value = useUserStoreHook()?.enterType
  worker = useWorkerStore().worker
  if (type.value && type.value === 1) {
    speakWithGirlVoice('请阅读相关进场资料以及合同，如没问题，请点击签订按钮!')
  } else {
    speakWithGirlVoice('请阅读相关退场场资料，如没问题，请点击签订按钮!')
  }
  await getContractNo()
  getContractList()
})
</script>
<style lang="scss" scoped>
.contract-informa-box {
  display: flex;
  justify-content: space-evenly;
  flex-direction: column;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .info-title {
  }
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
      background: url('@/assets/wokerEnter/card-bg@2x.png') no-repeat no-repeat;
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
