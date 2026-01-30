import { http } from '../utils/http'

export const fgIdCardImg = (data) => {
  return http.request('get', `/projectWorkers/fgIdCardImg?url=${data}`)
}

export function proSelectList(data) {
  return http.request('post', '/construction/listByProId', { data })
}

export function teamList(data) {
  return http.request('post', '/team/getListByConsId', { data })
}

export function saveOrUpdate(data) {
  return http.request('post', '/projectWorkers/saveOrUpdate', { data })
}

export function contractPrint(data) {
  return http.request('post', '/contract/print', { data })
}

export function contractExit(data) {
  return http.request('post', '/api/exit/print', { data })
}

export function getFingerprintImg(data) {
  return http.request('get', '/fingerprint/getFingerprintImg', { data })
}

export function contractTemplate(data) {
  return http.request('get', `/contract/template?templateType=${data}`)
}

export function detail(data) {
  return http.request('post', '/projectWorkers/detail', { data })
}

export function contractNo(data) {
  return http.request('post', '/contract/contractNo', { data })
}

export function exitNo(data) {
  return http.request('post', '/api/exit/exitNo', { data })
}

export function saveOrUpdateContract(data) {
  return http.request('post', '/contract/saveOrUpdate', { data })
}

export function exitContract(data) {
  return http.request('post', '/api/exit/saveOrUpdate', { data })
}

export function getOut(data) {
  return http.request('post', '/projectWorkers/getOut', { data })
}

export function recordList(data) {
  return http.request('post', '/attendanceRecord/records', { data })
}

export function salaryInfo(params) {
  return http.request('get', '/salary/info', { params })
}
