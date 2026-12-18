<template>
  <div class="apple-login">
    <div class="background">
      <div class="gradient"></div>
      <div class="mesh"></div>
    </div>

    <div class="card">
      <div class="icon-wrapper">
        <div class="icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M9 17H7A5 5 0 0 1 7 7h2"/>
            <path d="M15 7h2a5 5 0 1 1 0 10h-2"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
        </div>
      </div>

      <h1>欢迎回来</h1>
      <p class="desc">登录以继续使用 Excel 管理平台</p>

      <form @submit.prevent="handleLogin">
        <div class="field">
          <label>用户名</label>
          <div class="input-box">
            <input type="text" v-model="username" placeholder="admin" required />
          </div>
        </div>

        <div class="field">
          <label>密码</label>
          <div class="input-box">
            <input :type="showPwd ? 'text' : 'password'" v-model="password" placeholder="••••••••" required />
            <button type="button" class="eye" @click="showPwd = !showPwd">
              <svg v-if="!showPwd" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="options">
          <label class="check">
            <input type="checkbox" v-model="remember" />
            <span>记住我</span>
          </label>
          <a href="#">忘记密码？</a>
        </div>

        <button type="submit" class="btn" :disabled="loading">
          <span v-if="loading" class="load"></span>
          <span v-else>登录</span>
        </button>

        <div v-if="error" class="alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>{{ error }}</span>
        </div>
      </form>

      <div class="footer">
        测试账号: <strong>admin</strong> / <strong>password</strong>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const showPwd = ref(false)
const remember = ref(false)

async function handleLogin() {
  error.value = ''
  if (!username.value || !password.value) {
    error.value = '请填写所有字段'
    return
  }
  loading.value = true
  await new Promise(r => setTimeout(r, 600))
  if (username.value === 'admin' && password.value === 'password') {
    auth.login()
    router.push({ name: 'SimpleExport' })
  } else {
    error.value = '用户名或密码错误'
    loading.value = false
  }
}
</script>

<style scoped>
.apple-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.background { position: fixed; inset: 0; z-index: 0; }
.gradient {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(255, 119, 198, 0.2), transparent 50%), radial-gradient(ellipse at 40% 80%, rgba(76, 201, 240, 0.2), transparent 50%), linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}
.mesh {
  position: absolute; inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E");
  opacity: 0.6;
}

.card {
  position: relative; z-index: 1; width: 100%; max-width: 400px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-radius: 20px; padding: 48px 36px 36px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02), 0 12px 24px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.04);
}

.icon-wrapper { display: flex; justify-content: center; margin-bottom: 24px; }
.icon {
  width: 56px; height: 56px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px; display: flex; align-items: center; justify-content: center;
  color: white; box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
}
.icon svg { width: 28px; height: 28px; }

h1 { text-align: center; font-size: 28px; font-weight: 700; color: #1d1d1f; margin: 0 0 8px; letter-spacing: -0.5px; }
.desc { text-align: center; font-size: 15px; color: #86868b; margin: 0 0 32px; }

form { display: flex; flex-direction: column; gap: 20px; }
.field { display: flex; flex-direction: column; gap: 8px; }
label { font-size: 13px; font-weight: 600; color: #1d1d1f; padding-left: 4px; }
.input-box {
  display: flex; align-items: center; background: rgba(0, 0, 0, 0.04);
  border-radius: 12px; border: 1.5px solid transparent; transition: all 0.2s ease;
}
.input-box:focus-within { background: white; border-color: #0071e3; box-shadow: 0 0 0 3px rgba(0, 113, 227, 0.15); }
.input-box input { flex: 1; padding: 14px 16px; background: transparent; border: none; outline: none; font-size: 16px; color: #1d1d1f; font-family: inherit; }
.input-box input::placeholder { color: #acacac; }
.eye { padding: 14px; background: transparent; border: none; cursor: pointer; color: #86868b; display: flex; align-items: center; transition: color 0.2s; }
.eye:hover { color: #1d1d1f; }
.eye svg { width: 20px; height: 20px; }

.options { display: flex; justify-content: space-between; align-items: center; margin: -4px 0; }
.check { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; color: #1d1d1f; }
.check input { width: 16px; height: 16px; accent-color: #0071e3; cursor: pointer; }
.options a { font-size: 14px; color: #0071e3; text-decoration: none; font-weight: 500; }
.options a:hover { text-decoration: underline; }

.btn { width: 100%; padding: 15px; background: #0071e3; color: white; border: none; border-radius: 12px; font-size: 17px; font-weight: 600; cursor: pointer; transition: all 0.2s ease; font-family: inherit; margin-top: 4px; }
.btn:hover:not(:disabled) { background: #0077ed; transform: scale(1.01); }
.btn:active:not(:disabled) { transform: scale(0.99); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }

.load { display: inline-block; width: 20px; height: 20px; border: 2px solid rgba(255, 255, 255, 0.3); border-radius: 50%; border-top-color: white; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.alert { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: #fef2f2; border-radius: 12px; color: #dc2626; font-size: 14px; }
.alert svg { width: 18px; height: 18px; flex-shrink: 0; }

.footer { text-align: center; margin-top: 28px; padding-top: 20px; border-top: 1px solid rgba(0, 0, 0, 0.06); font-size: 13px; color: #86868b; }
.footer strong { color: #1d1d1f; font-weight: 600; }

@media (max-width: 480px) { .card { padding: 40px 24px 28px; } h1 { font-size: 24px; } }
</style>
