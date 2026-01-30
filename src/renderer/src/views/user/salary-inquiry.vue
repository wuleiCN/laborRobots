<!-- @format -->

<template>
  <ReTopBar />
  <div class="salary-inquiry-box">
    <div class="salary-inquiry-left">
      <img src="../../assets/user/xianxiang-user@2x.png" alt="" />
    </div>
    <div class="salary-inquiry-rigth">
      <div class="table-box">
        <div class="table-title">
          <div class="table-item color-1 b-t-l-r"><div class="item-row">姓名</div></div>
          <div class="table-item color-1"><div class="item-row">银行名称</div></div>
          <div class="table-item color-2"><div class="item-row">所属年月</div></div>
          <div class="table-item color-2"><div class="item-row">发放工资</div></div>
          <div class="table-item color-2"><div class="item-row">状态</div></div>
          <div class="table-item color-2"><div class="item-row">备注</div></div>
          <div class="table-item color-3 b-t-r-r"><div class="item-row">处理时间</div></div>
        </div>
        <div class="table-centent">
          <div class="table-item b-b-l-r">{{ salary.realName }}</div>
          <div class="table-item">{{ salary.bankName }}</div>
          <div class="table-item">{{ salary.yearMonthF }}</div>
          <div class="table-item">{{ salary.amt }}</div>
          <div class="table-item">{{ salary.statusF }}</div>
          <div class="table-item">-</div>
          <div class="table-item b-b-r-r">{{ salary.dealTime }}</div>
        </div>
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
import { salaryInfo } from '@/api/user.js'
import { parseTime } from '@/utils/index.js'
import { useWorkerStore } from '@/store/modules/worker.js'

import { reactive, onMounted } from 'vue'
defineOptions({
  name: 'UserInfo'
})
const router = useRouter()
let salary = reactive({})
const getSalaryInfo = () => {
  salaryInfo({
    idCode: useWorkerStore().worker.idCode,
    yearMonth: parseTime(new Date(), '{y}-{m}')
  }).then((res) => {
    if (res.code === 1000 && res?.result) {
      salary = res.result[0]
    }
  })
}

const toHome = () => router.push('/home')
onMounted(() => {
  getSalaryInfo()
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
      width: 243px;
      height: 425px;
      margin-top: 125px;
      margin-left: 72px;
    }
  }
  .salary-inquiry-rigth {
    width: 953px;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    .table-box {
      width: 849px;
      height: 178px;
      font-size: 21px;
      color: #ffffff;
      font-weight: 500;
      text-align: center;
      border-radius: 25px;
      .table-item {
        width: 118px;
        background: #f9cf89;
        display: flex;
        justify-content: center;
        align-items: center;
        &:nth-child(n-1) {
          margin-right: 5px;
        }
        .item-row {
          width: 42px;
        }
      }
      .b-t-l-r {
        border-top-left-radius: 25px;
      }
      .b-t-r-r {
        border-top-right-radius: 25px;
      }
      .b-b-l-r {
        border-bottom-left-radius: 25px;
      }
      .b-b-r-r {
        border-bottom-right-radius: 25px;
      }
      .table-title {
        height: 85px;
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
        .color-1 {
          background: #ff9118;
        }
        .color-2 {
          background: #ffa90d;
        }
        .color-3 {
          background: #ffc101;
        }
      }
      .table-centent {
        height: 85px;
        display: flex;
        justify-content: space-between;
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
.user {
  bottom: 10px;
  right: 42%;
}
</style>
