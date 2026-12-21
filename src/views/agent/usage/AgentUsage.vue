<template>
  <div class="usage-page">
    <section class="usage-card">
      <div class="head">
        <div>
          <p class="eyebrow">Agent · 用量统计</p>
          <h2>AI 可观测与 Token 用量</h2>
          <p class="subtitle">后端内存累计，重启服务后清零</p>
        </div>
        <button
          type="button"
          class="refresh-btn"
          :disabled="loading"
          @click="loadUsage"
        >
          {{ loading ? '刷新中…' : '刷新' }}
        </button>
      </div>

      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" :disabled="loading" @click="loadUsage">
          重试
        </button>
      </div>

      <div v-if="loading && !snapshot" class="state-panel">正在加载用量数据…</div>

      <template v-else-if="snapshot">
        <h3 class="section-title">AI 调用概览</h3>
        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-label">AI 调用次数</span>
            <strong class="stat-value">{{ formatNumber(metrics.aiCalls) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">AI 错误数</span>
            <strong class="stat-value">{{ formatNumber(metrics.aiErrors) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均 AI 耗时 (ms)</span>
            <strong class="stat-value">{{ formatLatency(metrics.avgAiLatencyMs) }}</strong>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">工具调用次数</span>
            <strong class="stat-value">{{ formatNumber(metrics.toolCalls) }}</strong>
            <span class="stat-sub">
              工具错误 {{ formatNumber(metrics.toolErrors) }} · 平均 {{ formatLatency(metrics.avgToolLatencyMs) }} ms
            </span>
          </div>
        </div>

        <h3 class="section-title">RAG 检索指标</h3>
        <div class="stat-grid rag-grid">
          <div class="stat-item">
            <span class="stat-label">查询次数</span>
            <strong class="stat-value">{{ formatNumber(metrics.ragQueries) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">命中次数</span>
            <strong class="stat-value">{{ formatNumber(metrics.ragHits) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">兜底次数</span>
            <strong class="stat-value">{{ formatNumber(metrics.ragFallbacks) }}</strong>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">命中率</span>
            <strong class="stat-value">{{ ragHitRate }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均检索耗时 (ms)</span>
            <strong class="stat-value">{{ formatLatency(metrics.avgRagSearchMs) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">平均 LLM 耗时 (ms)</span>
            <strong class="stat-value">{{ formatLatency(metrics.avgRagLlmMs) }}</strong>
          </div>
        </div>

        <h3 class="section-title">场景调用分布</h3>
        <div v-if="sceneCallList.length === 0" class="empty">暂无数据</div>
        <table v-else class="scene-table">
          <thead>
            <tr>
              <th>场景</th>
              <th>调用次数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in sceneCallList" :key="item.scene">
              <td>{{ sceneLabel(item.scene) }}</td>
              <td>{{ formatNumber(item.count) }}</td>
            </tr>
          </tbody>
        </table>

        <h3 class="section-title">工具调用分布</h3>
        <div v-if="toolCallList.length === 0" class="empty">暂无数据</div>
        <table v-else class="scene-table">
          <thead>
            <tr>
              <th>工具名</th>
              <th>调用次数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in toolCallList" :key="item.name">
              <td>{{ item.name }}</td>
              <td>{{ formatNumber(item.count) }}</td>
            </tr>
          </tbody>
        </table>

        <h3 class="section-title">Token 用量</h3>
        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-label">请求次数</span>
            <strong class="stat-value">{{ formatNumber(tokenUsage.requests) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">输入 Token</span>
            <strong class="stat-value">{{ formatNumber(tokenUsage.promptTokens) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">输出 Token</span>
            <strong class="stat-value">{{ formatNumber(tokenUsage.completionTokens) }}</strong>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">总 Token</span>
            <strong class="stat-value">{{ formatNumber(tokenUsage.totalTokens) }}</strong>
          </div>
        </div>

        <h3 class="section-title">各场景 Token 消耗</h3>
        <div v-if="sceneList.length === 0" class="empty">暂无场景数据</div>
        <table v-else class="scene-table">
          <thead>
            <tr>
              <th>场景</th>
              <th>总 Token</th>
              <th>占比</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in sceneList" :key="item.scene">
              <td>{{ sceneLabel(item.scene) }}</td>
              <td>{{ formatNumber(item.tokens) }}</td>
              <td>{{ item.percent }}%</td>
            </tr>
          </tbody>
        </table>

        <p v-if="lastUpdated" class="updated-at">最近刷新：{{ lastUpdated }}</p>
      </template>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { getChatUsage, getAiMetrics } from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

const lastUpdated = ref('')
let timer = null

async function fetchUsageOverview() {
  const [usage, metrics] = await Promise.all([getChatUsage(), getAiMetrics()])
  return { usage, metrics }
}

const { data: snapshot, loading, error, execute } = useAsyncData(fetchUsageOverview)

const metrics = computed(() => snapshot.value?.metrics || {})
const tokenUsage = computed(() => metrics.value.tokenUsage || {})

const SCENE_LABELS = {
  chat: '单轮问答',
  session: '多轮问答',
  stream: '单轮流式',
  'session-stream': '多轮流式',
  structured: '结构化输出',
  tools: '工具调用',
  advisors: 'Advisor 组合',
  rag: 'RAG 检索',
  mcp: 'MCP 调用'
}

function sceneLabel(scene) {
  return SCENE_LABELS[scene] || scene
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('zh-CN')
}

function formatLatency(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0'
  return (Math.round(num * 10) / 10).toLocaleString('zh-CN')
}

function buildCountList(map) {
  if (!map || typeof map !== 'object') return []
  return Object.entries(map)
    .map(([name, count]) => ({
      name,
      count: Number(count) || 0
    }))
    .sort((a, b) => b.count - a.count)
}

const sceneCallList = computed(() =>
  buildCountList(metrics.value.sceneCalls).map(item => ({
    scene: item.name,
    count: item.count
  }))
)

const toolCallList = computed(() =>
  buildCountList(metrics.value.toolCallsByName).map(item => ({
    name: item.name,
    count: item.count
  }))
)

const ragHitRate = computed(() => {
  const queries = Number(metrics.value.ragQueries) || 0
  const hits = Number(metrics.value.ragHits) || 0
  if (queries <= 0) return '0%'
  return `${Math.round((hits * 100) / queries)}%`
})

const sceneList = computed(() => {
  if (!snapshot.value) return []
  const map = tokenUsage.value.sceneTotalTokens || {}
  const total = Number(tokenUsage.value.totalTokens) || 0
  return Object.entries(map)
    .map(([scene, tokens]) => ({
      scene,
      tokens: Number(tokens) || 0,
      percent: total > 0 ? Math.round((Number(tokens) || 0) * 100 / total) : 0
    }))
    .sort((a, b) => b.tokens - a.tokens)
})

async function loadUsage() {
  await execute()
  if (!error.value) {
    lastUpdated.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  }
}

onMounted(() => {
  loadUsage()
  // 每 10 秒自动刷新一次
  timer = setInterval(() => {
    if (!loading.value) loadUsage()
  }, 10000)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style scoped>
.usage-page {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
}

.usage-card {
  padding: 28px 30px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08);
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.eyebrow {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #5856d6;
  letter-spacing: .4px;
}

.head h2 {
  margin: 4px 0 6px;
  font-size: 22px;
  color: #1c1c1e;
}

.subtitle {
  margin: 0 0 18px;
  font-size: 13px;
  color: #8e8e93;
}

.refresh-btn {
  flex-shrink: 0;
  border: none;
  border-radius: 10px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #5856d6 0%, #af52de 100%);
  cursor: pointer;
}

.refresh-btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.stats-grid,
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 22px;
}

.rag-grid {
  grid-template-columns: repeat(3, 1fr);
}

.stat-item {
  padding: 14px 16px;
  border-radius: 14px;
  background: #f2f2f7;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-item.highlight {
  background: rgba(88, 86, 214, 0.1);
}

.stat-label {
  font-size: 12px;
  color: #8e8e93;
}

.stat-value {
  font-size: 20px;
  color: #1c1c1e;
}

.stat-sub {
  font-size: 12px;
  color: #8e8e93;
}

.section-title {
  margin: 22px 0 10px;
  font-size: 15px;
  color: #1c1c1e;
}

.section-title:first-of-type {
  margin-top: 0;
}

.scene-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.scene-table th,
.scene-table td {
  padding: 9px 10px;
  text-align: left;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.scene-table th {
  color: #8e8e93;
  font-weight: 500;
}

.scene-table td {
  color: #1c1c1e;
}

.updated-at {
  margin: 14px 0 0;
  font-size: 12px;
  color: #8e8e93;
}

.error-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0 14px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255, 59, 48, 0.08);
  color: #c62828;
  font-size: 13px;
}

.retry-btn {
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
  background: #fff;
  color: #c62828;
}

.state-panel,
.empty {
  padding: 20px;
  text-align: center;
  color: #8e8e93;
  font-size: 13px;
}

@media (max-width: 640px) {
  .stat-grid,
  .rag-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
