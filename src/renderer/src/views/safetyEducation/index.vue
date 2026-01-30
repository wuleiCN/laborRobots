<template>
  <ReTopBar />
  <div class="education-box">
    <div class="tab-scroll-box">
      <div class="tab-scroll-container">
        <div
          ref="tabContainerRef"
          class="tab-scroll-container"
          :style="{ cursor: isDragging ? 'grabbing' : 'grab' }"
          @mousedown="handleDragStart"
          @touchstart="handleDragStart"
          @mouseup="handleDragEnd"
          @touchend="handleDragEnd"
          @mouseleave="handleDragEnd"
          @mousemove="handleDragMove"
          @touchmove="handleDragMove"
        >
          <div
            v-for="tab in tabList"
            :key="tab"
            :ref="(el) => el && (tabRefs[tab] = el)"
            :class="['tab-item', activeTab === tab ? 'tab-active' : '']"
            @mousedown.stop="handleTabDown(tab)"
            @touchstart.stop="handleTabDown(tab)"
            @click="switchTab(tab)"
          >
            {{ tab }}
          </div>
        </div>
      </div>
      <div class="tab-scroll-bg">
        <div class="tab-ponit"></div>
        <div class="tab-line"></div>
      </div>
    </div>
    <div class="education-containe">
      <div
        v-for="(v, i) in videoDataList"
        :key="i"
        class="edu-video-item pointer"
        @click="toPlayPage(v)"
      >
        <img class="edu-video-url" :src="v.coverImg" />
        <img class="play-icon" src="../../assets/safetyEducation/play-icon@2x.png" />
        <div class="edu-video-text">{{ v.name }}</div>
      </div>
    </div>
  </div>
  <div class="round-button btn pointer previous" @click="previousRow">
    <img src="../../assets/component/previous-icon@2x.png" />
    <div>上一页</div>
  </div>
  <div class="round-button btn pointer next" @click="nextRow">
    <img src="../../assets/wokerEnter/next-btn@2x.png" />
    <div>下一页</div>
  </div>
  <ReBottomBar :is-consult="false" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { videoList } from '@/api/edu.js'
import { showSuccess } from '@/components/ReToast/toast.js'

defineOptions({
  name: 'WorkInformation'
})
const router = useRouter()

// Tab列表（可根据需求扩展）
const tabList = ref([
  '岗前教育',
  '工种培训',
  '党建培训',
  '施工安全',
  '技能考核',
  '合规学习',
  '应急演练',
  '职业素养' // 增加更多项，更易测试拖拽
])
const videoDataList = ref([])
let page = ref(1)
let rows = ref(4)

const projectId = localStorage.getItem('projectId')

// 当前激活的Tab
const activeTab = ref(tabList.value[0])

// 存储Tab的DOM引用（用于滚动定位）
const tabRefs = ref({})

// 拖拽相关状态
const tabContainerRef = ref(null) // 滚动容器Ref
const isDragging = ref(false) // 是否正在拖拽
const isDragAction = ref(false) // 是否判定为拖拽行为（核心标记）
const startX = ref(0) // 拖拽起始X坐标
const startScrollLeft = ref(0) // 拖拽起始滚动位置

// 切换Tab并滚动定位
const switchTab = (tab) => {
  activeTab.value = tab
  const targetEl = tabRefs.value[tab]
  if (targetEl) {
    targetEl.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center' // 居中显示选中的Tab
    })
  }
}

// 处理Tab项按下（仅标记初始状态，不阻止冒泡）
const handleTabDown = () => {
  isDragAction.value = false // 初始标记为“非拖拽”
  // 同步起始坐标到容器的拖拽状态（避免坐标不一致）
  const e = event // 获取原生事件对象
  const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX
  startX.value = clientX
  startScrollLeft.value = tabContainerRef.value?.scrollLeft || 0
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

const getVideoList = () => {
  videoList({
    projectId,
    page: page.value,
    rows: rows.value,
    type: '1'
  }).then((res) => {
    if (res.code === 1000 && res.result?.records) {
      const data = res.result.records
      videoDataList.value = data
    } else {
      showSuccess(res?.message || '操作失败')
    }
  })
}
const toPlayPage = (e) => {
  router.push({
    path: '/playPage',
    query: e
  })
}
const previousRow = () => {
  page.value > 1 && page.value--
  getVideoList()
}
const nextRow = () => {
  page.value++
  getVideoList()
}
onMounted(() => {
  getVideoList()
})
</script>
<style lang="scss" scoped>
.education-box {
  position: relative;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .education-containe {
    display: flex;
    justify-content: space-around;
    margin-top: 25px;
    .edu-video-item {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      width: 245px;
      height: 327px;
      background-color: #ffd9c5;
      border: 2px solid #ffb308;
      border-radius: 25px;
      .edu-video-text {
        position: absolute;
        bottom: 0px;
        font-size: 21px;
        background: linear-gradient(to bottom, #ffbf01, #ffac0b, #ff9c13);
        width: 155px;
        text-align: center;
        border-top-left-radius: 20px;
        border-top-right-radius: 20px;
        z-index: 10;
      }
      .edu-video-url {
        position: absolute;
        width: 100%;
        height: 100%;
        z-index: 1;
      }
      .play-icon {
        position: absolute;
        z-index: 10;
        width: 78px;
        height: 77px;
      }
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
.previous {
  bottom: 10px;
  right: 463px;
}
.next {
  bottom: 10px;
  right: 163px;
}
</style>
<style scoped src="../../style/scroll.css">
/* 滑动容器：横向滚动 + 隐藏滚动条 + 拖拽光标 */
</style>
