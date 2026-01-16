<template>
  <div class="dashboard">
    <ElRow :gutter="20" style="height: 40%; padding: 8px 16px 16px">
      <!--      <ElCol :span="12" style="height: 100%">
              <FullScreenCard card-title="最新反馈" style="height: 100%">
                <PageableTable ref="feedbackTable" :selection="false" :api="getFeedbackPage" class="absolute" style="width: 100%; font-size: 14px">
                  <ElTableColumn label="模块" width="250" prop="model" />
                  <ElTableColumn label="日期" align="center" width="152" prop="createdAt" />
                  <ElTableColumn label="建议" prop="advise" />
                </PageableTable>
              </FullScreenCard>
            </ElCol>-->
      <ElCol :span="24" style="height: 100%">
        <FullScreenCard card-title="联系方式" style="height: 100%">
          <PageableTable ref="contactTable" :selection="false" :api="getContactPage" class="absolute" style="width: 100%; font-size: 14px">
            <ElTableColumn width="120" label="姓名" prop="name" />
            <ElTableColumn width="200" align="center" label="关注的系统" prop="nickName" />
            <ElTableColumn width="200" label="手机号码" prop="phone" />
            <ElTableColumn width="200" label="所在单位" prop="organize" />
            <ElTableColumn label="日期" align="center" width="200" prop="createdAt" />
            <ElTableColumn label="留言" prop="demand" />
          </PageableTable>
        </FullScreenCard>
      </ElCol>
    </ElRow>
    <ElRow :gutter="20" style="height: 60%; padding: 16px">
      <ElCol :span="8" style="height: 100%">
        <FullScreenCard card-title="接口实时调用排行" style="height: 100%">
          <ElTable :data="top10" :show-header="false" border stripe height="100%" class="absolute" style="width: 100%; font-size: 14px">
            <ElTableColumn width="50" align="center" type="index" label="序号" />
            <ElTableColumn prop="requestUrl" />
            <ElTableColumn width="50" align="center" prop="total" />
          </ElTable>
        </FullScreenCard>
      </ElCol>
      <ElCol :span="16" style="display: flex; flex-direction: column; height: 100%">
        <ElRow :gutter="20" style="margin-bottom: 20px">
          <ElCol :span="8">
            <CountCard card-label="意见反馈" :count="feedbackCount" class-name="grid-con-1">
              <template #icon>
                <Comment />
              </template>
            </CountCard>
          </ElCol>
          <ElCol :span="8">
            <CountCard card-label="联系方式" :count="contactCount" class-name="grid-con-2">
              <template #icon>
                <Message />
              </template>
            </CountCard>
          </ElCol>
          <ElCol :span="8">
            <CountCard card-label="接口实时调用量" :count="accessLogCount" class-name="grid-con-3">
              <template #icon>
                <View />
              </template>
            </CountCard>
          </ElCol>
        </ElRow>
        <FullScreenCard card-title="接口实时调用情况" class="flex-item">
          <PageableTable ref="accessLogTable" :selection="false" :api="getAccessLogPage" class="absolute" style="width: 100%; font-size: 14px">
            <ElTableColumn width="120" align="center" label="访问 IP" prop="clientAddress" />
            <ElTableColumn width="70" align="center" label="方法" prop="method" />
            <ElTableColumn width="70" align="center" label="状态码" prop="statusCode">
              <template #default="{ row }">
                <span :style="{ backgroundColor: row.statusCode === 200 ? '#0ca30c' : '#e50440' }" class="request-status">{{ row.statusCode }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn width="152" align="center" label="访问日期" prop="createdAt" />
            <ElTableColumn width="90" align="center" label="耗时(ms)" prop="processingTime" />
            <ElTableColumn label="UA" prop="userAgent" />
            <ElTableColumn label="访问路径" prop="requestUrl" />
          </PageableTable>
        </FullScreenCard>
      </ElCol>
    </ElRow>
    <div class="float-menu">
      <template v-if="hasAccess('admin')">
        <ElPopover width="400px">
          <template #reference>
            <div title="会话列表" class="float-menu-item" style="color: green; font-weight: bold">
              <ElIcon><Key /></ElIcon>
            </div>
          </template>
          <template #default>
            <TokenList />
          </template>
        </ElPopover>
        <div title="登录限制帐号" class="float-menu-item" style="color: #1330f1; font-weight: bold" @click="limitVisible = true">
          <ElIcon><Lock /></ElIcon>
        </div>
        <div title="登录日志" class="float-menu-item" style="color: #e86c11; font-weight: bold" @click="logVisible = true">
          <ElIcon><Ticket /></ElIcon>
        </div>
      </template>
      <div title="刷新" class="float-menu-item" style="color: deeppink; font-weight: bold" @click="refresh">
        <ElIcon><RefreshRight /></ElIcon>
      </div>
      <div title="退出" class="float-menu-item" style="color: red; font-weight: bold" @click="logout">
        <ElIcon><SwitchButton /></ElIcon>
      </div>
    </div>
    <FullScreenCard v-if="logVisible" v-model="logVisible" class="full-screen-fill" card-title="登录日志">
      <PageableTable ref="loginLogTable" :api="getLoginLogPage" :selection="false">
        <ElTableColumn width="120" label="ID" prop="userId" />
        <ElTableColumn width="100" align="center" label="登录 IP" prop="clientAddress" />
        <ElTableColumn label="登录日期" align="center" width="152" prop="lastLoginTime" />
        <ElTableColumn label="UA" prop="userAgent" />
      </PageableTable>
    </FullScreenCard>
    <FullScreenCard v-if="limitVisible" v-model="limitVisible" class="full-screen-fill" card-title="登录限制帐号">
      <PageableTable ref="loginLimitTable" :api="getLoginLimitPage">
        <ElTableColumn width="120" label="帐号" prop="username" />
        <ElTableColumn width="100" align="center" label="登录 IP" prop="clientAddress" />
        <ElTableColumn width="100" label="失败次数" prop="failureTime" />
        <ElTableColumn label="登录日期" align="center" width="152" prop="lastTryLoginTime" />
        <ElTableColumn label="UA" prop="userAgent" />
        <ElTableColumn align="center" label="操作" width="60">
          <template #default="{ row }">
            <ElButton type="text" title="删除" icon="el-icon-delete" @click="deleteLoginLimit(row)" />
          </template>
        </ElTableColumn>
      </PageableTable>
    </FullScreenCard>
  </div>
</template>

<script>
  import { mapState, mapActions } from 'pinia'
  import {
    getAccessLogCount,
    getAccessLogPage,
    getAccessLogTop10,
    getContactCount,
    getContactPage,
    getFeedbackCount,
    getFeedbackPage,
    getLoginLimitPage,
    getLoginLogPage,
    deleteLoginLimit
  } from '@/api'
  import PageableTable from '@/components/PageableTable.vue'
  import TokenList from '@/views/TokenList.vue'
  import { hasAccess } from '@/util/auth'
  import FullScreenCard from '@/views/FullScreenCard.vue'
  import CountCard from '@/views/CountCard.vue'
  import { useUserStore } from '@/store/userStore'
  import { loginPath } from '@/config'

  export default {
    name: 'Dashboard',
    components: { CountCard, FullScreenCard, TokenList, PageableTable },
    data() {
      return {
        feedbackCount: 0,
        contactCount: 0,
        top10: [],
        accessLogCount: 0,
        logVisible: false,
        limitVisible: false
      }
    },
    computed: {
      ...mapState(useUserStore, ['username']),
      role() {
        return this.username === 'root' ? '超级管理员' : '普通用户'
      }
    },
    created() {
      this.fetchTop10()
      this.fetchFeedbackCount()
      this.fetchContactCount()
      this.fetchAccessLogCount()
    },
    methods: {
      ...mapActions(useUserStore, ['handleLogout']),
      hasAccess,
      getContactPage,
      getFeedbackPage,
      getAccessLogPage,
      getLoginLimitPage,
      getLoginLogPage,
      async deleteLoginLimit(row) {
        await deleteLoginLimit([row.id])
        this.$refs.loginLimitTable.search()
      },
      async fetchFeedbackCount() {
        const res = await getFeedbackCount()
        this.feedbackCount = res.data
      },
      async fetchContactCount() {
        const res = await getContactCount()
        this.contactCount = res.data
      },
      async fetchAccessLogCount() {
        const res = await getAccessLogCount()
        this.accessLogCount = res.data
      },
      async fetchTop10() {
        const res = await getAccessLogTop10()
        this.top10 = res.data
      },
      refresh() {
        this.$refs.accessLogTable.search()
        this.$refs.feedbackTable.search()
        this.$refs.contactTable.search()
      },
      async logout() {
        try {
          await this.$confirm('确定要退出吗？', { title: '系统提示' })
          await this.handleLogout()
          await this.$router.push(`/${loginPath}`)
        } catch (e) {}
      }
    }
  }
</script>

<style lang="scss">
  .dashboard {
    height: 100%;
    min-height: 800px;
    overflow-x: hidden;
    background-color: #050d19; // Global dark background for dashboard

    // Global overrides for Element Plus in Dark Mode
    .el-table {
      background-color: transparent !important;
      color: #e0e0e0;
      
      th, tr {
        background-color: transparent !important;
      }
      
      th.el-table__cell {
        background-color: #0a1f35 !important;
        color: #00f2ff;
        border-bottom: 1px solid #1b3a5b !important;
      }
      
      td.el-table__cell {
        border-bottom: 1px solid #1b3a5b !important;
      }

      .el-table__row:hover > td.el-table__cell {
        background-color: rgba(0, 242, 255, 0.1) !important;
      }

      &::before {
        display: none;
      }
    }

    .request-status {
      padding: 10px;
      color: #fff;
      border-radius: 4px;
    }

    .float-menu {
      position: fixed;
      z-index: 100;
      right: 50px;
      bottom: 60px;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .float-menu-item {
        &:first-child {
          margin-top: 0;
        }
        width: 40px;
        height: 40px;
        margin-top: 10px;
        margin-right: 10px;
        color: #00f2ff; // Tech cyan
        font-size: 18px;
        line-height: 40px;
        text-align: center;
        background-color: #0a1f35; // Dark bg
        border: 1px solid #1b3a5b;
        border-radius: 20px;
        box-shadow:
          0 1px 20px 0 rgba(0, 242, 255, 0.1),
          inset 0 -1px 0 0 rgba(0, 242, 255, 0.1);
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          background-color: #00f2ff;
          color: #050d19;
          box-shadow: 0 0 15px #00f2ff;
        }
      }
    }
  }
</style>
