<!-- @format -->

<template>
  <ReTopBar />
  <div class="exit-information-box">
    <div class="exit-information-title">
      <div class="title-text">{{ type ? '退场信息确认' : '个人信息' }}</div>
      <img src="../../assets/component/title-icon@2x.png" alt="" />
    </div>
    <div class="exit-information-wrap">
      <div class="info-left">
        <div class="info-left-avatar">
          <img :src="worker?.faceUrl" style="margin-right: 30px" />
          <img :src="worker?.empNaticeplace" />
        </div>
        <div class="base-text f-c-j-center info-left-base">
          <div>姓名： {{ worker.empName }}</div>
          <div>民族： {{ worker.empNation }}</div>
          <div>身份证号： {{ worker.idCode }}</div>
          <div>手机号码： {{ worker.empPhon }}</div>
        </div>
      </div>
      <div class="info-rigth">
        <div class="inf-rigth-centent base-text">
          <div>参建单位：{{ worker.constructionName }}</div>
          <div>所属班组：{{ worker.teamName }}</div>
          <div>是否班组长：{{ worker.isTeam === 1 ? '是' : '否' }}</div>
          <div>从事工种：{{ worker.jobNameDetail }}</div>
          <div>进场场日期：{{ worker.startTime }}</div>
        </div>
      </div>
    </div>
    <img class="exit-bg" src="../../assets/wokerEnter/exit-bg@2x.png" alt="" />
  </div>
  <div v-if="type" class="round-button btn pointer" @click="toContract">
    <img src="../../assets/wokerEnter/next-btn@2x.png" />
    <div>下一步</div>
  </div>
  <ReBottomBar :is-consult="false" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { useRouter } from 'vue-router'
import { useWorkerStore } from '@/store/modules/worker.js'
import { useUserStoreHook } from '@/store/modules/sys.js'
import { detail } from '@/api/user.js'
import { useGirlVoice } from '@/utils/index.js'

import { ref, reactive, onMounted } from 'vue'
defineOptions({
  name: 'FaceRecognition'
})
const router = useRouter()
const { speakWithGirlVoice } = useGirlVoice()
const projectId = localStorage.getItem('projectId')
const type = ref(null)

let worker = reactive({})
const toContract = () => router.push('/entryContract')
onMounted(() => {
  type.value = useUserStoreHook()?.enterType
  speakWithGirlVoice('请确认信息无误!')
  // 初始化 worker 数据
  Object.assign(worker, useWorkerStore().worker)
  detail({
    projectId,
    idCode: worker.idCode
  }).then((res) => {
    if (res.code === 1000) {
      useWorkerStore().worker = res.result
      Object.assign(worker, res.result)
    }
    console.log('worker', worker)
  })
})
</script>
<style lang="scss" scoped>
.exit-information-box {
  position: relative;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  :deep(.el-divide) {
    border-left: 3px #ff8d1a dashed !important;
    top: 30px;
  }
  .exit-information-title {
    position: relative;
    font-size: 25px;
    color: #383838;
    font-weight: 500;
    text-align: center;
    top: 40px;
    .title-text {
      position: absolute;
      left: 45%;
      z-index: 2;
    }
    img {
      position: absolute;
      width: 107px;
      height: 41px;
      left: 48%;
      top: 5px;
      z-index: 1;
    }
  }
  .exit-information-wrap {
    display: flex;
    height: 100%;
    padding-top: 90px;
    .info-left {
      flex: 1;
      margin-top: 50px;
      .info-left-avatar {
        margin-bottom: 15px;
        margin-left: 295px;
        img {
          width: 133px;
          height: 160px;
        }
      }
      .info-left-base {
        margin-left: 295px;
      }
    }
    .info-rigth {
      flex: 1;
      .inf-rigth-centent {
        margin-top: 183px;
        padding-left: 70px;
        border-left: 3px #ff8d1a dashed;
      }
    }
  }
  .exit-bg {
    position: absolute;
    width: 456px;
    height: 456px;
    right: 0;
    bottom: 0;
  }
  .base-text {
    font-weight: 500;
    font-size: 21px;
    color: #383838;
    line-height: 51px;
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
