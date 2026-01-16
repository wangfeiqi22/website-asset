<template>
  <ElConfigProvider :locale="zhCn">
    <RouterView />
  </ElConfigProvider>
</template>

<script setup>
  import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
</script>
