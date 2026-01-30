import { createRouter, createWebHashHistory } from 'vue-router'

/** 原始静态路由（未做任何处理） */
const routes = [
  {
    path: '/',
    redirect: '/home' // 根路径重定向到 home
  },
  {
    path: '/home',
    name: 'home',
    component: () => import('@/views/home/index.vue')
  },
  {
    path: '/workerEnter',
    name: 'workerEnter',
    component: () => import('@/views/workerEnter/index.vue')
  },
  {
    path: '/faceRecognition',
    name: 'faceRecognition',
    component: () => import('@/views/workerEnter/face-recognition.vue')
  },
  {
    path: '/personalInformation',
    name: 'personalInformation',
    component: () => import('@/views/workerEnter/personal-information.vue')
  },
  {
    path: '/workInformation',
    name: 'workInformation',
    component: () => import('@/views/workerEnter/work-information.vue')
  },
  {
    path: '/entryContract',
    name: 'entryContract',
    component: () => import('@/views/workerEnter/entry-contract.vue')
  },
  {
    path: '/signContract',
    name: 'signContract',
    component: () => import('@/views/workerEnter/sign-contract.vue')
  },
  {
    path: '/completeContract',
    name: 'completeContract',
    component: () => import('@/views/workerEnter/complete-contract.vue')
  },
  {
    path: '/safetyEducation',
    name: 'safetyEducation',
    component: () => import('@/views/safetyEducation/index.vue')
  },
  {
    path: '/playPage',
    name: 'playPage',
    component: () => import('@/views/safetyEducation/play-page.vue')
  },
  {
    path: '/examPage',
    name: 'examPage',
    component: () => import('@/views/safetyEducation/exam-page.vue')
  },
  {
    path: '/exitInformation',
    name: 'exitInformation',
    component: () => import('@/views/workerEnter/exit-information.vue')
  },
  {
    path: '/userInfo',
    name: 'userInfo',
    component: () => import('@/views/user/index.vue')
  },
  {
    path: '/attendanceRecord',
    name: 'attendanceRecord',
    component: () => import('@/views/user/attendance-record.vue')
  },
  {
    path: '/salaryInquiry',
    name: 'salaryInquiry',
    component: () => import('@/views/user/salary-inquiry.vue')
  },
  {
    path: '/trainingResults',
    name: 'trainingResults',
    component: () => import('@/views/user/training-results.vue')
  },
  {
    path: '/deviceSet',
    name: 'deviceSet',
    component: () => import('@/views/deviceSet/index.vue')
  },
  {
    path: '/sys',
    name: 'sys',
    component: () => import('@/views/sys/index.vue')
  },
  {
    path: '/passWord',
    name: 'passWord',
    component: () => import('@/views/passWord/index.vue')
  },
  {
    path: '/standbyPage',
    name: 'standbyPage',
    component: () => import('@/views/standbyPage/index.vue')
  }
]

/** 创建路由实例 */
export const router = createRouter({
  history: createWebHashHistory(),
  routes: routes,
  strict: true,
  scrollBehavior(to, from, savedPosition) {
    return new Promise((resolve) => {
      if (savedPosition) {
        return savedPosition
      } else {
        if (from.meta.saveSrollTop) {
          const top = document.documentElement.scrollTop || document.body.scrollTop
          resolve({ left: 0, top })
        }
      }
    })
  }
})

export default router
