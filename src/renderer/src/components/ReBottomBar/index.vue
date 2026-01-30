<template>
  <div class="bottomBar-box">
    <div class="f-a-center">
      <div v-if="props.isTime" class="count-down">
        <img src="@/assets/component/time-icon@2x.png" />
        <span class="title-grey">操作倒计时：{{ countValue }}秒</span>
      </div>
    </div>
    <div class="f-a-center">
      <div v-if="props.isConsult" class="technical-consult">
        <img src="@/assets/component/phone-icon@2x.png" />
        <span class="title-grey">技术咨询客服： 0755-82571100</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="js">
import { ref, onMounted, onBeforeUnmount, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

defineOptions({
  name: 'BottomBar'
})
const router = useRouter()

const props = defineProps({
  isTime: {
    type: Boolean,
    required: false,
    default: true
  },
  isConsult: {
    type: Boolean,
    required: false,
    default: true
  }
})

// 倒计时数值
const countValue = ref(360)
// 定时器ID
const timerId = ref(0)
// 暂停状态标记
const isPaused = ref(false)

onMounted(() => {
  clearExistingTimer()
  props.isTime && basicCountdown()
})

onBeforeUnmount(() => {
  clearExistingTimer()
})

onUnmounted(() => {
  clearExistingTimer()
  console.log('组件卸载，定时器已清理')
})

// 清理现有定时器
const clearExistingTimer = () => {
  if (timerId.value) {
    clearInterval(timerId.value)
    timerId.value = 0
    console.log('定时器已清理')
  }
}

// 基础倒计时逻辑
const basicCountdown = () => {
  clearExistingTimer()

  timerId.value = setInterval(() => {
    if (isPaused.value) return

    countValue.value--
    if (countValue.value <= 0) {
      clearExistingTimer()
      router.replace('/home')
      console.log('⏰ 倒计时结束！')
    }
  }, 1000)
}

// 暂停倒计时（暴露给父组件）
const pauseCountdown = () => {
  if (!isPaused.value && timerId.value) {
    isPaused.value = true
    console.log('倒计时已暂停，当前剩余：', countValue.value, '秒')
  }
}

// 恢复倒计时（暴露给父组件）
const resumeCountdown = () => {
  if (isPaused.value && props.isTime && countValue.value > 0) {
    isPaused.value = false
    console.log('倒计时已恢复，当前剩余：', countValue.value, '秒')
    basicCountdown()
  }
}

// 核心：暴露方法给父组件
defineExpose({
  pauseCountdown, // 暂停方法
  resumeCountdown // 恢复方法
})
</script>

<style lang="scss" scoped>
.bottomBar-box {
  position: fixed;
  bottom: 0;
  width: 100%;
  height: 89px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 23px;
  border: 2px solid #fff;
  background: linear-gradient(to right, #ffffff, #ffefe4, #ffecdf);
  border-top-left-radius: 50px;
  border-top-right-radius: 50px;

  .count-down {
    margin-left: 50px;
    display: flex;
    align-items: center;
    gap: 15px;
  }

  .technical-consult {
    margin-right: 50px;
    display: flex;
    align-items: center;
  }

  img {
    width: 40px;
    height: 40px;
    margin-right: 20px;
  }

  .count-control-btn {
    padding: 8px 16px;
    border: none;
    border-radius: 20px;
    background-color: #ff7d45;
    color: white;
    font-size: 20px;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background-color: #ff6a2e;
    }

    &:active {
      background-color: #e85a1f;
    }
  }
}

.f-a-center {
  display: flex;
  align-items: center;
}
</style>
