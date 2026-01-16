<template>
  <ul class="token-list">
    <li v-for="item in tokens" :key="item.token" :class="['token-item', { active: token === item.token }]" @click="removeToken(item)">
      <span style="font-weight: bold">{{ item.securityContext.username }}</span>
      :
      <span>{{ item.token }}</span>
    </li>
  </ul>
</template>

<script>
  import { getAllContext, removeContext } from '@/api'
  import { mapState, mapActions } from 'pinia'
  import { useUserStore } from '@/store/userStore'
  import { loginPath } from '@/config'

  export default {
    name: 'TokenList',
    data() {
      return {
        tokens: []
      }
    },
    computed: {
      ...mapState(useUserStore, ['token'])
    },
    async created() {
      const res = await getAllContext()
      this.tokens = res.data
    },
    methods: {
      ...mapActions(useUserStore, ['handleLogout']),
      async removeToken(item) {
        if (item.token === this.token) {
          await this.$confirm('确定要退出吗？', { title: '系统提示' })
          await this.handleLogout()
          await this.$router.push(`/${loginPath}`)
        } else {
          await this.$confirm('确定要移除该回话吗？', { title: '系统提示' })
          await removeContext(item.token)
          this.tokens = this.tokens.filter(value => value !== item)
        }
      }
    }
  }
</script>

<style lang="scss">
  .token-list {
    list-style: none;

    .token-item {
      padding: 10px;
      color: #000;
      cursor: pointer;

      &:hover {
        background-color: #ccc;
      }

      &.active {
        color: #fff;
        background-color: limegreen;
      }
    }
  }
</style>
