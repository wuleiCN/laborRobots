<!-- @format -->

<template>
  <ReTopBar />
  <div class="exampage-box">
    <div class="exam-title">
      <h3>单选题</h3>
      <span class="dec">共10题， 共100分，每题10分</span>
    </div>
    <el-scrollbar height="455px">
      <div class="exam-main-wrap">
        <div class="link-top" />
        <div class="main-content">
          <div v-for="(item, index) in list" :key="index" class="main-content-item">
            <div>{{ index + 1 }}、</div>
            <div class="item" style="width: 100%">
              <div>{{ item.questionName }}</div>
              <img v-if="item.questionImg" class="item-topic-img" :src="item.questionImg" alt="" />
              <div class="item-answer">
                <el-radio-group v-model.trim="item.option">
                  <el-radio value="A">
                    <div v-if="item.optionType === 2">
                      <span>A、</span><img :src="item.optionA" alt="" />
                    </div>

                    <span v-else> A、{{ item.optionA }}</span>
                  </el-radio>
                  <el-radio value="B">
                    <div v-if="item.optionType === 2">
                      <span>B、</span><img :src="item.optionB" alt="" />
                    </div>
                    <span v-else> B、{{ item.optionB }}</span>
                  </el-radio>
                </el-radio-group>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
  <div v-if="!isCompleted" class="round-button btn pointer exam" @click="openDialog">
    <img src="../../assets/component/exam-icon@2x.png" />
    <div>提交答案</div>
  </div>
  <div v-if="isCompleted" class="round-button btn pointer exam" @click="toExam">
    <img src="../../assets/component/select-icon@2x.png" />
    <div>完成考试</div>
  </div>
  <GradeDialog ref="gradeDialogRef" />
  <ReBottomBar ref="reBottomBarRef" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import GradeDialog from './grade-dialog.vue'
import { useRouter, useRoute } from 'vue-router'
import { examList, submit } from '@/api/edu.js'
import { ElMessageBox } from 'element-plus'
import { showFail } from '@/components/ReToast/toast.js'
import { useWorkerStore } from '@/store/modules/worker.js'

import { ref, reactive, onMounted, nextTick } from 'vue'

const list = ref([])
defineOptions({
  name: 'ExamPage'
})
const router = useRouter()
const route = useRoute()
const projectId = localStorage.getItem('projectId')
const gradeDialogRef = ref(null)
const isCompleted = ref(false)
let videoTime = reactive({})

const getExamList = () => {
  examList({
    videoId: videoTime.id
  }).then((res) => {
    if (res.code === 1000) {
      list.value = res.result
    }
  })
}

const openDialog = () => {
  ElMessageBox.confirm('确定提交试题吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const answer = list.value.map((item) => {
      item.option = item.option || ''
      return {
        id: item.id,
        option: item.option
      }
    })
    submit({
      answer,
      empId: useWorkerStore().worker.id,
      videoId: videoTime.id,
      projectId: projectId,
      videoDuration: videoTime.videoDuration,
      watchedDuration: videoTime.watchedDuration
    }).then((res) => {
      if (res.code === 1000) {
        isCompleted.value = !isCompleted.value
        nextTick(() => {
          gradeDialogRef.value.openDialog(res?.result)
        })
      } else {
        showFail(res?.message || '提交试题失败')
      }
    })
  })
}
const toExam = () => {
  router.replace('/home')
}

onMounted(() => {
  console.log('route', route.query)
  route.query && (videoTime = route.query)
  getExamList()
})
</script>
<style lang="scss" scoped>
.exampage-box {
  display: flex;
  justify-content: space-evenly;
  flex-direction: column;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: url('../../assets/safetyEducation/exam-group@2x.png') no-repeat no-repeat;
  background-size: 100% 100%;
  user-select: none;
  .exam-title {
    margin-top: 15px;
    color: #383838;
    h3 {
      display: inline-block;
      margin: 0;
      margin-right: 10px;
    }
  }
  .exam-main-wrap {
    padding: 10px;
    width: 770px;
    color: #a8a8a8;
    :deep(.el-scrollbar) {
      margin-top: 30px;
    }
  }
  .main-content-item {
    margin-bottom: 20px;
    display: flex;
    .item-topic-img {
      margin-top: 10px;
      width: 90%;
      height: 150px;
    }
    .item-answer {
      display: flex;
      // border-top: 1px dashed #ebebeb;
      border-bottom: 1px dashed #ebebeb;
      margin: 10px 0;
      padding: 20px 0;
      img {
        vertical-align: middle;
        width: 120px;
        height: 120px;
      }
      .item-answer-item {
        flex: 1;
      }
      .el-radio-group {
        width: 100%;
        .el-radio {
          width: 50%;
          margin: 0;
          vertical-align: top;
          .el-radio__label {
            white-space: normal;
          }
        }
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
.exam {
  bottom: 10px;
  right: 42%;
}
</style>
