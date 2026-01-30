<!-- @format -->

<template>
  <ReTopBar />
  <div class="device-set-box">
    <div class="device-set-title">
      <img src="../../assets/component/decive-icon@2x.png" alt="" />
      <span style="margin-left: 15px">考勤机</span>
    </div>
    <div class="device-set-rigth">
      <div class="table-box">
        <div class="table-title">
          <div class="table-item color-1 b-t-l-r"><div class="item-row">设备名称</div></div>
          <div class="table-item color-1"><div class="item-row">设备类型</div></div>
          <div class="table-item color-2"><div class="item-row">序列号</div></div>
          <div class="table-item color-2"><div class="item-row">TCP/IP</div></div>
          <div class="table-item color-3 b-t-r-r"><div class="item-row">最后一次在线时间</div></div>
        </div>
        <div class="table-centent">
          <div class="table-item">门禁通道1</div>
          <div class="table-item">考勤机</div>
          <div class="table-item">YZT23124</div>
          <div class="table-item">192.1681.1</div>
          <div class="table-item">2025-12-5 19：00</div>
        </div>
        <div class="table-centent">
          <div class="table-item">门禁通道1</div>
          <div class="table-item">考勤机</div>
          <div class="table-item">YZT23124</div>
          <div class="table-item">192.1681.1</div>
          <div class="table-item">2025-12-5 19：00</div>
        </div>
        <div class="table-centent">
          <div class="table-item b-b-l-r">门禁通道1</div>
          <div class="table-item">考勤机</div>
          <div class="table-item">YZT23124</div>
          <div class="table-item">192.1681.1</div>
          <div class="table-item b-b-r-r">2025-12-5 19：00</div>
        </div>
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
  <ReBottomBar ref="reBottomBarRef" :is-consult="false" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'

import { ref, onMounted } from 'vue'
defineOptions({
  name: 'DeviceSet'
})
const reBottomBarRef = ref(null)
const previousRow = () => {}
const nextRow = () => {}

onMounted(() => {})
</script>
<style lang="scss" scoped>
.device-set-box {
  width: 1260px;
  height: 551px;
  margin: 10px auto;
  border-radius: 25px;
  background-color: #ffffff;
  user-select: none;
  .device-set-title {
    width: 363px;
    font-size: 23px;
    color: #383838;
    display: flex;
    align-items: center;
    margin-left: 210px;
    display: flex;
    align-items: center;
    margin-left: 210px;
    margin-bottom: 27px;
    padding-top: 36px;
    img {
      width: 53px;
      height: 43px;
    }
  }
  .device-set-rigth {
    width: 953px;
    height: 372px;
    margin: auto;
    .table-box {
      width: 849px;
      height: 100%;
      font-size: 21px;
      color: #ffffff;
      font-weight: 500;
      text-align: center;
      border-radius: 25px;
      margin: auto;
      .table-item {
        width: 163px;
        background: #f9cf89;
        display: flex;
        justify-content: center;
        align-items: center;
        &:nth-child(n-1) {
          margin-right: 5px;
        }
        .item-row {
          width: 90px;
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
        margin-bottom: 10px;
        .table-item {
          font-size: 23px;
          color: #383838;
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
.previous {
  bottom: 10px;
  right: 463px;
}
.next {
  bottom: 10px;
  right: 163px;
}
</style>
