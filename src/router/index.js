import { isConfirmLogin, loginConfirm } from '@/util/auth'
import { createRouter, createWebHashHistory, isNavigationFailure } from 'vue-router'
import { useUserStore } from '@/store/userStore'
import { loginPath, whiteList } from '@/config'
import { ElMessage } from 'element-plus'

const router = createRouter({
  history: createWebHashHistory('/'),
  routes: [
        {
      path: '/',
      component: () => import('@/views/Dashboard.vue'),
      meta: {
        secured: true
      }
    },
    {
      path: `/${loginPath}`,
      component: () => import('@/views/login/Login.vue')
    }
  ]
})

const isUnInterceptRoute = (route) => whiteList.includes(route.path) || route.meta.secured !== true

const isInterceptRoute = (route) => !isUnInterceptRoute(route)

router.beforeEach(async (to, from) => {
  // console.log(from.path, to.path)
  const store = useUserStore()
  window.document.querySelector('html').scrollTop = 0
  if (isInterceptRoute(to)) {
    if (store.empty) {
      // 没有获取当前用户信息要向后台获取
      try {
        await store.getContext()
      } catch (e) {
        return isConfirmLogin(e)
      }
    }
    if (!store.tokenValid) {
      try {
        await loginConfirm(new Error('token 已失效 ！'))
      } catch (e) {
        return isConfirmLogin(e)
      }
    }
  }
})

router.onError((error) => {
  if (isNavigationFailure(error)) {
    ElMessage.error({ message: '页面加载失败！' })
  } else {
    // console.error(error.message)
  }
})

export default router
