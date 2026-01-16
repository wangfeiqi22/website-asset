import { getOrigin } from '@web-utils/core'

export const server = `${getOrigin()}${import.meta.env.BASE_URL || '/'}`

export const apiUrl = import.meta.env.VITE_APP_API_SERVR || `${server}api/`

export const loginPath = 'login'

export const whiteList = [`/${loginPath}`, '/ssoLogin', '/404', '/403', '/500']