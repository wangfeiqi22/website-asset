import { httpPost } from '@/http'
import { apiUrl } from '@/config'

/**
 *
 * @param feedback
 * @returns {Promise<ResponseResult>}
 */
export const saveFeedback = feedback => httpPost(`${apiUrl}anonymous/feedback`, feedback)

/**
 *
 * @param contact
 * @returns {Promise<ResponseResult>}
 */
export const saveContact = contact => httpPost(`${apiUrl}anonymous/contact`, contact)
