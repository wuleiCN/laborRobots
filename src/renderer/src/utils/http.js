import Axios from 'axios'
// import getToken from './auth'

// 相关配置请参考：www.axios-js.com/zh-cn/docs/#axios-request-config-1
const defaultConfig = {
  // 请求超时时间
  timeout: 10000,
  headers: {
    Accept: 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
}

export const baseUrlApi = (url) => {
  return `http://127.0.0.1:8070${url}`
}

class EleHttp {
  constructor() {
    this.#httpInterceptorsRequest()
    this.#httpInterceptorsResponse()
  }

  /** `token`过期后，暂存待执行的请求 */
  // static #requests = []

  /** 防止重复刷新`token` */
  // static #isRefreshing = false

  /** 初始化配置对象 */
  static #initConfig = {}

  /** 保存当前`Axios`实例对象 */
  static axiosInstance = Axios.create(defaultConfig)

  /** 请求拦截 */
  #httpInterceptorsRequest() {
    EleHttp.axiosInstance.interceptors.request.use(
      async (config) => {
        // 优先判断post/get等方法是否传入回调，否则执行初始化设置等回调
        if (typeof config.beforeRequestCallback === 'function') {
          config.beforeRequestCallback(config)
          return config
        }
        if (EleHttp.#initConfig.beforeRequestCallback) {
          EleHttp.#initConfig.beforeRequestCallback(config)
          return config
        }
        /** 请求白名单，放置一些不需要`token`的接口（通过设置请求白名单，防止`token`过期后再请求造成的死循环问题） */
        const whiteList = ['/refresh-token', '/login']
        return whiteList.some((url) => typeof config.url === 'string' && config.url.endsWith(url))
          ? config
          : new Promise((resolve) => {
              const data = ''
              if (data) {
                config.headers['token'] = data
                resolve(config)
              } else {
                resolve(config)
              }
            })
      },
      (error) => {
        return Promise.reject(error)
      }
    )
  }

  /** 响应拦截 */
  #httpInterceptorsResponse() {
    const instance = EleHttp.axiosInstance
    instance.interceptors.response.use(
      (response) => {
        const $config = response.config
        // 优先判断post/get等方法是否传入回调，否则执行初始化设置等回调
        if (typeof $config.beforeResponseCallback === 'function') {
          $config.beforeResponseCallback(response)
          return response.data
        }
        if (EleHttp.#initConfig.beforeResponseCallback) {
          EleHttp.#initConfig.beforeResponseCallback(response)
          return response.data
        }
        return response.data
      },
      (error) => {
        const $error = error
        $error.isCancelRequest = Axios.isCancel($error)
        // 所有的响应异常 区分来源为取消请求/非取消请求
        return Promise.reject($error)
      }
    )
  }

  /** 通用请求工具函数 */
  request(method, url, param, axiosConfig) {
    const config = {
      method,
      url: baseUrlApi(url),
      ...param,
      ...axiosConfig
    }

    // 单独处理自定义请求/响应回调
    return new Promise((resolve, reject) => {
      EleHttp.axiosInstance
        .request(config)
        .then((response) => {
          resolve(response)
        })
        .catch((error) => {
          reject(error)
        })
    })
  }

  /** 单独抽离的`post`工具函数 */
  post(url, params, config) {
    return this.request('post', url, params, config)
  }

  /** 单独抽离的`get`工具函数 */
  get(url, params, config) {
    return this.request('get', url, params, config)
  }
}

export const http = new EleHttp()
export const axiosInstance = EleHttp.axiosInstance
