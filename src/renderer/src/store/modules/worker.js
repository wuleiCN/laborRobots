import { defineStore } from 'pinia'
import { store } from '../index.js'

// ✅ 使用函数返回初始状态
function createInitialState() {
  return {
    worker: {
      idCode: '',
      empName: '',
      empPhon: '',
      empSex: '',
      idAgency: '',
      idValiddate: '',
      dateOfBirth: '',
      empNation: '',
      empBankname: '',
      empCardnum: '',
      idphotoScan: '',
      idphotoScan2: '',
      idAddress: '',
      faceUrl: '',
      workerRole: '',
      empNaticeplace: '',
      id: '',
      teamId: '',
      constructionId: '',
      projectId: '',
      nativePlace: '',
      startTime: '',
      endTime: '',
      isTeam: 0,
      jobName: '',
      ifContract: 1,
      accountType: '借记卡',
      accountAddress: '深圳',
      remark: '-',
      contract: 'contract_001.pdf',
      entrance: 'entrance_001.pdf',
      exeunt: 'exeunt_001.pdf',
      isTrain: 1,
      bankCardUrl: '-',
      enterAndRetreatCondition: 1,
      projectName: '-',
      constructionName: '-',
      teamName: '-',
      isMarry: 1,
      isLabunion: 1,
      education: '',
      politicalOutlook: '',
      email: 'zhangsan@example.com',
      jobNo: '-',
      jobNameDetail: '-',
      thirdCode: 'third_001'
    }
  }
}

export const useWorkerStore = defineStore('electron-worker', {
  state: () => ({
    ...createInitialState(),
    workerSignPath: '',
    workerFingerPath: '',
    photo: ''
  }),
  actions: {
    resetState() {
      // ✅ 重置整个 state
      Object.assign(this.$state, {
        ...createInitialState(),
        workerSignPath: '',
        workerFingerPath: '',
        photo: ''
      })
    },
    RESET_WORKER(data) {
      // ✅ 只更新 worker 的字段，不替换整个对象
      Object.assign(this.worker, data)
    }
  }
})

export function useWorkerStoreHook() {
  return useWorkerStore(store)
}
