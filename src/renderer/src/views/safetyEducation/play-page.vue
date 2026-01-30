<!-- @format -->

<template>
  <ReTopBar />
  <div class="play-page-box">
    <video ref="videoPlayer" class="video-js"></video>
  </div>
  <div
    class="round-button btn pointer exam"
    :class="{ 'shake-horizontal': finished }"
    @click="toExam"
  >
    <img src="../../assets/component/exam-icon@2x.png" />
    <div>开始考试</div>
  </div>
  <ReBottomBar ref="reBottomBarRef" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { useRouter, useRoute } from 'vue-router'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import { showFail } from '@/components/ReToast/toast.js'

import { ref, reactive, onMounted, onUnmounted } from 'vue'
defineOptions({
  name: 'PlayPage'
})
const router = useRouter()
const videoPlayer = ref(null)
const myPlayer = ref(null)
const reBottomBarRef = ref(null)
const route = useRoute()
let videoData = reactive({})
const totalDuration = ref(0) // 总时长（秒）
const currentTime = ref(0) // 当前播放时间（秒）
const finished = ref(false)

const init = () => {
  myPlayer.value = videojs(
    videoPlayer.value,
    {
      // poster: "//vjs.zencdn.net/v/oceans.png",
      controls: true,
      sources: [
        {
          src: videoData?.videoUrl,
          type: 'video/mp4'
        }
      ],
      controlBar: {
        remainingTimeDisplay: {
          displayNegative: false
        }
      },
      playbackRates: [0.5, 1, 1.5, 2]
    },
    () => {
      myPlayer.value.log('play.....')
      // 获取视频总时长
      const updateDuration = () => {
        totalDuration.value = myPlayer.value.duration()
        console.log('Total duration:', totalDuration.value)
      }

      // 监听视频元数据加载完成事件
      myPlayer.value.on('loadedmetadata', updateDuration)

      // 如果元数据已经加载，立即获取时长
      if (!isNaN(myPlayer.value.duration())) {
        updateDuration()
      }

      // 监听时间更新事件
      myPlayer.value.on('timeupdate', () => {
        currentTime.value = myPlayer.value.currentTime()
        console.log('Current time:', currentTime.value)
      })
      myPlayer.value.on('pause', () => {
        reBottomBarRef.value.resumeCountdown()
        console.log('视频暂停')
      })
      myPlayer.value.on('play', () => {
        reBottomBarRef.value.pauseCountdown()
        console.log('视频播放')
      })
      myPlayer.value.on('ended', () => {
        reBottomBarRef.value.resumeCountdown()
        console.log('视频播放')
      })
    }
  )
}

const toExam = () => {
  if (currentTime.value !== 0) {
    router.push({
      path: '/examPage',
      query: {
        id: videoData?.id,
        videoDuration: totalDuration.value,
        watchedDuration: currentTime.value
      }
    })
  } else {
    finished.value = true
    setTimeout(() => {
      finished.value = false
    }, 400)
    showFail('请先观看视频在进行考试')
  }
}

onMounted(() => {
  videoData = route.query
  console.log('videoData', videoData)
  init()
})
onUnmounted(() => {
  if (myPlayer.value) {
    myPlayer.value.dispose()
  }
})
</script>
<style lang="scss" scoped>
.play-page-box {
  display: flex;
  justify-content: space-evenly;
  flex-direction: column;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: url('../../assets/safetyEducation/play-page-group@2x.png') no-repeat no-repeat;
  background-size: 100% 100%;
  user-select: none;

  .video-js {
    width: 100%;
    height: 100%;
    object-fit: fill;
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
.exam {
  bottom: 10px;
  right: 42%;
}
</style>
