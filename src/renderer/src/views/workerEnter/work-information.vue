<template>
  <ReTopBar />
  <div class="work-informa-box">
    <div class="info-wrap">
      <div class="info-wrap-form">
        <div class="form-titel">· 请选择您的工班信息 ·</div>
        <el-form
          ref="ruleFormRef"
          style="max-width: 600px"
          :model="ruleForm"
          label-width="auto"
          label-position="left"
          class="informa-ruleForm"
        >
          <el-form-item label="参建单位：" prop="constructionId">
            <el-select
              v-model="ruleForm.constructionId"
              placeholder="请选择"
              :props="props"
              :options="unitsOptions"
              @change="(e) => selectWorkInfo(e)"
            />
          </el-form-item>
          <el-form-item label="是否关键岗：" prop="workerRole">
            <el-radio-group v-model="ruleForm.workerRole" size="large" @change="changeWorkerRole">
              <el-radio label="10">是</el-radio>
              <el-radio label="20">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="!isWorkerRole" label="所属班组：" prop="teamId">
            <el-select
              v-model="ruleForm.teamId"
              :props="props"
              placeholder="请选择"
              :options="teamOptions"
              @change="(e) => selectTeam(e)"
            />
          </el-form-item>
          <el-form-item v-if="!isWorkerRole" label="是否班组长：" prop="isTeam">
            <el-radio-group v-model="ruleForm.isTeam" size="large">
              <el-radio label="1">是</el-radio>
              <el-radio label="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="从事工种：" prop="jobName">
            <el-select
              v-model="ruleForm.jobName"
              :props="props"
              placeholder="请选择"
              :options="jobOptions"
            />
          </el-form-item>
          <el-form-item label="学历：" prop="education">
            <el-select
              v-model="ruleForm.education"
              :props="props"
              placeholder="请选择"
              :options="educationOptions"
            />
          </el-form-item>
          <el-form-item label="政治面貌：" prop="politicalOutlook">
            <el-select
              v-model="ruleForm.politicalOutlook"
              :props="props"
              placeholder="请选择"
              :options="politicalOptions"
            />
          </el-form-item>
          <el-form-item label="进场日期：" prop="startTime">
            <el-date-picker
              v-model="ruleForm.startTime"
              type="startTime"
              value-format="YYYY-MM-DD"
              placeholder="请选择"
            />
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
  <div
    class="round-button btn pointer"
    :class="{ 'shake-horizontal': finished }"
    @click="toContract"
  >
    <img src="../../assets/wokerEnter/next-btn@2x.png" />
    <div>下一步</div>
  </div>
  <ReBottomBar :is-consult="false" />
</template>
<script setup>
import ReTopBar from '../../components/ReTopBar/index.vue'
import ReBottomBar from '../../components/ReBottomBar/index.vue'
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'
import { proSelectList, teamList, saveOrUpdate, detail, getOut } from '@/api/user.js'
import { dictList } from '@/api/dict.js'
import { dictList as workTypeList } from '@/api/dict.js'
import { useWorkerStore } from '../../store/modules/worker.js'
import { ElLoading } from 'element-plus'
import { showSuccess, showFail } from '@/components/ReToast/toast.js'
import { validate } from '@/utils/validate.js'
import { storeToRefs } from 'pinia'

defineOptions({
  name: 'WorkInformation'
})
const projectId = localStorage.getItem('projectId')
const workerStore = useWorkerStore()
const { worker: ruleForm } = storeToRefs(workerStore) // 👈 响应式解构
const isWorkerRole = ref(false)
const finished = ref(false)
const props = {
  value: 'id',
  label: 'label',
  options: 'options'
}
const router = useRouter()

const unitsOptions = ref([])
const teamOptions = ref([])
const jobOptions = ref([])
const educationOptions = ref([])
const politicalOptions = ref([])
let loading = null

const rules = {
  constructionId: [{ required: true, message: '参建单位不能为空' }],
  workerRole: [{ required: true, message: '是否关键岗不能为空' }],
  teamId: [{ required: true, message: '所属班组不能为空' }],
  isTeam: [{ required: true, message: '是否班组长不能为空' }],
  jobName: [{ required: true, message: '从事工种不能为空' }],
  education: [{ required: true, message: '学历不能为空' }],
  politicalOutlook: [{ required: true, message: '政治面貌不能为空' }],
  startTime: [{ required: true, message: '进场日期不能为空' }]
}
const rules1 = {
  constructionId: [{ required: true, message: '参建单位不能为空' }],
  workerRole: [{ required: true, message: '是否关键岗不能为空' }],
  jobName: [{ required: true, message: '从事工种不能为空' }],
  education: [{ required: true, message: '学历不能为空' }],
  politicalOutlook: [{ required: true, message: '政治面貌不能为空' }],
  startTime: [{ required: true, message: '进场日期不能为空' }]
}

const getProSelectList = () => {
  return proSelectList({
    id: projectId
  }).then((res) => {
    if (res.code === 1000) {
      const r = res.result
      unitsOptions.value = r.map((m) => {
        return {
          id: m.id,
          label: m.construction.constructionName
        }
      })
    }
  })
}
const getTeamOption = (constructionId) => {
  teamList({
    constructionId,
    projectId
  }).then((res) => {
    if (res.code === 1000) {
      const r = res.result
      teamOptions.value = r.map((m) => {
        return {
          id: m.id,
          label: m.teamName
        }
      })
    }
  })
}
const getEduAndPolOption = () => {
  dictList({
    category: 'cultureLevelType'
  }).then((res) => {
    if (res.code === 1000) {
      const r = res.result
      educationOptions.value = r.map((m) => {
        return {
          id: m.id,
          label: m.title
        }
      })
    }
  })
  dictList({
    category: 'politicsType'
  }).then((res) => {
    if (res.code === 1000) {
      const r = res.result
      politicalOptions.value = r.map((m) => {
        return {
          id: m.id,
          label: m.title
        }
      })
    }
  })
}
const getWorkTypeList = (category) => {
  workTypeList({
    category
  }).then((res) => {
    if (res.code === 1000) {
      const r = res.result
      jobOptions.value = r.map((m) => {
        return {
          id: m.id,
          label: m.title
        }
      })
    }
  })
}
const selectWorkInfo = (id) => {
  ruleForm.value.teamId = ''
  getTeamOption(id)
}
const changeWorkerRole = () => {
  ruleForm.value.jobName = ''
  if (ruleForm.value.workerRole === '20') {
    isWorkerRole.value = false
  } else if (ruleForm.value.workerRole === '10') {
    isWorkerRole.value = true
  } else {
    return
  }
  const s = isWorkerRole.value ? 'workKeyType' : 'workType'
  ruleForm.value.workerRole !== '' && getWorkTypeList(s)
}

const selectTeam = (e) => {
  ruleForm.value.teamName = teamOptions.value.find((f) => e === f.id).label
}

const workerDetail = () => {
  return detail({
    projectId,
    idCode: ruleForm.value.idCode
  }).then((res) => {
    if (res.code === 1000) {
      useWorkerStore().worker = res.result
      router.replace('/entryContract')
    }
  })
}
const changeFinish = () => {
  finished.value = true
  setTimeout(() => {
    finished.value = false
  }, 400)
}
const getOutFn = () => {
  return getOut({
    ...ruleForm.value,
    enterAndRetreatCondition: 1
  }).then((res) => {
    if (res.code === 1000) {
      showSuccess('进场成功')
    } else {
      showFail(res?.message || '进场失败')
      return null
    }
  })
}
const toContract = async () => {
  const r = isWorkerRole.value ? rules1 : rules
  if (validate(ruleForm.value, r)) {
    loading = ElLoading.service({
      lock: true,
      text: 'Loading',
      background: 'rgba(0, 0, 0, 0.7)'
    })
    saveOrUpdate({
      ...ruleForm.value,
      projectId
    })
      .then(async (res) => {
        loading.close()
        if (res.code === 1000) {
          await getOutFn()
          await workerDetail()
        } else {
          changeFinish()
          showFail(res?.message || '新增人员失败')
        }
      })
      .catch(() => {
        changeFinish()
        loading.close()
        showFail('新增人员失败,请稍后重试')
      })
  } else {
    changeFinish()
  }
}
onMounted(async () => {
  await getProSelectList()
  if (ruleForm.value.constructionId !== '') {
    getTeamOption(ruleForm.value.constructionId)
    const c = ruleForm.value.workerRole === '10' ? 'workKeyType' : 'workType'
    getWorkTypeList(c)
  }
  getEduAndPolOption()
})
</script>
<style lang="scss" scoped>
.work-informa-box {
  display: flex;
  width: 1260px;
  height: 575px;
  margin: 10px auto;
  border-radius: 25px;
  border-radius: 25px;
  background: linear-gradient(to bottom, #fffefe, #fffbf8, #fff8f1);
  .info-wrap {
    width: 550px;
    background: url('../../assets/wokerEnter/woker-box-bg@2x.png') no-repeat no-repeat;
    background-size: 100% 106%;
    margin-left: 50%;
    transform: translateX(-50%);
    .info-wrap-form {
      height: 520px;
      .form-titel {
        margin-top: 55px;
        font-size: 25px;
        font-weight: 500;
        color: #383838;
        text-align: center;
      }
      :deep(.informa-ruleForm) {
        width: 426px !important;
        margin: auto;
        margin-top: 20px;
        height: 455px;
        .el-form-item {
          height: 45px;
          margin-bottom: 11px;
          border-radius: 20px;
          background: linear-gradient(to right, #ffe0c1, #ffe3c0, #ffe7be);
          .el-form-item__label {
            font-size: 21px;
            color: #383838;
            font-weight: 400;
            padding: 0 12px;
          }
          .el-form-item__label-wrap {
            align-items: center;
          }
          .el-input__wrapper,
          .el-select__wrapper {
            font-size: 21px;
            border: 0;
            box-shadow: 0 0 0 0;
            background-color: rgba(255, 255, 255, 0);
          }
          .el-radio {
            .el-radio__inner {
              height: 21px;
              width: 21px;
            }
            .el-radio__label {
              font-size: 21px;
            }
          }
          .el-input__prefix-inner {
            color: #ff8d1a;
          }
        }
      }
    }
  }
  .base-text {
    font-weight: 500;
    font-size: 23px;
    color: #000000;
    line-height: 39px;
    letter-spacing: 5px;
  }
}
.round-button {
  position: fixed;
  bottom: 10px;
  right: 163px;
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
</style>
