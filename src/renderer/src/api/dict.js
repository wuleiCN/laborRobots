import { http } from '../utils/http'

/** 获取字典*/
export const dictList = (data) => {
  return http.request('post', '/dictionaries/optionList', { data })
}
