import Cookies from 'js-cookie'
import { ElMessageBox } from 'element-plus'
import router from '@/router'
import { getUrlQuery, hasOwn, isArray, isString } from '@web-utils/core'
import { uuid } from '@web-utils/integrations/uuid'
import { loginPath, server, whiteList } from '@/config'
import { useUserStore } from '@/store/userStore'

const TOKEN_KEY = 'web-token'
let tipsShowing = false

const ConfirmLoginSymbol = Symbol(import.meta.env.DEV ? 'confirm login' : '')

export const isConfirmLogin = (e) => ConfirmLoginSymbol in e

/**
 * 登录确认
 * @returns {Promise<void>}
 */
export async function loginConfirm(error) {
  const store = useUserStore()
  if (getToken()) {
    // token 不为空时要弹出确认对话框
    if (!tipsShowing) {
      tipsShowing = true
      try {
        if (error && error.config && error.config.url.indexOf('auth/current/user') > -1) {
          await ElMessageBox.alert('请登录', '系统提示', { closeOnHashChange: false, type: 'warning', showClose: false })
        } else {
          await ElMessageBox.confirm('请登录', '系统提示', { type: 'warning', closeOnClickModal: false, closeOnHashChange: false })
        }

        error[ConfirmLoginSymbol] = true

        store.clear()
        await toLogin()
      } catch (_) {
      }
      tipsShowing = false
    }
  } else {

    error[ConfirmLoginSymbol] = true

    await toLogin()
  }
  return Promise.reject(error)
}

/**
 * 记录 hash 并跳转到登录页
 * @returns {Promise<void>}
 */
const toLogin = () => router.replace(buildLoginRoute())

export const buildLoginRoute = () => {
  const { hash, href } = window.location

  const query = getUrlQuery(href)

  if (hash.indexOf(`#/${loginPath}`) === 0) {
    return
  }

  if (!hasOwn(query, 'redirect')) {
    localStorage.setItem('redirect', href.indexOf(`/${loginPath}`) > -1 ? server : href)
    // 白名单内的路径不用加到重定向参数上
    const query = whiteList.some(value => hash.indexOf(value) > -1) ? {} : { redirect: hash.substring(1, hash.length) }
    return { path: `/${loginPath}`, query, force: true }
  } else {
    return { path: `/${loginPath}`, force: true }
  }
}

/**
 * 设置 token
 * @param {String} token token
 * @param {Boolean} auto 是否自动过期
 */
export const setToken = (token = '', auto = true) => Cookies.set(TOKEN_KEY, token, auto ? { expires: 1 } : {})

/**
 * 清除 token
 */
export const clearToken = () => Cookies.set(TOKEN_KEY, '')

/**
 * 获取token
 * @returns {String}
 */
export const getToken = () => Cookies.get(TOKEN_KEY)

/**
 * 判断用户是否有指定的权限
 * @param {String,Array<String>} access 用户权限,字符串或数组
 */
export const hasAccess = access => {
  const store = useUserStore()
  const accesses = store.access
  if (isString(access)) {
    return accesses.includes(access)
  }
  if (isArray(access)) {
    return access.every(value => accesses.includes(value))
  }
  return false
}

export function getDeviceId() {
  let deviceId = localStorage.getItem('deviceId')
  if (!deviceId) {
    deviceId = uuid()
    localStorage.setItem('deviceId', deviceId)
  }
  return deviceId
}
