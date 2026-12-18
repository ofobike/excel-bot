<template>
  <div class="agent-page">
    <div class="background" aria-hidden="true">
      <div class="gradient"></div>
      <div class="mesh"></div>
    </div>

    <header class="agent-header">
      <router-link to="/portal" class="brand" title="返回入口页">
        <div class="brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
        <div class="brand-text">
          <span class="brand-name">EasyExcel</span>
          <span class="brand-sub">Agent</span>
        </div>
      </router-link>

      <router-link to="/portal" class="back-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5"/>
        </svg>
        <span>返回入口页</span>
      </router-link>
    </header>

    <main class="agent-main">
      <section class="agent-card">
        <div class="glow glow-one"></div>
        <div class="glow glow-two"></div>

        <div class="card-head">
          <div class="agent-icon-wrap">
            <div class="agent-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
                <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>
                <path d="M5 15l.7 1.6L7.3 17.3l-1.6.7L5 19.6l-.7-1.6L2.7 17.3l1.6-.7L5 15z"/>
              </svg>
            </div>
            <span class="source-badge">
              <span class="source-dot"></span>
              Nacos 配置
            </span>
          </div>

          <div class="head-text">
            <p class="eyebrow">Agent · 配置中心</p>
            <h1>Agent 配置信息</h1>
            <p class="subtitle">来自后端 Nacos 配置接口的实时数据</p>
          </div>
        </div>

        <div class="toolbar">
          <span class="endpoint" title="数据来源接口">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="16 18 22 12 16 6"/>
              <polyline points="8 6 2 12 8 18"/>
            </svg>
            <code>GET /api/nacos-config/get</code>
          </span>
          <button
            type="button"
            class="refresh-btn"
            :disabled="loading"
            :aria-busy="loading"
            @click="loadConfig"
          >
            <svg
              class="refresh-icon"
              :class="{ spinning: loading }"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="23 4 23 10 17 10"/>
              <polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/>
              <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14"/>
            </svg>
            <span>{{ loading ? '刷新中…' : '刷新' }}</span>
          </button>
        </div>

        <!-- 首次加载：骨架屏 -->
        <div v-if="loading && !configData" class="state-panel loading-panel" role="status" aria-live="polite">
          <div class="skeleton-row" v-for="n in 3" :key="n">
            <span class="skeleton skeleton-label"></span>
            <span class="skeleton skeleton-value"></span>
          </div>
          <p class="state-text">正在从 Nacos 获取配置数据…</p>
        </div>

        <!-- 错误提示 -->
        <div v-else-if="error" class="state-panel error-panel" role="alert">
          <div class="error-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h2 class="error-title">配置加载失败</h2>
          <p class="error-message">{{ error }}</p>
          <button type="button" class="retry-btn" :disabled="loading" @click="loadConfig">
            {{ loading ? '重试中…' : '重试' }}
          </button>
        </div>

        <!-- 配置数据 -->
        <div v-else-if="configData" class="config-panel">
          <dl class="config-list">
            <div class="config-row">
              <dt>
                <span class="field-label">配置名称</span>
                <code class="field-key">name</code>
              </dt>
              <dd class="field-value name-value">{{ displayValue(configData.name) }}</dd>
            </div>
            <div class="config-row">
              <dt>
                <span class="field-label">版本</span>
                <code class="field-key">version</code>
              </dt>
              <dd class="field-value">
                <span class="version-badge">{{ displayValue(configData.version) }}</span>
              </dd>
            </div>
            <div class="config-row">
              <dt>
                <span class="field-label">功能开关</span>
                <code class="field-key">featureSwitch</code>
              </dt>
              <dd class="field-value">
                <span
                  v-if="typeof configData.featureSwitch === 'boolean'"
                  class="switch-badge"
                  :class="configData.featureSwitch ? 'is-on' : 'is-off'"
                >
                  <span class="switch-dot"></span>
                  {{ configData.featureSwitch ? '已开启' : '已关闭' }}
                  <code class="switch-raw">{{ configData.featureSwitch }}</code>
                </span>
                <span v-else class="switch-badge is-off">
                  <span class="switch-dot"></span>
                  {{ displayValue(configData.featureSwitch) }}
                </span>
              </dd>
            </div>
          </dl>

          <p v-if="lastUpdated" class="updated-at">最近刷新：{{ lastUpdated }}</p>
        </div>

        <div class="actions">
          <router-link to="/portal" class="action-btn primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            </svg>
            <span>返回入口页</span>
          </router-link>
          <router-link to="/simpleExport" class="action-btn secondary">
            <span>前往 Excel 工具</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </router-link>
        </div>
      </section>
    </main>

    <footer class="agent-footer">EasyExcel · Agent</footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'

const loading = ref(false)
const error = ref('')
const configData = ref(null)
const lastUpdated = ref('')

function displayValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

function normalizeError(err) {
  if (err?.response) {
    const status = err.response.status
    const body = err.response.data
    const detail = typeof body === 'string' ? body : (body?.message || body?.msg || '')
    return `请求失败（HTTP ${status}）${detail ? `：${detail}` : ''}`
  }
  if (err?.code === 'ECONNABORTED') return '请求超时，请检查后端服务后重试'
  if (err?.request) return '无法连接到后端服务，请确认 excel-backend 正在运行'
  return err?.message || '未知错误'
}

async function loadConfig() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    const data = await request.get('/api/nacos-config/get')
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('接口返回格式异常')
    }
    configData.value = data
    lastUpdated.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  } catch (err) {
    error.value = normalizeError(err)
  } finally {
    loading.value = false
  }
}

onMounted(loadConfig)
</script>

<style scoped>
.agent-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

.background { position: fixed; inset: 0; z-index: 0; }
.gradient {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse at 15% 20%, rgba(120, 119, 198, 0.24), transparent 52%),
    radial-gradient(ellipse at 85% 15%, rgba(255, 119, 198, 0.14), transparent 48%),
    radial-gradient(ellipse at 50% 95%, rgba(88, 86, 214, 0.14), transparent 52%),
    linear-gradient(160deg, #f8f9fc 0%, #eef1f6 55%, #e9edf3 100%);
}
.mesh {
  position: absolute; inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E");
  opacity: 0.6;
}

/* ===== Header ===== */
.agent-header {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.brand { display: flex; align-items: center; gap: 12px; min-width: 0; text-decoration: none; }
.brand-icon {
  width: 40px; height: 40px;
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: white; flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.25);
}
.brand-icon svg { width: 22px; height: 22px; }
.brand-text { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
.brand-name { font-size: 18px; font-weight: 700; color: #1C1C1E; letter-spacing: -0.5px; }
.brand-sub { font-size: 12px; color: #8E8E93; margin-top: 2px; white-space: nowrap; }

.back-link {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  color: #3A3A3C;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.back-link svg { width: 16px; height: 16px; color: #8E8E93; transition: color 0.22s ease; }
.back-link:hover { background: rgba(255, 255, 255, 0.95); color: #007AFF; border-color: rgba(0, 122, 255, 0.22); transform: translateY(-1px); }
.back-link:hover svg { color: #007AFF; }
.back-link:focus-visible, .brand:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3); border-radius: 999px; }

/* ===== Main ===== */
.agent-main {
  position: relative;
  z-index: 1;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 0 48px;
}
.agent-card {
  position: relative;
  width: 100%;
  max-width: 640px;
  padding: 34px 38px 34px;
  text-align: left;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02), 0 18px 44px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  isolation: isolate;
  animation: riseIn 0.55s cubic-bezier(0.4, 0, 0.2, 1) both;
}
.glow { position: absolute; border-radius: 50%; filter: blur(46px); z-index: -1; pointer-events: none; }
.glow-one { width: 240px; height: 240px; top: -120px; left: -70px; background: rgba(88, 86, 214, 0.22); }
.glow-two { width: 220px; height: 220px; bottom: -130px; right: -70px; background: rgba(175, 82, 222, 0.18); }

.card-head { display: flex; align-items: center; gap: 18px; margin-bottom: 24px; }
.agent-icon-wrap { display: flex; flex-direction: column; align-items: center; gap: 10px; flex-shrink: 0; }
.agent-icon {
  width: 68px; height: 68px;
  border-radius: 20px;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 12px 28px rgba(88, 86, 214, 0.34);
  display: flex; align-items: center; justify-content: center;
  color: white;
  animation: floaty 4s ease-in-out infinite;
}
.agent-icon svg { width: 34px; height: 34px; }
.source-badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(52, 199, 89, 0.14);
  color: #1F7A3D;
  font-size: 11px; font-weight: 600;
  letter-spacing: 0.3px;
  white-space: nowrap;
}
.source-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: pulse 1.8s ease-in-out infinite; }

.head-text { min-width: 0; }
.eyebrow {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: #8E8E93;
  letter-spacing: 1px;
  text-transform: uppercase;
}
.agent-card h1 {
  margin: 0 0 4px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.8px;
  color: #1C1C1E;
  line-height: 1.2;
}
.subtitle {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #6E6E73;
}

/* ===== Toolbar ===== */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  padding: 10px 12px 10px 14px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.035);
  border: 1px solid rgba(0, 0, 0, 0.04);
}
.endpoint {
  display: inline-flex; align-items: center; gap: 8px;
  min-width: 0;
  color: #6E6E73;
}
.endpoint svg { width: 15px; height: 15px; flex-shrink: 0; color: #8E8E93; }
.endpoint code {
  font-family: 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  font-size: 12px;
  color: #3A3A3C;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.refresh-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px;
  border: 1px solid rgba(0, 122, 255, 0.18);
  border-radius: 999px;
  background: rgba(0, 122, 255, 0.08);
  color: #007AFF;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.refresh-btn:hover:not(:disabled) { background: rgba(0, 122, 255, 0.14); border-color: rgba(0, 122, 255, 0.3); }
.refresh-btn:active:not(:disabled) { transform: scale(0.97); }
.refresh-btn:disabled { opacity: 0.6; cursor: default; }
.refresh-btn:focus-visible, .retry-btn:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3); }
.refresh-icon { width: 14px; height: 14px; }
.refresh-icon.spinning { animation: spin 0.9s linear infinite; }

/* ===== Config Panel ===== */
.config-panel { animation: fadeIn 0.3s ease both; }
.config-list {
  margin: 0;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
}
.config-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 18px;
}
.config-row + .config-row { border-top: 1px solid rgba(0, 0, 0, 0.055); }
.config-row dt {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex-shrink: 0;
}
.field-label { font-size: 14px; font-weight: 600; color: #1C1C1E; }
.field-key {
  font-family: 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  font-size: 11px;
  color: #8E8E93;
}
.config-row dd {
  margin: 0;
  min-width: 0;
  text-align: right;
  word-break: break-all;
}
.field-value { font-size: 15px; font-weight: 600; color: #1C1C1E; }
.name-value {
  font-family: 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  font-size: 14px;
  letter-spacing: -0.1px;
}
.version-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(88, 86, 214, 0.12);
  color: #4A47B8;
  font-family: 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  font-size: 13px;
  font-weight: 600;
}
.switch-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}
.switch-badge.is-on { background: rgba(52, 199, 89, 0.14); color: #1F7A3D; }
.switch-badge.is-off { background: rgba(142, 142, 147, 0.16); color: #6E6E73; }
.switch-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.switch-badge.is-on .switch-dot { box-shadow: 0 0 0 3px rgba(52, 199, 89, 0.18); }
.switch-raw {
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.06);
  font-family: 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 500;
}
.updated-at {
  margin: 10px 2px 0;
  font-size: 12px;
  color: #8E8E93;
  text-align: right;
}

/* ===== Loading / Error ===== */
.state-panel {
  border-radius: 16px;
  padding: 22px 20px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(0, 0, 0, 0.06);
}
.skeleton-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 0;
}
.skeleton-row + .skeleton-row { border-top: 1px solid rgba(0, 0, 0, 0.05); }
.skeleton {
  display: block;
  height: 14px;
  border-radius: 7px;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.06) 25%, rgba(0, 0, 0, 0.11) 37%, rgba(0, 0, 0, 0.06) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.skeleton-label { width: 72px; }
.skeleton-value { width: 128px; }
.state-text {
  margin: 12px 0 0;
  font-size: 12px;
  color: #8E8E93;
  text-align: center;
}
.error-panel { text-align: center; background: rgba(255, 59, 48, 0.05); border-color: rgba(255, 59, 48, 0.16); }
.error-icon {
  width: 42px; height: 42px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: rgba(255, 59, 48, 0.12);
  color: #D70015;
  display: flex; align-items: center; justify-content: center;
}
.error-icon svg { width: 24px; height: 24px; }
.error-title { margin: 0 0 6px; font-size: 16px; font-weight: 700; color: #1C1C1E; }
.error-message { margin: 0 auto 16px; max-width: 420px; font-size: 13px; line-height: 1.6; color: #6E6E73; word-break: break-word; }
.retry-btn {
  padding: 9px 22px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  color: white;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(88, 86, 214, 0.24);
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.retry-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(88, 86, 214, 0.32); }
.retry-btn:disabled { opacity: 0.6; cursor: default; }

/* ===== Actions ===== */
.actions { display: flex; flex-direction: column; gap: 10px; max-width: 320px; margin: 24px auto 0; }
.action-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%;
  padding: 13px 20px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.2px;
  text-decoration: none;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.action-btn svg { width: 18px; height: 18px; }
.action-btn:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3); }
.action-btn:active { transform: scale(0.98); }
.action-btn.primary {
  color: white;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 6px 16px rgba(88, 86, 214, 0.28);
}
.action-btn.primary:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(88, 86, 214, 0.36); filter: brightness(1.03); }
.action-btn.primary svg { transition: transform 0.25s ease; }
.action-btn.primary:hover svg { transform: rotate(-8deg) scale(1.05); }
.action-btn.secondary {
  color: #3A3A3C;
  background: rgba(0, 0, 0, 0.045);
}
.action-btn.secondary:hover { background: rgba(0, 0, 0, 0.075); color: #1C1C1E; }
.action-btn.secondary svg { transition: transform 0.25s ease; }
.action-btn.secondary:hover svg { transform: translateX(3px); }

.agent-footer {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 8px 0 26px;
  font-size: 12px;
  color: #8E8E93;
  letter-spacing: 0.2px;
}

@keyframes riseIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes floaty {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}

@media (prefers-reduced-motion: reduce) {
  .agent-card, .agent-icon, .source-dot, .config-panel, .skeleton, .refresh-icon { animation: none; }
  .action-btn, .back-link, .refresh-btn, .retry-btn { transition: none; }
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .agent-page { padding: 0 16px; }
  .agent-header { padding: 16px 0; }
  .brand-icon { width: 36px; height: 36px; border-radius: 10px; }
  .brand-icon svg { width: 20px; height: 20px; }
  .brand-name { font-size: 17px; }
  .agent-main { padding: 16px 0 36px; align-items: flex-start; }
  .agent-card { padding: 26px 22px 26px; border-radius: 24px; }
  .card-head { gap: 14px; }
  .agent-icon { width: 58px; height: 58px; border-radius: 17px; }
  .agent-icon svg { width: 29px; height: 29px; }
  .agent-card h1 { font-size: 23px; }
  .subtitle { font-size: 13px; }
  .config-row { padding: 13px 14px; }
  .agent-footer { padding-bottom: 20px; }
}

@media (max-width: 480px) {
  .brand-sub { display: none; }
  .back-link { padding: 8px 13px; font-size: 12px; }
  .agent-card { padding: 22px 16px 22px; }
  .card-head { flex-direction: column; align-items: flex-start; gap: 12px; }
  .agent-icon-wrap { flex-direction: row; align-items: center; gap: 12px; }
  .agent-icon { width: 50px; height: 50px; border-radius: 15px; }
  .agent-icon svg { width: 25px; height: 25px; }
  .agent-card h1 { font-size: 22px; }
  .toolbar { flex-wrap: wrap; }
  .endpoint { flex: 1 1 100%; }
  .refresh-btn { width: 100%; justify-content: center; }
  .config-row { flex-direction: column; align-items: flex-start; gap: 7px; }
  .config-row dd { text-align: left; }
  .actions { max-width: none; }
}
</style>
