import { http } from '../utils/http'

export const videoList = (data) => {
  return http.request('post', '/video/list', { data })
}

export function permission() {
  return http.request('get', '/deviceConfig/permission')
}
