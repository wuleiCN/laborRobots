<template>
  <ReTopBar />
  <div class="contract-informa-box">
    <div class="info-cards">
      <div class="card-item-sign" style="margin-right: 60px" @click="openSignDialog(1)">
        <img
          v-if="workerStore.workerSignPath !== ''"
          :src="workerStore.workerSignPath"
          alt=""
          style="width: 100%; height: 100%"
        />
        <div v-if="workerStore.workerSignPath === ''">签字框</div>
      </div>
      <div class="card-fingerprint" @click="toFingerprint">
        <div
          class="card-item-fingerprint"
          :class="workerStore.workerFingerPath !== '' ? 'signImg' : 'signImg2'"
        />
        <div v-if="workerStore.workerFingerPath === ''" class="fingerprint-status">点击录指纹</div>
        <div v-else class="fingerprint-status">已采集指纹</div>
      </div>
    </div>
    <div
      class="round-button btn pointer"
      :class="{ 'shake-horizontal': finished }"
      @click="toCompleteContract"
    >
      <img src="../../assets/component/select-icon@2x.png" style="margin-right: 20px" />
      <div>完成</div>
    </div>
    <div class="bottom-wrap m-b-15">
      <div class="welcome-text title-black scale-out-bl">
        <div class="content-text">{{ text }}</div>
      </div>
      <img class="slide-top" src="@/assets/home/xianxian@2x.png" @click="open = true" />
    </div>
  </div>
  <SignDialog v-if="signVisible" ref="signDialogRef" @save-sign="saveSign" />
  <fingerDialog v-if="fingerVisible" ref="fingerDialogRef" @save-finger="saveFinger" />
  <ReBottomBar />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import SignDialog from './components/sign-dialog.vue'
import fingerDialog from './components/finger-print.vue'
import { useRouter } from 'vue-router'
import { uploadBase64Image, useGirlVoice } from '@/utils/index.js'
import { useWorkerStore } from '../../store/modules/worker.js'
import { showSuccess, showFail } from '@/components/ReToast/toast.js'

import { nextTick, ref, watch } from 'vue'
defineOptions({
  name: 'EntryInformation'
})
const router = useRouter()
const signDialogRef = ref(null)
const { speakWithGirlVoice } = useGirlVoice()
const workerStore = useWorkerStore()
const fingerDialogRef = ref(null)
const finished = ref(false)
const text = ref('')

let signVisible = ref(false)
let fingerVisible = ref(false)
const openSignDialog = () => {
  signVisible.value = true
  nextTick(() => {
    signDialogRef.value.openDialog()
  })
}
const toFingerprint = () => {
  fingerVisible.value = true
  nextTick(() => {
    fingerDialogRef.value.openDialog()
  })
}
const saveSign = async (base64) => {
  const res = await uploadBase64Image(
    base64,
    'http://127.0.0.1:8070/api/oss/upload?category=workerSignPath'
  )
  if (res.code === 1000) {
    workerStore.workerSignPath = res.result
    fingerVisible.value = false
    showSuccess('签名成功')
    speakWithGirlVoice('签名成功,请按指纹授权!')
  }
}
const saveFinger = async (finger) => {
  if (finger !== '') {
    workerStore.workerFingerPath = finger
    showSuccess('录入指纹成功')
    speakWithGirlVoice('指纹授权成功')
  } else {
    showFail('录入指纹失败')
  }
}
const changeFinish = () => {
  finished.value = true
  setTimeout(() => {
    finished.value = false
  }, 400)
}

const toCompleteContract = () => {
  if (workerStore.workerSignPath === '') {
    changeFinish()
    showFail('请先完成签名')
  } else if (workerStore.workerFingerPath === '') {
    changeFinish()
    showFail('请先录入指纹')
  } else {
    router.push('/completeContract')
  }
}
watch(
  () => [workerStore.workerSignPath, workerStore.workerFingerPath],
  (val) => {
    if (val[0] === '') {
      text.value = '请点击签字框签字'
      speakWithGirlVoice('请点击签字框签字')
    } else if (val[1] === '') {
      text.value = '请点击指纹框录指纹'
      speakWithGirlVoice('请点击指纹框录入指纹')
    } else {
      text.value = '您已完成签字指纹录入'
      return
    }
    console.log('val', val)
  },
  { immediate: true }
)
</script>
<style lang="scss" scoped>
.contract-informa-box {
  display: flex;
  justify-content: space-around;
  flex-direction: column;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .info-cards {
    display: flex;
    align-items: center;
    .card-item-sign {
      width: 634px;
      height: 300px;
      text-align: center;
      font-family: Source Han Sans CN;
      font-weight: 500;
      font-size: 150px;
      color: rgba(128, 128, 128, 0.5);
      line-height: 300px;
      background: url('@/assets/wokerEnter/sign-group@2x.png') no-repeat no-repeat;
      background-size: 100% 100%;
    }
    .card-fingerprint {
      display: flex;
      flex-direction: column;
      justify-content: center;
      .card-item-fingerprint {
        width: 284px;
        height: 271px;
      }
      .signImg {
        background: url('@/assets/wokerEnter/fingerprint-bg@2x.png') no-repeat no-repeat;
        background-size: 100% 100%;
      }
      .signImg2 {
        background: url('@/assets/wokerEnter/fingerprint-bg2@2x.png') no-repeat no-repeat;
        background-size: 100% 100%;
      }
      .fingerprint-status {
        text-align: center;
        margin-top: 5px;
        font-weight: 500;
        font-size: 34px;
        color: #383838;
        line-height: 37px;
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
    font-size: 31px;
    img {
      width: 33px;
      height: 34px;
    }
  }
  .bottom-wrap {
    font-size: 23px;
    width: 323px;
    position: absolute;
    bottom: 100px;
    left: 87px;
    .welcome-text {
      width: 290px;
      height: 100px;
      text-align: center;
      background: url('@/assets/wokerEnter/text-label2@2x.png') no-repeat no-repeat;
      background-size: 100% 100%;
      .content-text {
        margin-left: 50%;
        transform: translateX(-50%);
        padding-top: 20px;
        width: 235px;
        text-align: center;
      }
    }
    img {
      width: 93px;
      height: 93px;
    }
  }
}
</style>
