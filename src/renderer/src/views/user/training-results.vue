<!-- @format -->

<template>
  <ReTopBar />
  <div class="training-results-box">
    <div class="education-containe">
      <div v-for="(v, i) in videoList" :key="i" class="edu-video">
        <div class="edu-video-item pointer">
          <img class="edu-video-url" :src="v.coverImg" />
          <img class="play-icon" src="../../assets/safetyEducation/play-icon@2x.png" />
          <div class="edu-video-text">{{ v.videoName }}</div>
        </div>
        <div class="results-ponit">{{ v.score }}分</div>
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
import { trainList } from '@/api/edu.js'
import { useWorkerStore } from '@/store/modules/worker.js'

defineOptions({
  name: 'WorkInformation'
})
let videoList = ref([])
let page = ref(1)
let rows = ref(4)
const previousRow = () => {
  page.value > 1 && page.value--
  trainList()
}
const nextRow = () => {
  page.value++
  trainList()
}
const getTrainList = () => {
  trainList({
    empId: useWorkerStore().worker.id,
    page: page.value,
    rows: rows.value
    // empId: '8e2d7de3b823afcb070d62a1a7e3b05a'
  }).then((res) => {
    if (res.code === 1000 && res.result?.records.length) {
      videoList.value = res.result.records
    }
  })
}
onMounted(() => {
  getTrainList()
})
</script>
<style lang="scss" scoped>
.training-results-box {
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
    height: 100%;
    .edu-video {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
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
      .results-ponit {
        border-top: 4px solid #ff9c13;
        text-align: center;
        width: 104px;
        height: 65px;
        font-size: 46px;
        color: #383838;
        margin-top: 34px;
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
