<!-- @format -->

<template>
  <ReTopBar />
  <div class="centent-box">
    <video id="video" ref="video" autoplay="autoplay" class="photo-area"></video>
    <div class="group-bg"></div>
    <div class="text title-black">请注视摄像头</div>
  </div>
  <canvas id="canvas" ref="canvas" class="canvas-wrap" width="477" height="442" />
  <div class="round-button btn pointer user" @click="takePhoto">
    <img src="../../assets/component/select-icon@2x.png" />
    <div>重新识别</div>
  </div>
  <ReBottomBar />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { useRouter, useRoute } from 'vue-router'
import { ElLoading } from 'element-plus'
import { useUserStoreHook } from '../../store/modules/sys.js'
import { useWorkerStore } from '../../store/modules/worker.js'
import { getBlobBydataURI, useGirlVoice } from '@/utils/index.js'
import { showFail } from '@/components/ReToast/toast.js'

import { ref, onMounted, onUnmounted } from 'vue'
defineOptions({
  name: 'PersonalInformation'
})

const router = useRouter()
const { speakWithGirlVoice } = useGirlVoice()
const route = useRoute()

const video = ref(null)
const canvas = ref(null)
const timer = ref(null)
const photo = ref('')
const type = ref('')
const category = ref(null)
let loading = null

const threeTakePhoto = () => {
  if (!timer.value) {
    timer.value = setTimeout(() => {
      clearInterval(timer.value)
      timer.value = null
      //跳转的页面写在此处
      takePhoto()
    }, 1500)
  }
}
// 拍照
const takePhoto = async () => {
  loading = ElLoading.service({
    lock: true,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)'
  })
  try {
    //获得Canvas对象
    let ctx = canvas.value.getContext('2d')
    ctx.drawImage(video.value, 0, 0)
    // 从 canvas上获取照片数据-- 将 canvas 转换成 base64
    photo.value = canvas.value.toDataURL('image/png')
    const photoBlob = getBlobBydataURI(photo.value, 'image/png')
    const idCardImageBlob = getBlobBydataURI(useWorkerStore().photo, 'image/png')
    // 2. 创建单个 FormData，包含两张图片
    const formData = new FormData()
    console.log('formData', formData)
    if (!photoBlob && !idCardImageBlob) {
      loading.close()
      throw new Error('Upload failed: 图片加载失败')
    }
    formData.append('liveImage', photoBlob, 'live_image.png') // 活体照片
    formData.append('idCardImage', idCardImageBlob, 'id_card.png') // 身份证照片
    // 3. 发送单个请求到同一个接口
    const response = await fetch('http://127.0.0.1:8070/facedata/compare', {
      method: 'POST',
      body: formData
    })

    // 4. 处理响应
    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status}`)
    }

    const result = await response.json()
    if (result.code === 1000) {
      const formData2 = new FormData()
      const faceBlob = getBlobBydataURI(photo.value, 'image/png')
      formData2.append('file', faceBlob, 'face_image.png') // 活体照片

      const res = await fetch('http://127.0.0.1:8070/api/oss/upload?category=faceUrl', {
        method: 'POST',
        body: formData2
        // 注意：不要手动设置 Content-Type！浏览器会自动设为 multipart/form-data + boundary
      })
      loading.close()
      if (!res.ok) {
        throw new Error(`Upload failed: ${res.status}`)
      }

      const data = await res.json()
      if (data.code === 1000) {
        useWorkerStore().worker.faceUrl = data.result
        setTimeout(() => {
          toInfo()
        }, 1000)
      } else {
        showFail(data.message)
        speakWithGirlVoice('认证比对失败，请重新识别')
      }
    } else {
      loading.close()
      console.log('result', result, response)
      showFail(result.message)
      speakWithGirlVoice('认证比对不通过，请重新识别')
    }
  } catch (error) {
    loading.close()
    showFail(error)
    router.replace('/home')
    throw new Error(`上传失败: ${error}`)
  }
}
const getMedia = () => {
  let constraints = {
    video: { width: 477, height: 442 },
    audio: false
  }
  let promise = navigator.mediaDevices.getUserMedia(constraints)
  promise
    .then((MediaStream) => {
      console.log(`MediaStream: -->`)
      console.log(MediaStream)
      video.value.srcObject = MediaStream
      video.value.onloadedmetadata = (event) => {
        console.info(event)
        console.log('媒体加载完毕')
        video.value.play()
        threeTakePhoto()
      }
    })
    .catch(function (err) {
      console.log(err.name + ': ' + err.message)
      threeTakePhoto()
    })
  navigator.mediaDevices
    .enumerateDevices()
    .then((devices) => {
      console.log(devices)
    })
    .catch((err) => {
      console.log(err.name + 's: ' + err.message)
    })
  navigator.mediaDevices.ondevicechange = () => {}
}

const toInfo = () => {
  if (type.value === 1) {
    router.push('/personalInformation')
  } else if (type.value === 2) {
    router.push('/exitInformation')
  } else if (category.value === 'edu' && !type.value) {
    router.push('/safetyEducation')
  } else if (category.value === 'user' && !type.value) {
    router.push('/userInfo')
  } else {
    return
  }
}
onMounted(() => {
  speakWithGirlVoice('请注视摄像头,保持在画面中心!')
  type.value = useUserStoreHook()?.enterType
  category.value = route.query.category
  getMedia()
})
onUnmounted(() => {
  clearInterval(timer.value)
})
</script>
<style lang="scss" scoped>
.centent-box {
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .photo-area {
    position: absolute;
    width: 477px;
    height: 442px;
    bottom: 178px;
    left: 443px;
  }
  .group-bg {
    width: 477px;
    height: 442px;
    margin: auto;
    transform: translateY(50px);
    background: url('@/assets/wokerEnter/group-box@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
  }
  .text {
    font-size: 35.82px;
    text-align: center;
    font-weight: 500;
    margin-top: 45px;
  }
}
.canvas-wrap {
  display: none;
  position: absolute;
  bottom: 177px;
  left: 443px;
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
.user {
  bottom: 10px;
  right: 42%;
}
</style>
