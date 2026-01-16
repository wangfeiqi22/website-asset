<template>
  <div class="login-page">
    <div class="login-right">
      <h3 class="login-section-title">帐号登录</h3>
      <ElForm ref="form" :model="form" class="login-form" label-width="0px" @submit.prevent="login">
        <ElFormItem class="login-form-item" prop="username" :rules="[{ required: true, message: '请输入账号' }]">
          <ElInput v-model="form.username" :disabled="loading" class="login-input" placeholder="账号" />
        </ElFormItem>
        <ElFormItem class="login-form-item" prop="password" :rules="[{ required: true, message: '请输入密码' }]">
          <ElInput v-model="form.password" :disabled="loading" class="login-input" placeholder="密码" type="password" />
        </ElFormItem>
        <ElFormItem class="login-form-item" prop="verifyCode" :rules="[{ required: true, message: '请输入验证码' }]">
          <div class="login-flex-item" style="margin-right: 5px">
            <ElInput v-model="form.verifyCode" class="login-input" placeholder="验证码" />
          </div>
          <div class="login-flex-item" style="margin-left: 5px">
            <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background-color: #fff; border-radius: 20px">
              <img
                v-show="verifyCode"
                :src="`data:image/png;base64,${verifyCode}`"
                alt="验证码"
                style="display: inline-block; height: 100%; cursor: pointer"
                @click="getVerifyCode" />
            </div>
          </div>
        </ElFormItem>
        <ElButton :loading="loading" class="login-btn" native-type="submit" type="primary">登录{{ loading ? '中...' : '' }}</ElButton>
      </ElForm>
    </div>
  </div>
</template>

<script>
  import { mapActions } from 'pinia'
  import { getVerifyCode } from '@/api'
  import { getDeviceId } from '@/util/auth'
  import { useUserStore } from '@/store/userStore'

  export default {
    name: 'Login',
    data() {
      return {
        loading: false,
        verifyCode: '',
        form: {
          key: getDeviceId(),
          verifyCode: '',
          username: import.meta.env.DEV ? 'admin' : '',
          password: import.meta.env.DEV ? 'gly#2022' : ''
        }
      }
    },
    created() {
      this.getVerifyCode()
    },
    methods: {
      ...mapActions(useUserStore, ['handleLogin']),
      async getVerifyCode() {
        this.form.verifyCode = ''
        const res = await getVerifyCode(this.form.key)
        this.verifyCode = res.data
      },
      async login() {
        await this.$refs.form.validate(async valid => {
          if (valid) {
            try {
              this.loading = true
              await this.handleLogin(this.form)
              await this.$router.replace(`${this.$route.query.redirect || '/dashboard'}`)
            } catch (e) {
              await this.getVerifyCode()
            }
          }
        })
        this.loading = false
      }
    }
  }
</script>

<style lang="scss">
  .login-page {
    width: 100%;
    height: 100%;
    // background: #fff url('@/assets/images/login_bg.jpg') no-repeat center;
    // background-size: cover;
    background: radial-gradient(circle at center, #0b1a30 0%, #000000 100%);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background:
        linear-gradient(rgba(0, 242, 255, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0, 242, 255, 0.03) 1px, transparent 1px);
      background-size: 30px 30px;
      pointer-events: none;
    }

    .login-right {
      position: absolute;
      top: 0;
      right: 10%;
      bottom: 0;
      z-index: 9;
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 320px;
      height: 100%;
      background: rgba(10, 31, 53, 0.85);
      backdrop-filter: blur(10px);
      padding: 40px;
      box-shadow: -5px 0 20px rgba(0, 242, 255, 0.1);
      border-left: 1px solid rgba(0, 242, 255, 0.2);
    }

    .login-section-title {
      margin: 20px 0 30px 0;
      color: #00f2ff;
      font-weight: bold;
      font-size: 24px;
      text-align: center;
      text-shadow: 0 0 10px rgba(0, 242, 255, 0.5);
    }

    .login-section-title2 {
      font-weight: 600;
      font-size: 24px;
      line-height: 1.8;
    }

    .login-form-item {
      margin-bottom: 25px;
      .el-form-item__content {
        display: flex;
        align-items: center;
      }

      .el-form-item__error {
        padding-left: 0;
        color: #ff4d4f;
      }
    }

    .login-input {
      line-height: normal;

      .el-input__inner {
        height: 44px;
        padding-right: 20px;
        padding-left: 20px;
        color: #00f2ff;
        font-weight: 500;
        font-size: 14px;
        line-height: 44px;
        letter-spacing: 0.5px;
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(0, 242, 255, 0.3);
        border-radius: 4px;
        transition: all 0.3s;

        &::placeholder {
          color: rgba(0, 242, 255, 0.4);
        }

        &:focus {
          border-color: #00f2ff;
          box-shadow: 0 0 10px rgba(0, 242, 255, 0.2);
        }
      }
    }

    .login-flex-item {
      display: flex;
      flex: 1;
      align-items: center;
      height: 44px;
      line-height: 44px;
      text-align: right;
    }

    .login-btn {
      width: 100%;
      height: 44px;
      background: linear-gradient(90deg, #00f2ff 0%, #0077ff 100%);
      border: none;
      border-radius: 4px;
      box-shadow: 0 0 15px rgba(0, 242, 255, 0.3);
      color: #000;
      font-weight: bold;
      font-size: 16px;
      letter-spacing: 2px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 0 25px rgba(0, 242, 255, 0.5);
      }
    }

    .forget-password {
      flex: 1;
      padding-right: 10px;
      color: $theme-color;
      font-weight: bold;
      text-align: right;
    }

    .fa-users {
      width: 30px;
      height: 30px;
      font-size: 26px;
      line-height: 26px;
      text-align: center;
    }

    .copyright {
      position: absolute;
      top: 90%;
      right: 10%;
      z-index: 0;
      width: 320px;
      color: rgba(0, 242, 255, 0.4);
      font-size: 12px;
      text-align: center;
    }
  }

  @media screen and (min-height: 700px) {
    .copyright {
      top: 70% !important;
    }
  }
</style>
