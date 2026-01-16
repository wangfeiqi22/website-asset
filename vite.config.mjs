import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import viteCompression from 'vite-plugin-compression'
// import Icons from 'unplugin-icons/vite'
// import IconsResolver from 'unplugin-icons/resolver'
import { resolve, parse } from 'path'
import fg from 'fast-glob'

const assetsDir = 'public'

const files = fg.sync(['*.html', '!index.html'], { cwd: __dirname, absolute: true })
const pages = {}
files.forEach(file => {
  const result = parse(file)
  pages[result.name] = file
})

const server = 'http://localhost:8080'

export default defineConfig({
  envDir: 'env',
  server: {
    port: 3000,
    proxy: {
      '/api': server,
      '/public/res': server
    }
  },
  build: {
    assetsDir,
    outDir: 'target/classes/static',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        ...pages
      },
      output: {
        entryFileNames: `${assetsDir}/js/[hash].js`,
        chunkFileNames: `${assetsDir}/js/[hash].js`,
        assetFileNames: `${assetsDir}/[ext]/[hash][extname]`,
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('element-plus')) {
              return 'element-plus'
            }
            if (id.includes('vue')) {
              return 'vue'
            }
            return 'vendor'
          }
        }
      }
    }
  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
          // 将所有带短横线的标签名都视为自定义元素
          isCustomElement: tag => ['font'].includes(tag)
        }
      }
    }),
    vueJsx(),
    AutoImport({
      // 自动导入 Element Plus 相关函数，如：ElMessage, ElMessageBox... (带样式)
      resolvers: [
        ElementPlusResolver()
        // 自动导入图标组件
        // IconsResolver({
        //   prefix: 'Icon',
        // })
      ]
    }),
    Components({
      resolvers: [
        // 自动导入图标组件
        // IconsResolver({
        //   enabledCollections: ['ep'],
        // }),
        // 自动导入 Element Plus 组件
        ElementPlusResolver()
      ]
    }),
    viteCompression({
      verbose: true,
      disable: false,
      threshold: 10240,
      algorithm: 'gzip',
      ext: '.gz'
    })
    // Icons({
    //   autoInstall: true,
    // })
  ],
  resolve: {
    alias: {
      '@': resolve('src'),
      'vue': 'vue/dist/vue.esm-bundler.js'
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import "@/assets/styles/color.scss";
@import "@/assets/styles/mixin.scss";`
      }
    }
  }
})
