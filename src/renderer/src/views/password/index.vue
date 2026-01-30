<!-- @format -->

<template>
  <ReTopBar />
  <div class="salary-inquiry-box">
    <div class="salary-inquiry-left">
      <img src="../../assets/user/pwd-xianxian@2x.png" alt="" />
    </div>
    <div class="salary-inquiry-rigth">
      <div class="input-value" @click="openKeyBoard">
        {{ pwd !== '' ? pwd : '请输入管理员密码' }}
      </div>
      <div
        class="round-button btn pointer"
        :class="{ 'shake-horizontal': finished }"
        @click="toCompeter"
      >
        <img src="../../assets/wokerEnter/pwd@2x.png" />
        <div>完 成</div>
      </div>
    </div>
  </div>
  <ReKeyBoard
    v-if="isKeyBoard"
    ref="keyboardRef"
    v-model="pwd"
    keyboard-class="pwdboardClass"
    @on-change="onChange"
    @on-close="onClose"
  />
  <ReBottomBar ref="reBottomBarRef" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import ReKeyBoard from '../../components/ReKeyBoard/index.vue'
import { showFail } from '@/components/ReToast/toast.js'
import { useRouter, useRoute } from 'vue-router'

import { ref, onMounted } from 'vue'
defineOptions({
  name: 'PassWord'
})
const route = useRoute()
const router = useRouter()
const category = ref(null)
const pwd = ref('')
const isKeyBoard = ref(false)
const finished = ref(false)
const onClose = async () => {
  isKeyBoard.value = false
}
const openKeyBoard = () => {
  isKeyBoard.value = true
}
const toCompeter = () => {
  if (pwd.value !== '' && category.value === 'device') {
    router.replace('/deviceSet')
  } else if (pwd.value !== '' && category.value === 'sys') {
    router.replace('/sys')
  } else {
    finished.value = true
    setTimeout(() => {
      finished.value = false
    }, 400)
    showFail('密码不能为空！')
    return
  }
}

onMounted(() => {
  category.value = route.query.category
})
</script>
<style lang="scss" scoped>
.salary-inquiry-box {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background-color: #ffffff;
  user-select: none;
  .salary-inquiry-left {
    width: 363px;
    height: 100%;
    img {
      width: 332px;
      height: 341px;
      margin-top: 125px;
      margin-left: 72px;
    }
  }
  .salary-inquiry-rigth {
    width: 953px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: end;
    align-items: center;
    .input-value {
      width: 581px;
      height: 105px;
      background-color: #f9cf89;
      border-radius: 30px;
      font-weight: 500;
      font-size: 40px;
      line-height: 104px;
      padding-left: 20px;
    }
  }
}
.round-button {
  margin-top: 96px;
  margin-bottom: 40px;
  z-index: 1001;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 285px;
  height: 87px;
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
