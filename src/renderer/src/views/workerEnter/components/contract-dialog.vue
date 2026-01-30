<!-- eslint-disable vue/no-v-html -->
<template>
  <div class="contract-dialog-div">
    <el-dialog
      v-model="centerDialogVisible"
      custom-class="contract-dialog"
      width="600"
      align-center
      center
      :append-to-body="false"
    >
      <el-scrollbar height="600px">
        <div v-html="contract" />
      </el-scrollbar>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineOptions({
  name: 'ContractDialog'
})

let contract = ref('')
const centerDialogVisible = ref(false)
const openDialog = async (content) => {
  contract.value = content
  centerDialogVisible.value = true
  console.log('content', content)
}
defineExpose({
  openDialog
})
</script>
