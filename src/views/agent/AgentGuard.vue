<template>
  <div class="guard-page">
    <section class="guard-card">
      <div class="head">
        <div>
          <p class="eyebrow">Agent · 护栏状态</p>
          <h2>AI 成本与稳定性护栏</h2>
          <p class="subtitle">
            当前为功能 1~5：uid 上下文 + Redis 回答缓存 + Redis 令牌桶限流 + 按用户日预算账本 + 异常人话兜底；缓存、令牌桶与预算账本均带 TTL 自愈。
          </p>
        </div>
        <button
          type="button"
          class="refresh-btn"
          :disabled="statusLoading"
          @click="loadStatus"
        >
          {{ statusLoading ? '刷新中…' : '刷新' }}
        </button>
      </div>

      <!-- 当前 uid -->
      <div class="uid-bar">
        <div class="uid-info">
          <span class="uid-label">当前 uid</span>
          <code class="uid-value">{{ currentUid || '—' }}</code>
          <span class="uid-hint">
            所有前端请求自动携带 {{ status?.userIdHeader || 'X-User-Id' }} 请求头
          </span>
        </div>
        <div class="uid-actions">
          <button
            type="button"
            class="btn secondary"
            @click="handleSwitchUid"
          >
            切换/生成新 uid
          </button>
        </div>
      </div>
      <p class="hint">
        点击「切换/生成新 uid」会写入新的 agent_uid 并重新加载状态；不同 uid 的缓存 key、令牌桶 key 与预算账本 key 相互隔离，可用于验证缓存互不命中、限流与预算互不影响。
      </p>

      <!-- 状态错误/加载 -->
      <div v-if="statusError" class="error-panel" role="alert">
        <span>{{ statusError }}</span>
        <button type="button" class="retry-btn" :disabled="statusLoading" @click="loadStatus">
          重试
        </button>
      </div>

      <div v-if="statusLoading && !status" class="state-panel">正在加载护栏状态…</div>

      <template v-else-if="status">
        <h3 class="section-title">状态卡片</h3>
        <div class="stat-grid">
          <div class="stat-item" :class="status.enabled ? 'highlight' : ''">
            <span class="stat-label">总开关</span>
            <strong class="stat-value" :class="status.enabled ? 'ok' : 'off'">
              {{ status.enabled ? '已开启' : '已关闭' }}
            </strong>
          </div>
          <div class="stat-item" :class="status.cacheEnabled ? 'highlight' : ''">
            <span class="stat-label">回答缓存</span>
            <strong class="stat-value" :class="status.cacheEnabled ? 'ok' : 'off'">
              {{ status.cacheEnabled ? '已开启' : '已关闭' }}
            </strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">缓存 TTL（秒）</span>
            <strong class="stat-value">{{ formatNumber(status.cacheTtlSeconds) }}</strong>
            <span class="stat-sub">TTL 自愈</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">当前 uid 缓存 key 数</span>
            <strong class="stat-value">{{ formatNumber(status.cacheKeyCount) }}</strong>
          </div>
          <div class="stat-item" :class="status.redisOk ? 'highlight' : ''">
            <span class="stat-label">Redis 状态</span>
            <strong class="stat-value" :class="status.redisOk ? 'ok' : 'off'">
              {{ status.redisOk ? '正常' : '异常' }}
            </strong>
          </div>
          <div class="stat-item" :class="status.budgetEnabled ? 'highlight' : ''">
            <span class="stat-label">每日预算开关</span>
            <strong class="stat-value" :class="status.budgetEnabled ? 'ok' : 'off'">
              {{ status.budgetEnabled ? '已开启' : '已关闭' }}
            </strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">今日预算（已用 / 上限）</span>
            <strong class="stat-value">
              {{ formatNumber(status.todayBudgetUsed) }} / {{ formatNumber(status.dailyBudgetTokens) }}
            </strong>
            <span class="stat-sub">按 Asia/Shanghai 自然日累计（Token）</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">今日预算剩余（Token）</span>
            <strong class="stat-value">{{ formatNumber(status.todayBudgetRemaining) }}</strong>
            <span class="stat-sub">上限 - 今日已用</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">预算账本 TTL</span>
            <strong class="stat-value">{{ formatBudgetTtlDays(status.budgetTtlSeconds) }} 天</strong>
            <span class="stat-sub">{{ formatNumber(status.budgetTtlSeconds) }} 秒 · TTL 自愈</span>
          </div>
          <div class="stat-item" :class="status.rateLimitEnabled ? 'highlight' : ''">
            <span class="stat-label">令牌桶限流</span>
            <strong class="stat-value" :class="status.rateLimitEnabled ? 'ok' : 'off'">
              {{ status.rateLimitEnabled ? '已开启' : '已关闭' }}
            </strong>
          </div>
          <div class="stat-item">
            <span class="stat-label">令牌桶容量</span>
            <strong class="stat-value">{{ formatNumber(status.rateCapacity) }}</strong>
            <span class="stat-sub">桶内最多令牌数</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">令牌补充间隔（秒）</span>
            <strong class="stat-value">{{ formatNumber(status.rateRefillSeconds) }}</strong>
            <span class="stat-sub">每 {{ formatNumber(status.rateRefillSeconds) }} 秒补充 1 个令牌</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">各场景剩余令牌（当前 uid）</span>
            <div v-if="rateBucketEntries.length > 0" class="bucket-list">
              <span v-for="entry in rateBucketEntries" :key="entry.scene" class="bucket-item">
                <code class="bucket-scene">{{ entry.scene }}</code>
                <strong class="bucket-value">{{ formatNumber(entry.tokens) }}</strong>
                <span class="bucket-capacity">/ {{ formatNumber(status.rateCapacity) }}</span>
              </span>
            </div>
            <strong v-else class="stat-value">—</strong>
          </div>
        </div>

        <p class="hint budget-hint">
          今日预算账本 key：<code>{{ status.budgetKey || '—' }}</code>。
          可在 Nacos 调小 <code>app.ai.guard.daily-budget-tokens</code>（如 500 / 1000）测试预算闸，后端日志观察
          <code>[AI_GUARD] budget=record/denied</code>；额度耗尽后再次提问，错误面板会显示后端人话文案「今日 AI 使用额度已用完，请明天再试」。
        </p>

        <h3 class="section-title">示例缓存 key（{{ status.sampleCacheKeys.length }}）</h3>
        <p v-if="status.sampleCacheKeys.length === 0" class="empty">
          暂无示例缓存 key（可能尚未产生缓存，或 Redis 不可用）
        </p>
        <ul v-else class="key-list">
          <li v-for="key in status.sampleCacheKeys" :key="key" class="key-item">
            <code>{{ key }}</code>
          </li>
        </ul>

        <h3 class="section-title">配置信息</h3>
        <table class="config-table">
          <tbody>
            <tr>
              <th>接口返回 uid</th>
              <td><code>{{ status.uid || '—' }}</code></td>
            </tr>
            <tr>
              <th>用户标识请求头（userIdHeader）</th>
              <td><code>{{ status.userIdHeader || '—' }}</code></td>
            </tr>
            <tr>
              <th>缓存 key 前缀（cacheKeyPrefix）</th>
              <td><code>{{ status.cacheKeyPrefix || '—' }}</code></td>
            </tr>
            <tr>
              <th>缓存场景（cacheScenes）</th>
              <td>
                <span v-if="status.cacheScenes.length === 0">—</span>
                <span v-else class="tag-list">
                  <span v-for="scene in status.cacheScenes" :key="scene" class="scene-tag">{{ scene }}</span>
                </span>
              </td>
            </tr>
            <tr>
              <th>令牌桶 key 前缀（rateKeyPrefix）</th>
              <td><code>{{ status.rateKeyPrefix || '—' }}</code></td>
            </tr>
            <tr>
              <th>限流场景（rateLimitScenes）</th>
              <td>
                <span v-if="status.rateLimitScenes.length === 0">—</span>
                <span v-else class="tag-list">
                  <span v-for="scene in status.rateLimitScenes" :key="scene" class="scene-tag">{{ scene }}</span>
                </span>
              </td>
            </tr>
            <tr>
              <th>预算 key（budgetKey）</th>
              <td><code>{{ status.budgetKey || '—' }}</code></td>
            </tr>
            <tr>
              <th>预算场景（budgetScenes）</th>
              <td>
                <span v-if="status.budgetScenes.length === 0">—</span>
                <span v-else class="tag-list">
                  <span v-for="scene in status.budgetScenes" :key="scene" class="scene-tag">{{ scene }}</span>
                </span>
              </td>
            </tr>
            <tr>
              <th>预算账本 TTL（budgetTtlSeconds）</th>
              <td><code>{{ formatNumber(status.budgetTtlSeconds) }} 秒（{{ formatBudgetTtlDays(status.budgetTtlSeconds) }} 天）</code></td>
            </tr>
            <tr>
              <th>服务端时间（serverTime）</th>
              <td><code>{{ status.serverTime || '—' }}</code></td>
            </tr>
          </tbody>
        </table>

        <p v-if="lastUpdated" class="updated-at">最近刷新：{{ lastUpdated }}</p>
      </template>

      <!-- 单轮问答缓存测试 -->
      <div class="section ask-section">
        <h3 class="section-title">单轮问答缓存测试</h3>
        <p class="hint">
          连续点击两次「发送」对比每次耗时：第一次 cache=miss（调用模型，较慢，消耗 1 个令牌并累加当日预算），第二次 cache=hit（命中 Redis，明显更快，不消耗令牌、不扣预算）；也可在
          <code>后端日志</code> 中查看 <code>[AI_GUARD] cache=hit/miss</code>。
        </p>

        <textarea
          v-model="question"
          rows="3"
          placeholder="例如：Spring AI 多轮会话记忆是怎么实现的？"
          :disabled="asking"
          @keydown.enter.exact.prevent="handleAsk"
        ></textarea>

        <div class="ask-row">
          <button
            type="button"
            class="btn primary"
            :disabled="asking || !question.trim()"
            @click="handleAsk"
          >
            {{ asking ? '发送中…' : '发送' }}
          </button>
          <span class="send-count">已发送 {{ sendCount }} 次</span>
        </div>

        <div v-if="askErrorText" class="error-panel" role="alert">
          <span>{{ askErrorText }}</span>
          <button type="button" class="retry-btn" :disabled="asking" @click="handleAsk">
            重试
          </button>
        </div>

        <div v-if="asking" class="state-panel">正在请求单轮问答接口…</div>

        <div v-if="askRecords.length > 0" class="record-list">
          <h4 class="record-title">请求记录（最新在前）</h4>
          <div v-for="record in askRecords" :key="record.id" class="record-item">
            <div class="record-meta">
              <span class="record-index">第 {{ record.index }} 次</span>
              <strong class="record-cost">{{ record.costMs }} ms</strong>
              <span class="record-uid">uid：{{ record.uid }}</span>
              <span class="record-time">{{ record.time }}</span>
            </div>
            <p class="record-question">问：{{ record.question }}</p>
            <p class="answer-text">{{ record.answer }}</p>
          </div>
        </div>
        <p v-else-if="!askErrorText && !asking" class="empty">
          输入问题并点击发送，开始测试单轮问答缓存
        </p>
      </div>

      <!-- 令牌桶测试（绕过缓存） -->
      <div class="section ask-section rate-section">
        <h3 class="section-title">令牌桶测试（绕过缓存）</h3>
        <p class="hint">
          每次点击都会在问题末尾追加 <code>#时间戳</code> 绕过回答缓存，直接消耗当前 uid 在 <code>chat</code> 场景的 1 个令牌；
          连续发送直到剩余令牌耗尽会触发限流，错误面板显示后端返回的「请求过于频繁，请稍后再试」。
          可在后端日志中观察 <code>[AI_GUARD] rate=allow/limited scene=chat uid=... remaining=... capacity=...</code>；
          若当日预算已耗尽，错误面板会显示「今日 AI 使用额度已用完，请明天再试」，模型异常时显示后端人话兜底文案。
        </p>

        <textarea
          v-model="rateQuestion"
          rows="3"
          placeholder="例如：Spring AI 多轮会话记忆是怎么实现的？"
          :disabled="rateAsking"
          @keydown.enter.exact.prevent="handleRateAsk"
        ></textarea>

        <div class="ask-row">
          <button
            type="button"
            class="btn primary"
            :disabled="rateAsking || !rateQuestion.trim()"
            @click="handleRateAsk"
          >
            {{ rateAsking ? '发送中…' : '发送并消耗令牌' }}
          </button>
          <span class="send-count">
            已发送 {{ rateSendCount }} 次 · 成功 {{ rateSuccessCount }} 次 · 被限流 {{ rateLimitedCount }} 次
          </span>
        </div>

        <div v-if="rateErrorText" class="error-panel" role="alert">
          <span>{{ rateErrorText }}</span>
          <button type="button" class="retry-btn" :disabled="rateAsking" @click="handleRateAsk">
            重试
          </button>
        </div>

        <div v-if="rateAsking" class="state-panel">正在请求单轮问答接口（绕过缓存消耗令牌）…</div>

        <div v-if="rateRecords.length > 0" class="record-list">
          <h4 class="record-title">令牌桶请求记录（最新在前）</h4>
          <div
            v-for="record in rateRecords"
            :key="record.id"
            class="record-item"
            :class="{ 'record-limited': record.limited }"
          >
            <div class="record-meta">
              <span class="record-index">第 {{ record.index }} 次</span>
              <strong class="record-cost">{{ record.costMs }} ms</strong>
              <span class="record-status" :class="record.limited ? 'limited' : 'ok'">
                {{ record.limited ? '已限流' : (record.success ? '成功' : '失败') }}
              </span>
              <span class="record-uid">uid：{{ record.uid }}</span>
              <span class="record-time">{{ record.time }}</span>
            </div>
            <p class="record-question">问：{{ record.question }}</p>
            <p class="answer-text" :class="{ 'limit-text': record.limited }">{{ record.answer }}</p>
          </div>
        </div>
        <p v-else-if="!rateErrorText && !rateAsking" class="empty">
          输入问题并点击发送，每次绕过缓存消耗 1 个令牌，可连续发送直到触发限流
        </p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { askAgent, getAiGuardStatus } from '@/api/agent'
import { ensureAgentUid, generateAgentUid } from '@/utils/request'
import { useAsyncData } from '@/composables/useAsyncData'

const lastUpdated = ref('')
let timer = null

// ===== 护栏状态 =====
const {
  data: status,
  loading: statusLoading,
  error: statusError,
  execute: executeStatus
} = useAsyncData(getAiGuardStatus)

// 当前 uid（与请求拦截器使用同一 localStorage key）
const currentUid = ref('')

// ===== 单轮问答缓存测试 =====
const DEFAULT_QUESTION = 'Spring AI 多轮会话记忆是怎么实现的？'
const question = ref(DEFAULT_QUESTION)
const askRecords = ref([])
const sendCount = ref(0)
const askLocalError = ref('')

const {
  loading: asking,
  error: askError,
  execute: executeAsk,
  reset: resetAsk
} = useAsyncData(askAgent)

const askErrorText = computed(() => askLocalError.value || askError.value)

// ===== 令牌桶测试（绕过缓存） =====
const RATE_LIMIT_MESSAGE = '请求过于频繁，请稍后再试'
const rateQuestion = ref(DEFAULT_QUESTION)
const rateRecords = ref([])
const rateSendCount = ref(0)
const rateSuccessCount = ref(0)
const rateLimitedCount = ref(0)
const rateLocalError = ref('')

const {
  loading: rateAsking,
  error: rateError,
  execute: executeRateAsk,
  reset: resetRateAsk
} = useAsyncData(askAgent)

const rateErrorText = computed(() => rateLocalError.value || rateError.value)

// 各 scene 剩余令牌（rateBuckets，如 chat / rag）
const rateBucketEntries = computed(() => {
  const buckets = status.value?.rateBuckets
  if (!buckets || typeof buckets !== 'object') return []
  return Object.entries(buckets).map(([scene, tokens]) => ({
    scene,
    tokens: Number(tokens) || 0
  }))
})

function formatNumber(value) {
  return Number(value || 0).toLocaleString('zh-CN')
}

function formatBudgetTtlDays(value) {
  const seconds = Number(value)
  if (!Number.isFinite(seconds) || seconds <= 0) return '0'
  const days = seconds / 86400
  return Number.isInteger(days) ? String(days) : days.toFixed(2)
}

async function loadStatus() {
  await executeStatus()
  if (!statusError.value) {
    lastUpdated.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  }
}

async function handleSwitchUid() {
  const nextUid = generateAgentUid()
  try {
    localStorage.setItem('agent_uid', nextUid)
  } catch (e) {
    console.error('写入 agent_uid 失败:', e)
  }
  currentUid.value = nextUid
  askLocalError.value = ''
  resetAsk()
  rateLocalError.value = ''
  resetRateAsk()
  await loadStatus()
}

async function handleAsk() {
  if (asking.value) return

  askLocalError.value = ''
  const text = question.value.trim()
  if (!text) {
    askLocalError.value = '请输入问题'
    return
  }

  resetAsk()
  const index = sendCount.value + 1
  sendCount.value = index
  const startedAt = performance.now()
  const data = await executeAsk(text)
  const costMs = Math.round(performance.now() - startedAt)

  if (data) {
    askRecords.value.unshift({
      id: `${Date.now()}-${index}`,
      index,
      uid: currentUid.value,
      question: data.question || text,
      answer: data.answer,
      costMs,
      time: new Date().toLocaleTimeString('zh-CN', { hour12: false })
    })
  }

  await loadStatus()
}

async function handleRateAsk() {
  if (rateAsking.value) return

  rateLocalError.value = ''
  const text = rateQuestion.value.trim()
  if (!text) {
    rateLocalError.value = '请输入问题'
    return
  }

  resetRateAsk()
  const index = rateSendCount.value + 1
  rateSendCount.value = index
  const startedAt = performance.now()
  // 追加 #时间戳 改变问题原文，使缓存 key 不命中，从而稳定消耗令牌
  const requestQuestion = `${text} #${Date.now()}`
  const data = await executeRateAsk(requestQuestion)
  const costMs = Math.round(performance.now() - startedAt)
  const errorText = rateError.value
  const limited = !data && errorText === RATE_LIMIT_MESSAGE

  if (data) {
    rateSuccessCount.value += 1
    rateRecords.value.unshift({
      id: `${Date.now()}-rate-${index}`,
      index,
      uid: currentUid.value,
      question: requestQuestion,
      answer: data.answer,
      costMs,
      time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      success: true,
      limited: false
    })
  } else if (errorText) {
    if (limited) {
      rateLimitedCount.value += 1
    }
    rateRecords.value.unshift({
      id: `${Date.now()}-rate-${index}`,
      index,
      uid: currentUid.value,
      question: requestQuestion,
      answer: errorText,
      costMs,
      time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      success: false,
      limited
    })
  }

  await loadStatus()
}

onMounted(() => {
  currentUid.value = ensureAgentUid()
  loadStatus()
  // 每 5 秒自动刷新一次状态
  timer = setInterval(() => {
    if (!statusLoading.value) loadStatus()
  }, 5000)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
})
</script>

<style scoped>
.guard-page {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.guard-card {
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
  line-height: 1.6;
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

.uid-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f2f2f7;
}

.uid-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
}

.uid-label {
  font-size: 12px;
  color: #8e8e93;
}

.uid-value {
  padding: 2px 8px;
  border-radius: 8px;
  background: rgba(88, 86, 214, 0.1);
  color: #4a47b8;
  font-size: 13px;
  font-weight: 600;
  word-break: break-all;
}

.uid-hint {
  font-size: 12px;
  color: #8e8e93;
}

.uid-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section {
  margin-top: 22px;
}

.section-title {
  margin: 22px 0 10px;
  font-size: 15px;
  color: #1c1c1e;
}

.section-title:first-of-type {
  margin-top: 0;
}

.ask-section .section-title {
  margin-top: 0;
}

.ask-section {
  padding-top: 22px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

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

.stat-value.ok {
  color: #1f7a3d;
}

.stat-value.off {
  color: #c62828;
}

.stat-sub {
  font-size: 12px;
  color: #8e8e93;
}

.stat-tag {
  align-self: flex-start;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(255, 149, 0, 0.14);
  color: #b26a00;
  font-size: 11px;
  font-weight: 600;
}

.bucket-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bucket-item {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.bucket-scene {
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(88, 86, 214, 0.1);
  color: #4a47b8;
  font-size: 12px;
  font-weight: 600;
}

.bucket-value {
  font-size: 20px;
  color: #1c1c1e;
}

.bucket-capacity {
  font-size: 12px;
  color: #8e8e93;
}

.key-list {
  list-style: none;
  margin: 0 0 22px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.key-item {
  padding: 9px 12px;
  border-radius: 10px;
  background: #f2f2f7;
  font-size: 12px;
  color: #3a3a3c;
  word-break: break-all;
}

.config-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.config-table th,
.config-table td {
  padding: 9px 10px;
  text-align: left;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  vertical-align: top;
}

.config-table th {
  width: 240px;
  color: #8e8e93;
  font-weight: 500;
}

.config-table td {
  color: #1c1c1e;
  word-break: break-all;
}

.tag-list {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
}

.scene-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(88, 86, 214, 0.1);
  color: #5856d6;
  font-size: 11px;
  font-weight: 600;
}

.hint {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: #8e8e93;
}

.hint code {
  padding: 1px 5px;
  border-radius: 5px;
  background: #f2f2f7;
  color: #3a3a3c;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  min-height: 80px;
  margin: 12px 0 10px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

textarea:focus {
  border-color: #5856d6;
}

.ask-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.send-count {
  font-size: 12px;
  color: #8e8e93;
}

.btn {
  border-radius: 10px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn.primary {
  border: none;
  color: #fff;
  background: linear-gradient(135deg, #5856d6 0%, #af52de 100%);
}

.btn.secondary {
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: #fff;
  color: #3a3a3c;
}

.btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.error-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 0 14px;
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

.state-panel {
  border-radius: 12px;
  background: #f2f2f7;
  margin-bottom: 14px;
}

.updated-at {
  margin: 14px 0 0;
  font-size: 12px;
  color: #8e8e93;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}

.record-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: #636366;
}

.record-item {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f2f2f7;
}

.record-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12px;
  color: #8e8e93;
}

.record-index {
  color: #3a3a3c;
  font-weight: 600;
}

.record-cost {
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(88, 86, 214, 0.1);
  color: #5856d6;
  font-size: 12px;
}

.record-uid {
  word-break: break-all;
}

.record-status {
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

.record-status.ok {
  background: rgba(52, 199, 89, 0.14);
  color: #1f7a3d;
}

.record-status.limited {
  background: rgba(255, 59, 48, 0.12);
  color: #c62828;
}

.record-limited {
  background: rgba(255, 59, 48, 0.06);
}

.limit-text {
  color: #c62828;
  font-weight: 600;
}

.record-question {
  margin: 8px 0 6px;
  font-size: 13px;
  color: #636366;
  word-break: break-word;
}

.answer-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: #1c1c1e;
  white-space: pre-wrap;
  word-break: break-word;
}

@media (max-width: 640px) {
  .guard-card {
    padding: 20px 18px;
  }

  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .config-table th {
    width: 130px;
  }
}
</style>
