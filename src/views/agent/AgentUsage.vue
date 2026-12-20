<template>
  <div class="usage-page">
    <section class="usage-card">
      <div class="head">
        <div>
          <p class="eyebrow">Agent · 用量统计</p>
          <h2>Token 用量监控</h2>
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

      <div v-if="loading && !usage" class="state-panel">正在加载用量数据…</div>

      <template v-else-if="usage">
        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-label">请求次数</span>
            <strong class="stat-value">{{ formatNumber(usage.requests) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">输入 Token</span>
            <strong class="stat-value">{{ formatNumber(usage.promptTokens) }}</strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">输出 Token</span>
            <strong class="stat-value">{{ formatNumber(usage.completionTokens) }}</strong>
          </div>
          <div class="stat-item highlight">
            <span class="stat-label">总 Token</span>
            <strong class="stat-value">{{ formatNumber(usage.totalTokens) }}</strong>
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
import { getChatUsage } from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

const lastUpdated = ref('')
let timer = null

const { data: usage, loading, error, execute } = useAsyncData(getChatUsage)

const SCENE_LABELS = {
  chat: '单轮问答',
  session: '多轮问答',
  stream: '单轮流式',
  'session-stream': '多轮流式',
  structured: '结构化输出'
}

function sceneLabel(scene) {
  return SCENE_LABELS[scene] || scene
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('zh-CN')
}

const sceneList = computed(() => {
  if (!usage.value) return []
  const map = usage.value.sceneTotalTokens || {}
  const total = usage.value.totalTokens || 0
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

.section-title {
  margin: 0 0 10px;
  font-size: 15px;
  color: #1c1c1e;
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
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
