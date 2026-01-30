<template>
  <ReTopBar />
  <div class="user-info-box">
    <div class="user-info-top">
      <div class="user-info-item user-info" @click="toPersonalInfo">
        <img src="../../assets/user/user-info@2x.png" alt="" />
        <div class="user-info-text">个人信息</div>
      </div>
      <div class="user-info-item attendance-record" @click="toAttendanceRecord">
        <img src="../../assets/user/attendance-record@2x.png" alt="" />
        <div class="user-info-text">考勤记录</div>
      </div>
      <div class="user-info-item salary-inquiry" @click="toSalaryInquiry">
        <img src="../../assets/user/salary-inquiry-@2x.png" alt="" />
        <div class="user-info-text">薪资查询</div>
      </div>
    </div>
    <div class="user-info-bottom">
      <div class="user-info-item contract-inquiry" @click="toContract">
        <img src="../../assets/user/contract-inquiry@2x.png" alt="" />
        <div class="user-info-text">合同查询</div>
      </div>
      <div class="user-info-item training-results" @click="toTrainingResults">
        <img src="../../assets/user/training-results@2x.png" alt="" />
        <div class="user-info-text">培训成绩</div>
      </div>
    </div>
  </div>
  <div class="round-button btn pointer user" @click="toHome">
    <img src="../../assets/component/select-icon@2x.png" />
    <div>完成且退出</div>
  </div>
  <ReBottomBar ref="reBottomBarRef" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { useRouter } from 'vue-router'

import { ref } from 'vue'
defineOptions({
  name: 'UserInfo'
})
const router = useRouter()
const reBottomBarRef = ref(null)

const toPersonalInfo = () => router.push('/exitInformation')
const toAttendanceRecord = () => router.push('/attendanceRecord')
const toSalaryInquiry = () => router.push('/salaryInquiry')
const toContract = () => router.push('/completeContract')
const toTrainingResults = () => router.push('/trainingResults')
const toHome = () => router.replace('/home')
</script>
<style lang="scss" scoped>
.user-info-box {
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
  .user-info-top,
  .user-info-bottom {
    width: 100%;
    display: flex;
    justify-content: space-evenly;
  }
  .user-info-item {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 198px;
    height: 178px;
    img {
      width: 78px;
      height: 83px;
    }
  }
  .user-info-text {
    font-weight: 500;
    font-size: 23px;
    color: #ffffff;
    line-height: 25px;
    margin-top: 15px;
  }
  .user-info {
    background: url('../../assets/user/user-info-box@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
  }
  .attendance-record {
    background: url('../../assets/user/attendance-record-box@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
  }
  .salary-inquiry {
    background: url('../../assets/user/salary-inquiry-box@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
  }
  .contract-inquiry {
    background: url('../../assets/user/contract-inquiry-box@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
  }
  .training-results {
    background: url('../../assets/user/training-results-box@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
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
.user {
  bottom: 10px;
  right: 42%;
}
</style>
