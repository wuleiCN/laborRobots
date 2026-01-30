<template>
  <div class="standby-page" arrow="always" @touchstart="goHome" @click="goHome">
    <el-carousel ref="carousel" height="100%" :autoplay="false" @change="handleSlideChange">
      <el-carousel-item v-for="(item, index) in ads" :key="index">
        <div class="ad-item">
          <img v-if="item.type === 'image'" :src="item.src" draggable="false" />
          <video
            v-else-if="item.type === 'video'"
            :ref="(el) => (videoRefs[index] = el)"
            :src="item.src"
            muted
            playsinline
            webkit-playsinline
            x5-playsinline
            preload="auto"
            @canplay="onVideoCanPlay"
            @ended="onVideoEnded"
            @error="onVideoError"
          ></video>
        </div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { videoList } from '@/api/sys.js'
import img1 from '../../assets/standPage/stand1.jpg'
import img2 from '../../assets/standPage/stand2.jpg'
import img3 from '../../assets/standPage/stand3.jpg'

const router = useRouter()
const carousel = ref(null)
const videoRefs = ref({})
const currentActiveIndex = ref(0) // 当前轮播索引
let imageTimeout = null

const projectId = localStorage.getItem('projectId') || ''

const ads = ref([
  { type: 'image', src: img1 },
  { type: 'image', src: img2 },
  { type: 'image', src: img3 },
  {
    type: 'video',
    src: 'https://yztcos-1301448263.cos.ap-guangzhou.myqcloud.com/20231030/edfaeb6797a841b19326254d192988d7.mp4'
  }
])

const goHome = () => {
  router.push('/home')
}

// 视频可播放时自动播放
const onVideoCanPlay = (e) => {
  const video = e.target
  if (video.paused) {
    video.play().catch(console.warn)
  }
}

// 视频播完 → 切下一张
const onVideoEnded = () => {
  clearTimeout(imageTimeout)
  nextTick(() => {
    carousel.value?.next()
  })
}

const onVideoError = (e) => {
  console.error('Video load error:', e.target.src)
  // 出错也切走
  clearTimeout(imageTimeout)
  nextTick(() => carousel.value?.next())
}

// 轮播切换时处理媒体
const handleSlideChange = (index) => {
  currentActiveIndex.value = index

  // 暂停所有视频
  Object.values(videoRefs.value).forEach((v) => {
    if (v && !v.paused) v.pause()
  })

  const item = ads.value[index]
  if (!item) return

  if (item.type === 'video') {
    // 播放当前视频
    nextTick(() => {
      const video = videoRefs.value[index]
      if (video) {
        video.play().catch(console.warn)
      }
    })
  } else if (item.type === 'image') {
    // 图片：8秒后自动切（可调整）
    clearTimeout(imageTimeout)
    imageTimeout = setTimeout(() => {
      carousel.value?.next()
    }, 8000)
  }
}

// 加载远程广告
const loadAds = async () => {
  try {
    const res = await videoList({ projectId, page: 1, rows: 4 })
    if (res.code === 1000 && res.result?.records.length) {
      const list = res.result.records.map((item) => ({
        type: item.url.endsWith('.mp4') ? 'video' : 'image',
        src: item.url
      }))
      ads.value.push(...list)
    }
  } catch (err) {
    console.error('Failed to load ads', err)
  }
}

// 监听 ads 变化：初始化第一项
watch(
  () => ads.value.length,
  () => {
    if (ads.value.length > 0) {
      nextTick(() => {
        handleSlideChange(0)
      })
    }
  },
  { immediate: true }
)

onMounted(() => {
  loadAds()
})

onUnmounted(() => {
  clearTimeout(imageTimeout)
  Object.values(videoRefs.value).forEach((video) => {
    if (video) {
      video.pause()
      video.src = ''
    }
  })
})
</script>

<style scoped>
.standby-page {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  cursor: default;
}

:deep(.el-carousel) {
  width: 100%;
  height: 100%;
  .el-carousel__container {
    height: 100%;
  }
}

.ad-item {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.ad-item img,
.ad-item video {
  width: 100vw !important;
  height: 100vh !important;
  width: auto;
  height: auto;
  object-fit: contain;
}

/* 隐藏 Element Plus 轮播指示器（可选） */
:deep(.el-carousel__indicators) {
  display: none;
}
</style>
