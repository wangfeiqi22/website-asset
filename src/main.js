import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { createPinia } from 'pinia'
import '@/assets/styles/index.scss'
import { server } from '@/config'
import { getDeviceId } from '@/util/auth'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/theme-chalk/el-overlay.css'
import 'element-plus/theme-chalk/el-alert.css'
import 'element-plus/theme-chalk/el-message-box.css'
import 'element-plus/theme-chalk/el-message.css'
import 'element-plus/theme-chalk/el-button.css'
import { ElMessage, ElMessageBox, ElLoading, ElNotification } from 'element-plus'

async function initApp() {
  if (import.meta.env.PROD && window.location.hostname.indexOf('dwork2data.com') > -1) {
    document.domain = 'dwork2data.com'
  }

  getDeviceId()

  const app = createApp(App)

  app.use(ElMessage)
  app.use(ElMessageBox)
  app.use(ElLoading)
  app.use(ElNotification)

  app.config.globalProperties.$attachmentServer = import.meta.env.VITE_APP_ATTACHMENT_SERVR || `${server}attachment/`
  app.config.globalProperties.$dworkServer = import.meta.env.VITE_APP_DWORK_SERVR || 'http://10.1.10.173:32284/'

  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
  }

  const pinia = createPinia()
  app.use(pinia)
  app.use(router)

  try {
    await router.isReady()
  } catch (e) {
    console.error(e)
  }

  app.mount('#app')
}

;(async () => {
  try {
    await initApp()
  } catch (e) {
    console.error(e)
  }
})()
