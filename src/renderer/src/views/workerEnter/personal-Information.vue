<template>
  <ReTopBar :is-back="false" :is-home="true" />
  <div class="personal-info-box">
    <div class="info-text">
      <div class="profile-picture">
        <img :src="workerInfo?.faceUrl" />
        <img :src="workerInfo?.empNaticeplace" class="m-0-60" />
        <div class="base-text f-c-j-center">
          <div>姓名： {{ workerInfo.empName }}</div>
          <div>性别： {{ workerInfo.jobNo }}</div>
          <div>民族： {{ workerInfo.empNation }}</div>
        </div>
      </div>
      <div class="info-text--default f-c-j-center base-text">
        <div>
          身份证号：<span class="m-l-30">{{ workerInfo.idCode }}</span>
        </div>
        <div>
          出生日期：<span class="m-l-30">{{ workerInfo.dateOfBirth }}</span>
        </div>
        <div>
          签发机关：<span class="m-l-30">{{ workerInfo.idAgency }}</span>
        </div>
        <div>
          有效期限：<span class="m-l-30">{{ workerInfo.idValiddate }}</span>
        </div>
        <div>
          银行卡号：<span class="m-l-30 text-bg">{{
            workerInfo?.empCardnum || '请将银行卡放入感应区'
          }}</span>
          <el-button
            type="warning"
            style="margin-left: 15px; margin-bottom: 5px"
            @click="startAutoRead"
            >{{ status === 'polling' ? '读取中...' : '重新获取' }}</el-button
          >
        </div>
        <div>
          开户银行：<span class="m-l-30 text-bg">{{
            workerInfo?.empBankname || '请将银行卡放入感应区'
          }}</span>
        </div>
        <div>
          手机号码：<span class="m-l-30 text-bg" @click="openKeyBoard">{{
            workerInfo.empPhon || '请输入手机号码'
          }}</span>
        </div>
      </div>
    </div>
    <el-divider direction="vertical" border-style="dashed" />
    <div class="info-img">
      <div class="info-img-font">
        <div ref="cardFontRef" class="card-font">
          <div v-if="!workerInfo.id">
            <img src="../../assets/wokerEnter/card-font.jpg" alt="" srcset="" />
            <div class="card-info-font">
              <div class="id-card-name card-style">{{ workerInfo.empName }}</div>
              <div class="id-card-gender card-style">{{ workerInfo.jobNo }}</div>
              <div class="id-card-ethnicity card-style">{{ workerInfo.empNation }}</div>
              <div class="id-card-year card-style">{{ workerInfo.year }}</div>
              <div class="id-card-mouth card-style">{{ workerInfo.mouth }}</div>
              <div class="id-card-day card-style">{{ workerInfo.day }}</div>
              <div class="id-card-address card-style">{{ workerInfo.idAddress }}</div>
              <div class="id-card-number card-style">{{ workerInfo.idCode }}</div>
              <div class="id-card-photo card-style">
                <img v-if="naticeFace !== ''" :src="naticeFace" alt="照片" />
              </div>
            </div>
          </div>
          <img v-else :src="workerInfo.idphotoScan" />
        </div>
        <div class="info-img-text">身份证正面</div>
      </div>
      <div class="info-img-back">
        <div ref="cardBackRef" class="card-back">
          <div v-if="!workerInfo.id">
            <img src="../../assets/wokerEnter/card-back.png" alt="" srcset="" />
            <div class="card-info-back">
              <div class="id-card-idAgency card-style">{{ workerInfo.idAgency }}</div>
              <div class="id-card-idValiddate card-style">{{ workerInfo.idValiddate }}</div>
            </div>
          </div>
          <img v-else :src="workerInfo.idphotoScan2" />
        </div>
        <div class="info-img-text">身份证反面</div>
      </div>
    </div>
  </div>
  <div
    v-if="type"
    class="round-button btn pointer"
    :class="{ 'shake-horizontal': finished }"
    @click="toInformtion"
  >
    <img src="../../assets/wokerEnter/next-btn@2x.png" />
    <div>下一步</div>
  </div>
  <ReNumKeyboard v-if="isKeyBoard" ref="keyboardRef" @key-val="onChange" />
  <ReBottomBar :is-consult="!type" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import ReNumKeyboard from '../../components/ReNumKeyboard/index.vue'

import { useRouter } from 'vue-router'
import { useUserStoreHook } from '@/store/modules/sys.js'
import { useWorkerStore } from '@/store/modules/worker.js'
import { fgIdCardImg } from '@/api/user.js'
import html2canvas from 'html2canvas'
import { validate } from '@/utils/validate.js'
import { showFail } from '@/components/ReToast/toast.js'
import { useGirlVoice } from '@/utils/index.js'
import { storeToRefs } from 'pinia'

import { ref, reactive, onMounted, onUnmounted } from 'vue'
defineOptions({
  name: 'PersonalInformation'
})
const workerStore = useWorkerStore()
const type = useUserStoreHook()?.enterType
const { worker: workerInfo } = storeToRefs(workerStore)
const router = useRouter()
const { speakWithGirlVoice } = useGirlVoice()
import { startPolling, stopPolling, BankCardReader } from '@/utils/BankCardReader'

const status = ref('ready') // 'ready' | 'polling' | 'success' | 'timeout'
let cardData = reactive({})
let naticeFace = ref('')
const cardFontRef = ref('')
const cardBackRef = ref('')
const isKeyBoard = ref(false)
const finished = ref(false)

const rules = {
  empPhon: [{ required: true, message: '手机号码不能为空' }],
  empCardnum: [{ required: true, message: '银行卡号不能为空' }],
  empBankname: [{ required: true, message: '开户银行不能为空' }],
  idphotoScan: [{ required: true, message: '身份证正面未生成成功' }],
  idphotoScan2: [{ required: true, message: '身份证反面未生成成功' }]
}

const startAutoRead = () => {
  stopPolling()
  status.value = 'polling'
  cardData = {}

  startPolling({
    interval: 2000, // 每2秒一次
    timeout: 30000, // 最多30秒
    iType: 1, // 银行卡类型
    onSuccess: (data) => {
      status.value = 'success'
      cardData = JSON.parse(data.pOutInfo)
      workerInfo.value.empBankname = cardData.bank
      workerInfo.value.empCardnum = cardData.bankno
      console.log('读卡成功:', cardData)
    },
    onTimeout: () => {
      status.value = 'timeout'
      showFail('读卡超时，请插入银行卡后重试')
    }
  })
}

const init = () => {
  console.log('workerInfo', workerInfo.value)
  const dateBirth = workerInfo.value.dateOfBirth ? workerInfo.value.dateOfBirth.split('-') : ''
  workerInfo.value.year = dateBirth[0]
  workerInfo.value.mouth = Number(dateBirth[1])
  workerInfo.value.day = Number(dateBirth[2])
  !workerInfo.value.id && fgldCard()
}

const fgldCard = () => {
  fgIdCardImg(workerInfo.value.empNaticeplace).then((res) => {
    if (res.code === 1000) {
      naticeFace.value = 'data:image/png;base64,' + res.result
      if (naticeFace.value !== '') {
        setTimeout(async () => {
          workerInfo.value.idphotoScan = await html2canvasFn(cardFontRef.value)
          workerInfo.value.idphotoScan2 = await html2canvasFn(cardBackRef.value)
        }, 1000)
      }
    }
  })
}

const html2canvasFn = async (element) => {
  try {
    const canvas = await html2canvas(element, { useCORS: true, allowTaint: true })
    const blob = await new Promise((resolve) =>
      canvas.toBlob((blob_1) => resolve(blob_1), 'image/png')
    )
    const formDatad = new FormData()
    formDatad.append('file', blob, 'screenshot.png')
    const response = await fetch('http://127.0.0.1:8070/api/oss/upload?category=idphotoScan', {
      method: 'POST',
      body: formDatad
    })
    // ✅ 关键：必须调用 .json() 解析响应体
    if (!response.ok) {
      throw new Error(`上传失败: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()

    console.log('response', result)
    if (result.code === 1000) {
      return result.result
    } else {
      showFail(result.message || '上传失败')
      return null
    }
  } catch (err) {
    console.log('err==>', err)
  }
}

const openKeyBoard = () => {
  isKeyBoard.value = true
}

const onChange = (val) => {
  if (val === 'del') {
    //删除输入的字母
    let empPhon = `${workerInfo.value.empPhon}`
    workerInfo.value.empPhon = empPhon.slice(0, empPhon.length - 1)
  } else if (val === 'ok') {
    isKeyBoard.value = false
  } else {
    //增加输入的字母
    workerInfo.value.empPhon = workerInfo.value.empPhon + val
  }
}

// 组件卸载时自动停止
onUnmounted(() => {
  stopPolling()
  BankCardReader.disconnect()
})
const toInformtion = () => {
  if (validate(workerInfo.value, rules)) {
    router.push('/workInformation')
  } else {
    finished.value = true
    setTimeout(() => {
      finished.value = false
    }, 400)
  }
}
onMounted(() => {
  if (workerInfo.value.empCardnum === '') {
    speakWithGirlVoice('请把银行卡放到读取区!')
  }
  startAutoRead()
  init()
})
</script>
<style lang="scss" scoped>
.personal-info-box {
  display: flex;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .info-text {
    width: 798px;
    margin-top: 29px;
    .profile-picture {
      display: flex;
      justify-content: center;
      img {
        width: 133px;
        height: 160px;
      }
    }
    .info-text--default {
      margin-top: 42px;
      margin-left: 120px;
      .text-bg {
        width: 330px;
        display: inline-block;
        margin-bottom: 5px;
        background-color: #e6e6e6;
      }
    }
  }
  :deep(.el-divide) {
    border-left: 3px #ff8d1a dashed !important;
    top: 30px;
  }
  .info-img {
    width: 468px;
    display: flex;
    align-items: center;
    flex-direction: column;
    justify-content: space-evenly;
    color: #111;
    .card-font,
    .card-back {
      position: relative;
      width: 262px;
      height: 178px;
    }
    img {
      width: 100%;
      height: 100%;
    }
    .card-style {
      position: absolute;
      font-size: 10px;
      font-family: auto;
      font-weight: 500;
    }
    .id-card-name {
      top: 15px;
      left: 45.5px;
      font-size: 12px;
    }
    .id-card-gender {
      top: 39px;
      left: 50px;
    }
    .id-card-ethnicity {
      top: 39px;
      left: 102px;
    }
    .id-card-year {
      top: 59px;
      left: 45.5px;
    }
    .id-card-mouth {
      top: 59px;
      left: 86.5px;
    }
    .id-card-day {
      top: 59px;
      left: 111px;
    }
    .id-card-address {
      top: 81px;
      left: 45.5px;
      width: 108px;
      line-height: 1.5;
    }
    .id-card-number {
      top: 139px;
      left: 88.5px;
      letter-spacing: 2px;
      font-size: 12px;
    }
    .id-card-photo {
      width: 69px;
      height: 92px;
      top: 19.1%;
      left: 62.5%;
    }
    .id-card-idAgency {
      top: 111px;
      left: 115px;
    }
    .id-card-idValiddate {
      top: 132px;
      left: 115px;
    }
    .info-img-text {
      font-weight: 500;
      font-size: 23px;
      color: #808080;
      line-height: 25px;
      text-align: center;
      margin-top: 23px;
    }
  }
  .base-text {
    font-weight: 500;
    font-size: 23px;
    color: #000000;
    line-height: 39px;
    letter-spacing: 5px;
  }
}
.round-button {
  position: fixed;
  bottom: 10px;
  right: 163px;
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
</style>
