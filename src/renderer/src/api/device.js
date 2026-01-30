import { http } from '../utils/http'

export const getDeviceId = (data) => {
  return http.request('post', '/deviceConfig/getDeviceId', { data })
}

export const getSecretKey = (data) => {
  return http.request('post', '/deviceConfig/getSecretKey', { data })
}

/** 查询设备信息*/
export const detail = (data) => {
  return http.request('post', '/deviceConfig/detail', { data })
}

/** 保存修改设备信息*/
export const saveOrUpdate = (data) => {
  return http.request('post', '/deviceConfig/saveOrUpdate', { data })
}

export const truncateData = (data) => {
  return http.request('post', '/deviceConfig/truncateData', { data })
}
