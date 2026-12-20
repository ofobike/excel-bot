<template>
  <div class="agent-config-page">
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
          <h2>Agent 配置信息</h2>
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
        <h3 class="error-title">配置加载失败</h3>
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
            <dd class="field-value name-value">{{ displayValue(appName) }}</dd>
          </div>
          <div class="config-row">
            <dt>
              <span class="field-label">版本</span>
              <code class="field-key">version</code>
            </dt>
            <dd class="field-value">
              <span class="version-badge">{{ displayValue(version) }}</span>
            </dd>
          </div>
          <div class="config-row">
            <dt>
              <span class="field-label">功能开关</span>
              <code class="field-key">feature-switch</code>
            </dt>
            <dd class="field-value">
              <span
                v-if="typeof featureSwitch === 'boolean'"
                class="switch-badge"
                :class="featureSwitch ? 'is-on' : 'is-off'"
              >
                <span class="switch-dot"></span>
                {{ featureSwitch ? '已开启' : '已关闭' }}
                <code class="switch-raw">{{ featureSwitch }}</code>
              </span>
              <span v-else class="switch-badge is-off">
                <span class="switch-dot"></span>
                {{ displayValue(featureSwitch) }}
              </span>
            </dd>
          </div>
          <div class="config-row">
        <dt>
          <span class="field-label">配置 DataId</span>
          <code class="field-key">dataId</code>
        </dt>
        <dd class="field-value">{{ displayValue(dataId) }}</dd>
      </div>
      <div class="config-row">
        <dt>
          <span class="field-label">分组</span>
          <code class="field-key">group</code>
        </dt>
        <dd class="field-value">{{ displayValue(group) }}</dd>
      </div>
        </dl>

        <p v-if="lastUpdated" class="updated-at">最近刷新：{{ lastUpdated }}</p>
      </div>

      <div class="actions">
        <router-link to="/agent/query" class="action-btn primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
          <span>前往数据查询</span>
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
  </div>
</template>

<script setup>
import { ref,computed, onMounted } from 'vue'
import request from '@/utils/request'

const loading = ref(false)
const error = ref('')
const configData = ref(null)
const lastUpdated = ref('')
// 兼容旧扁平结构和新嵌套结构
const config = computed(() => configData.value?.config ?? configData.value ?? {})
const appName = computed(() => config.value['app-name'] ?? config.value.name)
const version = computed(() => config.value.version)
const featureSwitch = computed(() => config.value['feature-switch'] ?? config.value.featureSwitch)
const dataId = computed(() => configData.value?.dataId)
const group = computed(() => configData.value?.group)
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
    console.log(data)
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('接口返回格式异常')
    }
    if(data.success === false) {
      throw new Error(data.message || '获取配置失败！')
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
.agent-config-page {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 4px 0 8px;
}

.agent-card {
  position: relative;
  width: 100%;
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
.head-text h2 {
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
  .refresh-btn, .retry-btn, .action-btn { transition: none; }
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .agent-card { padding: 26px 22px 26px; border-radius: 24px; }
  .card-head { gap: 14px; }
  .agent-icon { width: 58px; height: 58px; border-radius: 17px; }
  .agent-icon svg { width: 29px; height: 29px; }
  .head-text h2 { font-size: 23px; }
  .subtitle { font-size: 13px; }
  .config-row { padding: 13px 14px; }
}

@media (max-width: 480px) {
  .agent-card { padding: 22px 16px 22px; }
  .card-head { flex-direction: column; align-items: flex-start; gap: 12px; }
  .agent-icon-wrap { flex-direction: row; align-items: center; gap: 12px; }
  .agent-icon { width: 50px; height: 50px; border-radius: 15px; }
  .agent-icon svg { width: 25px; height: 25px; }
  .head-text h2 { font-size: 22px; }
  .toolbar { flex-wrap: wrap; }
  .endpoint { flex: 1 1 100%; }
  .refresh-btn { width: 100%; justify-content: center; }
  .config-row { flex-direction: column; align-items: flex-start; gap: 7px; }
  .config-row dd { text-align: left; }
  .actions { max-width: none; }
}
</style>
