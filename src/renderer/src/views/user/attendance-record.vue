<!-- @format -->

<template>
  <ReTopBar />
  <div class="attendance-record-box">
    <div class="attendance-record-left">
      <div class="left-top">
        <div class="top-text">
          {{ month }}月出勤{{ monthTotalWorkDay }}天，累计上班时间{{ monthTotalWorkTime }}小时
        </div>
        <div class="top-date">
          <div class="date-month">{{ month }}</div>
          <div class="date-year">{{ year }}</div>
        </div>
      </div>
      <div class="left-bottom">
        <img src="../../assets/user/xianxiang-user@2x.png" alt="" />
      </div>
    </div>
    <div class="attendance-record-rigth">
      <div class="date-select-group">
        <div class="date-select-year date-select">
          <el-icon :size="13" color="#FF9C13" style="margin-right: 15px" @click="redYear">
            <ArrowLeft />
          </el-icon>
          <span @click="yearVisible = true"
            >{{ year }}年
            <el-icon :size="13" color="#FF9C13">
              <CaretBottom />
            </el-icon>
          </span>
          <el-icon :size="13" color="#FF9C13" style="margin-left: 10px" @click="addYear">
            <ArrowRight />
          </el-icon>
        </div>
        <div class="date-select-month date-select">
          <el-icon :size="13" color="#FF9C13" style="margin-right: 15px" @click="redMonth">
            <ArrowLeft />
          </el-icon>
          <span @click="monthVisible = true"
            >{{ month }}月
            <el-icon :size="13" color="#FF9C13">
              <CaretBottom />
            </el-icon>
          </span>
          <el-icon :size="13" color="#FF9C13" style="margin-left: 10px" @click="addMonth">
            <ArrowRight />
          </el-icon>
        </div>
        <div class="date-select-reset date-select m-l-40" @click="backToday">返回今日</div>
      </div>
      <div class="date-board">
        <div
          v-for="(v, i) in days"
          :key="i"
          class="date-board-item"
          :class="{
            borderTopLeft: i === 0,
            borderTopRigth: i === 6,
            borderBottomLeft: i === 28,
            borderBottomRight: i === 34
          }"
        >
          <span v-if="i !== 0 && i <= 31" :class="{ colorRed: !v.work }">
            {{ v.day }}
          </span>
        </div>
      </div>
      <div class="date-record">
        <div>
          当日考勤记录：
          <div v-if="dayTotalWorkHistory1 !== '' || dayTotalWorkHistory2 !== ''">{{ dayTotalWorkHistory1 }}(始), {{ dayTotalWorkHistory2 }}(终)</div>
        </div>
        <div>当日累计时长：{{ dayTotalWorkTime }}小时</div>
      </div>
    </div>
  </div>
  <div v-if="yearVisible" class="year-picker">
    <el-date-picker-panel
      id="datePickerId"
      v-model="year"
      type="year"
      value-format="YYYY"
      date-format="YYYY"
      @panel-change="onClickOutsideFn"
    />
  </div>
  <div v-if="monthVisible" class="month-picker">
    <el-date-picker-panel
      id="datePickerId"
      v-model="month"
      type="month"
      value-format="MM"
      date-format="MM"
      @panel-change="onClickMonthFn"
    />
  </div>
  <div class="round-button btn pointer user" @click="goBack">
    <img src="../../assets/component/select-icon@2x.png" />
    <div>完成且退出</div>
  </div>
  <ReBottomBar ref="reBottomBarRef" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { recordList } from '@/api/user.js'

import { ref, onMounted, watch } from 'vue'
defineOptions({
  name: 'UserInfo'
})
const router = useRouter()
const reBottomBarRef = ref(null)
const yearVisible = ref(false)
const monthVisible = ref(false)
const monthTotalWorkDay = ref(0)
const monthTotalWorkTime = ref(0)
const dayTotalWorkTime = ref(0)
const dayTotalWorkHistory1 = ref('')
const dayTotalWorkHistory2 = ref('')

const year = ref('')
const month = ref('')
let days = ref([])
const init = () => {
  year.value = dayjs().year()
  month.value = dayjs().month() + 1
  getDays()
  console.log('days', days.value)
}
const addYear = () => {
  console.log(1111111)
  year.value++
}
const redYear = () => {
  year.value--
}
const addMonth = () => {
  if (month.value >= 12) return
  month.value++
  month.value = month.value < 10 ? '0' + month.value : month.value
}
const redMonth = () => {
  if (month.value <= 1) return
  month.value--
  month.value = month.value < 10 ? '0' + month.value : month.value
}
const onClickOutsideFn = () => {
  yearVisible.value = false
}
const onClickMonthFn = () => {
  monthVisible.value = false
}
const backToday = () => {
  days.value = []
  init()
}
const getDays = () => {
  days.value = []
  const d = new Date(year.value, month.value, 0)
  const s = [...Array(d.getDate())].map((_, idx) => {
    return idx + 1 + ''
  })
  console.log('s', s)
  for (let i = 0; i <= 34; i++) {
    const day = i < 10 ? '0' + s[i - 1] : s[i - 1]
    days.value.push({
      index: i,
      day,
      work: false
    })
  }
}
const getRecordList = () => {
  // const m = month.value < 10 ? '0' + month.value : month.value
  const passedTime = year.value + '-' + month.value
  return recordList({
    idCode: '330303199401015872',
    passedTime
  }).then((res) => {
    if (res.code === 1000) {
      monthTotalWorkTime.value = res.result?.monthTotalWorkTime
      monthTotalWorkDay.value = res.result?.monthTotalWorkDay
      if (res.result?.daliyAttndRecords && res.result.daliyAttndRecords.length) {
        const d = res.result.daliyAttndRecords
        days.value.map((m) => {
          d.forEach((e) => {
            const r = e.recordDate.split('-')
            if (r[2] === m.day) m.work = true
            if (e.recordDate === dayjs().format('YYYY-MM-DD')) {
              dayTotalWorkTime.value = e.worktime
              dayTotalWorkHistory1.value = e.firstRecordTime
              dayTotalWorkHistory2.value = e.lastRecordTime
            }
          })
          return m
        })
      }
      console.log(res)
    }
  })
}
const goBack = () => router.go(-1)
watch([() => year.value, () => month.value], () => {
  getDays()
  getRecordList()
})

onMounted(() => {
  init()
  getRecordList()
})
</script>
<style lang="scss" scoped>
.attendance-record-box {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background: url('../../assets/safetyEducation/play-page-group@2x.png') no-repeat no-repeat;
  background-size: 100% 100%;
  user-select: none;
  .attendance-record-left {
    width: 426px;
    height: 548px;
    background: url('../../assets/user/attendance-group@2x.png') no-repeat no-repeat;
    background-size: 100% 100%;
    .left-top {
      display: flex;
      justify-content: center;
      .top-text {
        width: 212px;
        font-size: 23px;
        text-align: center;
        font-weight: 500;
        line-height: 28px;
        padding-top: 30px;
      }
      .top-date {
        width: 121px;
        height: 109px;
        text-align: center;
        border: 1px solid #fff;
        border-radius: 15px;
        margin-top: 15px;
        margin-left: 15px;
        .date-month {
          font-size: 67px;
          line-height: 70px;
          font-weight: 500;
        }
        .date-year {
          font-size: 18px;
        }
      }
    }
    .left-bottom {
      img {
        width: 266px;
        height: 425px;
        margin-left: 45px;
      }
    }
  }
  .attendance-record-rigth {
    width: 842px;
    height: 100%;
    .date-select {
      width: 155px;
      height: 37px;
      border: 1px #ff8d1a solid;
      border-radius: 15px;
      background: #ffffff;
      font-weight: 400;
      font-size: 19px;
      color: #808080;
      height: 100%;
      text-align: center;
      margin-left: 10px;
    }
    .date-select-group {
      display: flex;
      justify-content: end;
      width: 100%;
      height: 37px;
      margin-top: 33px;
      margin-right: 34px;
    }
    .date-board {
      display: flex;
      flex-wrap: wrap;
      width: 764px;
      height: 377px;
      background: #ffffff;
      border-radius: 45px;
      margin-left: 36px;
      margin-top: 20px;
      .date-board-item {
        text-align: center;
        width: 109px;
        height: 75.5px;
        border: 1px solid #111;
        font-weight: 500;
        font-size: 27px;
        color: #8cc63f;
        line-height: 75px;
      }
    }
    .date-record {
      display: flex;
      justify-content: space-evenly;
      font-size: 23px;
      color: #000000;
      line-height: 25px;
      font-weight: 500;
      margin-top: 27px;
    }
  }
}
.year-picker {
  position: absolute;
  top: 180px;
  right: 335px;
  :deep(.el-picker-panel) {
    border: 1px #ff8d1a solid;
  }
}
.month-picker {
  position: absolute;
  top: 180px;
  right: 178px;
  :deep(.el-picker-panel) {
    border: 1px #ff8d1a solid;
    .el-date-picker__header {
      display: none;
    }
  }
}
.borderTopLeft {
  border-top-left-radius: 45px;
}
.borderTopRigth {
  border-top-right-radius: 45px;
}
.borderBottomLeft {
  border-bottom-left-radius: 45px;
}
.borderBottomRight {
  border-bottom-right-radius: 45px;
}
.colorRed {
  color: #ff0000;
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
