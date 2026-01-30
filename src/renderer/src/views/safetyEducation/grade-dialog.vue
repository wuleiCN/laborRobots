<!-- @format -->

<template>
  <el-dialog
    v-model="centerDialogVisible"
    custom-class="grade-dialog"
    width="448"
    align-center
    center
    :append-to-body="false"
  >
    <div class="grade-box-centent">
      <div class="grade-box">
        <div class="grade-title">您的工种试题考试结果为：</div>
        <div class="grade-fraction" :style="{ color: count >= 80 ? '#67C23A' : '#F56C6C' }">
          {{ count }}分
        </div>
      </div>
      <img class="grade-xianxian" src="../../assets/safetyEducation/grade-xianxian@2x.png" />
    </div>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
defineOptions({
  name: 'GradeDialog'
})
const count = ref(0)
const centerDialogVisible = ref(false)
const openDialog = (e) => {
  count.value = e
  centerDialogVisible.value = true
}
defineExpose({
  openDialog
})
</script>
<style lang="scss" scoped>
.grade-box-centent {
  position: relative;
  .grade-box {
    width: 416px;
    height: 347px;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-weight: 500;
    .grade-title {
      font-size: 25px;
      margin-top: 51px;
    }
    .grade-fraction {
      font-size: 45.85px;
      margin-top: 32px;
    }
  }
  .grade-xianxian {
    position: absolute;
    bottom: 0;
    left: 5px;
    width: 118px;
    height: 190px;
  }
}
</style>
