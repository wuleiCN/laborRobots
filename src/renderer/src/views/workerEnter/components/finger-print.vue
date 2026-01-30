<template>
  <div class="finger-dialog-div">
    <el-dialog
      v-model="fingerDialogVisible"
      custom-class="finger-dialog"
      width="600"
      align-center
      center
      :append-to-body="false"
      :show-close="finger !== '' || count === 0"
    >
      <div class="finger-wrap">
        <div v-if="fingerStatus && finger === ''">请录入指纹</div>
        <div v-if="!fingerStatus && finger === ''">获取中</div>
        <img v-if="finger !== ''" :src="finger" />
      </div>
      <div v-if="finger === ''" class="downCount">(倒计时: {{ count }})</div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { getFingerprintImg } from '@/api/user.js'
import { showFail } from '@/components/ReToast/toast.js'

defineOptions({
  name: 'FingerPrint'
})

let finger = ref('')
let count = ref(15)
let timerId = ref(null)
const fingerDialogVisible = ref(false)
const emit = defineEmits(['saveFinger'])

// 基础倒计时逻辑
const basicCountdown = () => {
  if (timerId.value) {
    clearInterval(timerId.value)
    timerId.value = null
  }
  timerId.value = setInterval(() => {
    count.value--
    if (count.value <= 0) {
      clearInterval(timerId.value)
      fingerDialogVisible.value = false
      console.log('⏰ 倒计时结束！')
    }
  }, 1000)
}
const openDialog = () => {
  count.value = 15
  if (timerId.value) {
    clearInterval(timerId.value)
    timerId.value = null
  }
  fingerDialogVisible.value = true
  basicCountdown()
  getFingerprintImg().then((res) => {
    if (res.code === 1000) {
      finger.value = res.result
      emit('saveFinger', finger.value)
    } else {
      count.value = 0
      showFail(res.message)
    }
  })
}
onUnmounted(() => {
  clearInterval(timerId.value)
})
defineExpose({
  openDialog
})
</script>
<style lang="scss" scoped>
.finger-dialog-div {
  .finger-wrap {
    height: 350px;
    display: flex;
    justify-content: center;
    font-size: 145px;
    align-items: center;
  }
  .downCount {
    text-align: center;
    font-size: 24px;
    color: #e6a23c;
  }
}
</style>
