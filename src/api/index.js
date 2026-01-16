import { httpDelete, httpGet, httpPost, httpPut } from '@/http'
import { apiUrl } from '@/config'

/**
 * 用户登录
 * @param username
 * @param password
 * @param key
 * @param verifyCode
 * @returns {Promise<ResponseResult>}
 */
export const login = ({ username, password, key, verifyCode }) =>
  httpPost(
    `${apiUrl}auth`,
    {
      username,
      password,
      key,
      verifyCode
    },
    true
  )

/**
 *
 * @returns {Promise<ResponseResult>}
 */
export const logout = () => httpPost(`${apiUrl}logout`)

/**
 * 获取用户信息
 * @returns {Promise<ResponseResult>}
 */
export const getContext = () => httpGet(`${apiUrl}context`)

/**
 *
 * @param key
 * @returns {Promise<ResponseResult>}
 */
export const getVerifyCode = key => httpGet(`${apiUrl}auth/verifyCode`, { key })

/**
 *
 * @param token
 * @returns {Promise<ResponseResult>}
 */
export const removeContext = token => httpPut(`${apiUrl}context`, null, false, { token })

/**
 *
 * @returns {Promise<ResponseResult>}
 */
export const getAllContext = () => httpGet(`${apiUrl}context/all`)

/**
 *
 * @param page
 * @returns {Promise<ResponseResult>}
 */
export const getAccessLogPage = page => httpPost(`${apiUrl}access-log/page`, page)

/**
 *
 * @returns {Promise<ResponseResult>}
 */
export const getAccessLogCount = () => httpGet(`${apiUrl}access-log/count`)

/**
 *
 * @returns {Promise<ResponseResult>}
 */
export const getAccessLogTop10 = () => httpGet(`${apiUrl}access-log/top10`)

/**
 *
 * @param page
 * @returns {Promise<ResponseResult>}
 */
export const getFeedbackPage = page => httpPost(`${apiUrl}feedback/page`, page)

/**
 *
 * @returns {Promise<ResponseResult>}
 */
export const getFeedbackCount = () => httpGet(`${apiUrl}feedback/count`)

/**
 *
 * @param page
 * @returns {Promise<ResponseResult>}
 */
export const getContactPage = page => httpPost(`${apiUrl}contact/page`, page)

/**
 *
 * @returns {Promise<ResponseResult>}
 */
export const getContactCount = () => httpGet(`${apiUrl}contact/count`)

/**
 *
 * @param page
 * @returns {Promise<ResponseResult>}
 */
export const getLoginLimitPage = page => httpPost(`${apiUrl}login-limit/page`, page)

/**
 *
 * @param ids
 * @returns {Promise<ResponseResult>}
 */
export const deleteLoginLimit = ids => httpDelete(`${apiUrl}login-limit`, { ids })

/**
 *
 * @param page
 * @returns {Promise<ResponseResult>}
 */
export const getLoginLogPage = page => httpPost(`${apiUrl}login-log/page`, page)
