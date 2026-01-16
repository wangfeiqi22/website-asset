<template>
  <ElCard shadow="always" style="transition: none" :class="['full-screen-card', { 'full-screen-fill': fullScreen }]">
    <template #header>
      <slot name="header">
        <div class="flex-row vertical-center">
          {{ cardTitle }}
          <ElButton
            class="action-button"
            style="margin-left: auto;"
            type="text"
            :title="fullScreen ? '还原' : '最大化'"
            :icon="fullScreen ? 'CopyDocument' : 'FullScreen'"
            @click="toggle" />
        </div>
      </slot>
    </template>
    <template #default>
      <slot></slot>
    </template>
  </ElCard>
</template>

<script>
  export default {
    name: 'FullScreenCard',
    props: {
      cardTitle: String,
      modelValue: Boolean
    },
    emits: ['update:modelValue'],
    data() {
      return {
        fullScreen: false,
        bodyOverflow: ''
      }
    },
    watch: {
      modelValue: {
        immediate: true,
        handler(newVal) {
          this.fullScreen = newVal
        }
      }
    },
    methods: {
      toggle() {
        this.fullScreen = !this.fullScreen
        if (this.fullScreen) {
          this.bodyOverflow = document.body.style.overflow
          document.body.style.overflow = 'hidden'
        } else {
          document.body.style.overflow = this.bodyOverflow
        }
        this.$emit('update:modelValue', this.fullScreen)
      }
    }
  }
</script>

<style lang="scss">
  .full-screen-card {
    @include flex-column;
    background-color: #0a1f35; // Tech dark blue
    border: 1px solid #1b3a5b;
    color: #e0e0e0;

    .action-button {
      float: right;
      padding: 3px 0;
      font-size: 16px;
      color: #00f2ff; // Tech cyan
      &:hover {
        color: #fff;
        text-shadow: 0 0 5px #00f2ff;
      }
    }

    .el-card__header{
      padding: 10px 15px;
      background-color: #050d19;
      border-bottom: 1px solid #1b3a5b;
      color: #00f2ff;
      font-weight: bold;
      letter-spacing: 1px;
    }

    &.full-screen-fill {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 100;
      width: 100% !important;
      height: 100% !important;
    }

    .el-card__body {
      padding: 4px;
      background-color: #0a1f35;
      @include flex-item-relative;
    }
  }
</style>
