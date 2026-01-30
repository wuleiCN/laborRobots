<template>
  <div class="topBar-box">
    <div class="pro-name title-grey single-line-ellipsis">
      <img class="logo" src="../../assets/logo.png" />
      <span v-if="props.proName" ref="buttonRef" v-click-outside="onClickOutsideFn">{{
        pName
      }}</span>
      <el-popover
        ref="popoverRef"
        width="600"
        :virtual-ref="buttonRef"
        trigger="click"
        virtual-triggering
      >
        <span id="buttomId"> {{ pName }} </span>
      </el-popover>
    </div>
    <div class="date-box">
      <div class="title-grey date-time">
        <span style="margin-right: 25px">
          {{ dateTime[0] }}
        </span>
        <span>
          {{ dateTime[1] }}
        </span>
      </div>
      <div class="back">
        <img v-if="props.isBack" src="@/assets/component/back@2x.png" @click="toBack" />
        <el-icon v-if="props.isHome" color="#FF8D1A" size="52" @click="goHome"
          ><HomeFilled
        /></el-icon>
      </div>
    </div>
  </div>
</template>
<script setup lang="js">
import { ref, onMounted, computed, defineProps } from 'vue'
import { formatChineseDate } from '@/utils/index.js'
import { ClickOutside as vClickOutside, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

defineOptions({
  name: 'TopBar'
})
const props = defineProps({
  proName: {
    type: Boolean,
    required: false,
    default: () => true
  },
  isBack: {
    type: Boolean,
    required: false,
    default: () => true
  },
  isHome: {
    type: Boolean,
    required: false,
    default: () => false
  }
})
const pName = ref('')
const dateTime = computed(() => {
  return formatChineseDate(new Date())
})
const router = useRouter()
const buttonRef = ref()
const popoverRef = ref()
onMounted(() => {
  pName.value = localStorage.getItem('projectName') || '未获取'
})
const onClickOutsideFn = () => {
  popoverRef.value?.hide()
}
const toBack = () => {
  router.back()
}
const goHome = () => {
  ElMessageBox.confirm('您的信息未保存，确定要返回首页吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    router.replace('/home')
  })
}
</script>
<style lang="scss" scoped>
.topBar-box {
  display: flex;
  justify-content: space-between;
  height: 86px;
  line-height: 84px;
  margin: 0 50px;
  .pro-name {
    width: 625px;
    font-size: 23.03px;
  }
  .date-box {
    display: flex;
    font-size: 23.03px;
    .date-time {
      margin-right: 25px;
    }
    .back {
      width: 56px;
      height: 47px;
      margin-top: 16px;
      img {
        width: 100%;
        height: 100%;
      }
    }
  }
  .logo {
    height: 30px;
    margin-right: 20px;
    transform: translateY(5px);
  }
}
</style>
