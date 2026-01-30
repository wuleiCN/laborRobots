import { http } from '../utils/http'

export const upload = (data) => {
  return http.request('post', `/api/oss/upload?category=${data}`)
}
