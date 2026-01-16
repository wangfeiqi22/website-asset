import { defineStore } from 'pinia'
import { clearToken, getToken, setToken } from '@/util/auth'
import { isString } from '@web-utils/core'
import { maxBy } from 'lodash-es'
import { login, logout, getContext } from '@/api'

export const useUserStore = defineStore('user', {
  state() {
    return {
      token: '',
      tokenValid: false,
      empty: true,
      authorities: [],
      id: 2,
      createdAt: '2021-12-27 17:29:49',
      updatedAt: null,
      password: null,
      username: 'root',
      accountNonExpired: true,
      accountNonLocked: true,
      credentialsNonExpired: true,
      enabled: true
    }
  },
  getters: {
    access() {
      return this.authorities.map(item => item.authority)
    }
  },
  actions: {
    /**
     * 登录
     * @param commit
     * @param username
     * @param password
     * @param key
     * @param verifyCode
     * @param auto
     * @returns {Promise<AxiosResponse<any>>}
     */
    async handleLogin({ username, password, key, verifyCode, auto }) {
      try {
        username = username.trim()
        const res = await login({ username, password, key, verifyCode })
        if (res) {
          this.clear()
          const token = res.data
          this.setToken({ token, auto })
          this.validToken()
          return Promise.resolve(res)
        }
        return Promise.reject(res)
      } catch (e) {
        return Promise.reject(e)
      }
    },
    /**
     * 退出登录
     * @returns {Promise<{message: string}>}
     */
    async handleLogout() {
      try {
        if (this.tokenValid) {
          if (getToken()) {
            await logout()
          }
        }
        this.invalidToken()
        this.clear()
        return Promise.resolve({ message: 'success' })
      } catch (e) {
        return Promise.reject(e)
      }
    },
    async getContext() {
      try {
        const res = await getContext()
        const { code, data } = res
        if (code === 0) {
          this.notEmpty()
          this.validToken()
          this.updateContext(data)
          return Promise.resolve(res)
        }
        return Promise.reject(res)
      } catch (e) {
        return Promise.reject(e)
      }
    },
    setToken({ token, auto }) {
      this.token = token
      setToken(token, auto)
    },
    notEmpty() {
      this.empty = false
    },
    invalidToken() {
      this.tokenValid = false
    },
    validToken() {
      this.tokenValid = true
    },
    addAuthority(authority) {
      if (isString(authority)) {
        const index = this.authorities.findIndex(value => value.authority === authority)
        if (index < 0) {
          const max = maxBy(this.authorities, value => Number(value.authorityId))
          this.authorities.push({
            authorityId: max ? `${Number(max.authorityId) + 1}` : '1',
            authority,
            expireTime: null,
            owner: 'user',
            isExpired: false
          })
        }
      } else {
        this.authorities.push(authority)
      }
    },
    removeAuthority(authority) {
      const auth = isString(authority) ? authority : authority.authority
      this.authorities = this.authorities.filter(value => value.authority !== auth)
    },
    updateContext(partial = {}) {
      this.token = getToken()
      for (const key in partial) {
        this[key] = partial[key]
      }
    },
    clear() {
      clearToken()
      this.token = ''
      this.tokenValid = false
      this.empty = true
    }
  }
})
