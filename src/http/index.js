/**
 * ajax 请求统一配置
 */
import axios from 'axios'
import qs from 'qs'
import { ElMessage } from 'element-plus'
import { getToken, loginConfirm } from '@/util/auth'
import { frontendDownload, isFunction } from '@web-utils/core'
import { apiUrl } from '@/config'
import { useUserStore } from '@/store/userStore'

let tipsShowing = false

let http = null

// 创建统一配置的axios实例
export function createHttpClient(apiUrl) {
  const client = axios.create({
    timeout: 5 * 60000,
    baseURL: apiUrl
  })

  // 发起请求之前
  client.interceptors.request.use(
    config => config, // 成功回调
    error => Promise.reject(error) // 出错回调
  )

  // 请求完成之后
  client.interceptors.response.use(
    response => {
      // 没有发生网络错误且请求响应码 -> status >= 200 && status < 300
      if (['text', 'blob'].includes(response.config.responseType)) {
        return Promise.resolve(response)
      } else if (response.config.common) {
        return Promise.resolve(response)
      } else if (response.data.code >= 0) {
        // 服务端定义的响应 code 大于等于 0 时请求成功
        return Promise.resolve(response.data)
      } else if (response.data.code === -2) {
        // 服务端定义的响应 code 等于 -2 时请求表示请求超时
        ElMessage.error({ message: '请求超时,请检查网络或联系管理员！' })
        return Promise.reject(response.data)
      } else {
        ElMessage.error({ message: response.data.message })
        return Promise.reject(response.data)
      }
    },
    async error => {
      // 发生网络错误或响应码不在设定范围内
      // if (import.meta.env.DEV) {
      //   console.error(JSON.stringify(error, null, '  '))
      // }
      if (error && error.response) {
        // 响应码不在设定范围内
        let message = ''
        const { status } = error.response
        switch (status) {
          case 401:
            return invalidToken(error)
          case 403:
            message = '无权限！'
            break
          case 429:
            message = '访问太过频繁，请稍后再试！'
            break
          case 404:
            message = '找不到服务，请稍后再试！'
            break
          case 500:
            message = '系统错误！'
            break
          default:
            message = error.response.data.message ?? '服务器错误'
            break
        }
        if (error.config.config?.showErrorTips === false) {
          return Promise.reject(error)
        } else {
          return showErrorTips(error, message, error.config.config)
        }
      } else if (error && error.config) {
        // 发生网络错误
        if (error.code === 'ECONNABORTED' && error.message.indexOf('timeout') > -1) {
          return showErrorTips(error, '请求超时,请检查网络或联系管理员！', error.config.config)
        } else if (error.config.url.indexOf('auth/current/user') > -1 && !error.config.headers.Authorization) {
          // 获取当前用户信息且 token 为空直接跳转到登录页面
          return invalidToken(error)
        } else if (error.config.url.indexOf('auth/current/user') > -1) {
          // 获取当前用户信息
          return showErrorTips(error, '连接服务器失败，请刷新页面重试。如刷新多次后仍然无法连接，请检查网络或联系管理员！', error.config.config)
        } else if (error.config.url.indexOf('auth/login/token') > -1) {
          // 登录
          return showErrorTips(error, '服务不可用，请检查网络或联系管理员！', error.config.config)
        } else {
          // 其他网络请求
          return showErrorTips(error, '连接服务器失败,请检查网络或联系管理员！', error.config.config)
        }
      } else {
        // 离线模式
        return Promise.reject(new Error('当前处于离线模式！'))
      }
    }
  )

  http = client
}

createHttpClient(apiUrl)

/**
 *
 * @param data
 * @returns {string}
 */
function toFormFormat(data) {
  return qs.stringify(data, { arrayFormat: 'brackets' })
}

/**
 * 显示错误提示信息,防止连续弹出提示
 * @param error Error对象
 * @param message 错误提示信息
 * @param options options
 * @returns {Promise<Error>}
 */
function showErrorTips(error, message, { duration = 5000, durationFunc } = {}) {
  if (!tipsShowing) {
    tipsShowing = true
    let d = duration
    if (isFunction(durationFunc)) {
      d = durationFunc(error)
    }
    ElMessage.error({
      message,
      duration: d,
      showClose: d === 0,
      onClose: () => {
        tipsShowing = false
      }
    })
  }
  return Promise.reject(error)
}

/**
 * token 失效处理逻辑
 * @param error Error对象
 * @returns {Promise<never>}
 */
function invalidToken(error) {
  const store = useUserStore()
  if (store.tokenValid) {
    store.invalidToken()
  }
  return loginConfirm(error)
}

/**
 * get 请求
 * @param url{String} 请求路径
 * @param params{Object} 参数(query)
 * @returns {Promise<ResponseResult>} 请求结果
 */
export function httpGet(url, params = {}) {
  return http.get(url, {
    params: { ...params, ts: Date.now() },
    headers: { ...defaultHeaders() }
  })
}

/**
 * post 请求
 * @param url{String} 请求路径
 * @param data{Object} post参数(payload)
 * @param form{Boolean} 是否使用表单方式提交数据,默认否
 * @param params{Object} 路径参数(query)
 * @param config
 * @returns {Promise<ResponseResult>} 请求结果
 */
export function httpPost(url, data = {}, form = false, params = {}, config) {
  const headers = { ...defaultHeaders() }
  if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8'
    data = toFormFormat(data)
  }
  return http.post(url, data, { headers, params, config })
}

/**
 * put 请求
 * @param url{String} 请求路径
 * @param data{Object} put参数(payload)
 * @param form{Boolean} 是否使用表单方式提交数据,默认否
 * @param params{Object} 路径参数(query)
 * @returns {Promise<ResponseResult>} 请求结果
 */
export function httpPut(url, data = {}, form = false, params = {}) {
  const headers = { ...defaultHeaders() }
  if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8'
    data = toFormFormat(data)
  }
  return http.put(url, data, { headers, params })
}

/**
 * delete 请求
 * @param url{String} 请求路径
 * @param data
 * @param params{Object} 路径参数(query)
 * @param form
 * @returns {Promise<ResponseResult>}
 */
export function httpDelete(url, data, params = {}, form = true) {
  const headers = { ...defaultHeaders() }
  if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8'
    data = toFormFormat(data)
  }
  return http.delete(url, {
    params,
    data,
    headers
  })
}

/**
 * 文件上传
 * @param url {String} 上传地址
 * @param file {File} 文件
 * @param options {Object} 附加选项{data:{},headers:{},onprogress:function(progressEvent){}}
 * @returns {Promise<ResponseResult>}
 */
export function upload(url, file, options = {}) {
  const headers = { ...defaultHeaders(), 'Content-Type': 'multipart/form-data', ...(options.headers || {}) }
  const formData = new FormData()
  // 附加额外数据
  if (options.data) {
    Object.keys(options.data).forEach(key => {
      formData.append(key, options.data[key])
    })
  }
  // 添加文件
  formData.append('file', file, file.name)
  return http.post(url, formData, {
    headers,
    timeout: 0,
    onUploadProgress: options.onprogress
  })
}

/**
 * 文件下载
 * @param url {String} 下载地址
 * @param options {Object} 附加选项{params:{},data:{},headers:{},onprogress:function(progressEvent){}}
 * @returns {Promise<void>}
 */
export async function download(url, options = {}) {
  const headers = { ...defaultHeaders(), Accept: '*/*', ...(options.headers || {}) }
  const config = {
    headers,
    timeout: 0,
    onDownloadProgress: options.onprogress,
    params: options.params,
    responseType: 'blob'
  }
  let res
  if (options.post) {
    res = await http.post(url, options.data, config)
  } else {
    res = await http.get(url, config)
  }
  const blob = res.data
  const fileName = res.headers.filename || options.fileName || getFileName(res.headers['content-disposition']) || '未命名'
  frontendDownload(fileName, blob)
  return res
}

function getFileName(fileName) {
  if (!fileName) {
    return fileName
  }
  const arr = fileName.split(';')
  const obj = {}
  for (let i = 0; i < arr.length; i++) {
    const e = arr[i]
    const kv = e?.split('=')
    obj[kv?.[0]] = decodeURIComponent(kv?.[1] ?? '')
  }
  return obj.filename
}

/**
 * 获取默认请求头信息
 * @returns {{Authorization: string}}
 */
function defaultHeaders() {
  const token = getToken()
  const headers = { Authorization: '' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}
