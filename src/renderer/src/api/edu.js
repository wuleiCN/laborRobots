import { http } from '../utils/http'

export const videoList = (data) => {
  return http.request('post', '/video/list', { data })
}

export const examList = (data) => {
  return http.request('post', '/exam/list', { data })
}

export const submit = (data) => {
  return http.request('post', '/exam/submit', { data })
}

export const trainList = (data) => {
  return http.request('post', '/workerTrainRecord/trainList', { data })
}
