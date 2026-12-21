<template>
  <div class="agent-query-page">
    <section class="query-card">
      <div class="glow glow-one"></div>
      <div class="glow glow-two"></div>

      <div class="card-head">
        <div class="query-icon-wrap">
          <div class="query-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="10.5" cy="10.5" r="6.5"/>
              <line x1="20" y1="20" x2="15" y2="15"/>
              <path d="M10.5 7.2l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1z"/>
            </svg>
          </div>
          <span class="source-badge">
            <span class="source-dot"></span>
            数据查询
          </span>
        </div>

        <div class="head-text">
          <p class="eyebrow">Agent · 数据查询</p>
          <h2>用自然语言查询数据</h2>
          <p class="subtitle">输入问题，Agent 会返回回答与结构化查询结果</p>
        </div>
      </div>

      <form class="query-form" @submit.prevent="submitQuery">
        <label class="query-label" for="agent-query-input">查询内容</label>
        <div class="query-input-wrap">
          <textarea
            id="agent-query-input"
            ref="inputRef"
            v-model="question"
            class="query-input"
            rows="2"
            placeholder="例如：查询最近 10 条订单记录"
            :disabled="loading"
            @keydown.enter.exact.prevent="submitQuery"
            @input="validationError = ''"
          ></textarea>
        </div>
        <p v-if="validationError" class="validation-error" role="alert">{{ validationError }}</p>

        <div class="toolbar">
          <span class="endpoint" title="查询接口">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="16 18 22 12 16 6"/>
              <polyline points="8 6 2 12 8 18"/>
            </svg>
            <code>POST {{ queryEndpoint }}</code>
          </span>
          <div class="btn-group">
            <button
              type="button"
              class="clear-btn"
              :disabled="!canClear"
              @click="clearQuery"
            >
              清空
            </button>
            <button
              type="submit"
              class="query-btn"
              :disabled="loading"
              :aria-busy="loading"
            >
              <svg
                v-if="loading"
                class="spinner"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
              >
                <path d="M12 3a9 9 0 1 0 9 9"/>
              </svg>
              <svg
                v-else
                class="query-btn-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
              <span>{{ loading ? '查询中…' : '查询' }}</span>
            </button>
          </div>
        </div>
        <p class="input-hint">按 Enter 查询，Shift + Enter 换行</p>
      </form>
    </section>

    <section class="result-area" aria-live="polite">
      <!-- 加载态 -->
      <div v-if="loading" class="state-panel loading-panel" role="status">
        <div class="loading-head">
          <span class="loading-spinner" aria-hidden="true"></span>
          <span>正在执行查询，请稍候…</span>
        </div>
        <div class="skeleton-row" v-for="n in 3" :key="n">
          <span class="skeleton" :style="{ width: n === 1 ? '38%' : (n === 2 ? '72%' : '54%') }"></span>
        </div>
        <p class="state-text">正在请求 POST {{ queryEndpoint }}</p>
      </div>

      <!-- 错误态 -->
      <div v-else-if="error" class="state-panel error-panel" role="alert">
        <div class="error-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <h3 class="error-title">查询失败</h3>
        <p class="error-message">{{ error }}</p>
        <button type="button" class="retry-btn" :disabled="loading" @click="retryQuery">
          {{ loading ? '重试中…' : '重试' }}
        </button>
        <p class="error-tip">可点击重试重新发送上一次查询，或修改查询内容后再次查询。</p>
      </div>

      <!-- 结果态 -->
      <div v-else-if="result" class="result-card">
        <div class="result-header">
          <div class="result-heading">
            <span class="result-check" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </span>
            <h3 class="result-title">查询结果</h3>
          </div>
          <div class="result-meta">
            <span v-if="result.table" class="meta-chip">共 {{ result.total }} 条</span>
            <span class="meta-chip">耗时 {{ result.elapsedMs }} ms</span>
            <span v-if="result.finishedAt" class="meta-chip">{{ result.finishedAt }}</span>
          </div>
        </div>

        <!-- 回答文本 -->
        <div v-if="result.answer" class="answer-block">
          <p class="block-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
            </svg>
            回答
          </p>
          <p class="answer-text">{{ result.answer }}</p>
        </div>

        <!-- 表格结果 -->
        <div v-if="result.table && result.table.rows.length" class="table-block">
          <div class="table-head">
            <span class="table-title">数据明细</span>
            <span v-if="result.truncated" class="table-note">
              仅展示前 {{ result.table.rows.length }} 条，共 {{ result.total }} 条
            </span>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th
                    v-for="(col, colIndex) in result.table.columns"
                    :key="`${col.key}-${colIndex}`"
                    scope="col"
                  >{{ col.label }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, rowIndex) in result.table.rows" :key="rowIndex">
                  <td
                    v-for="(col, colIndex) in result.table.columns"
                    :key="`${col.key}-${colIndex}`"
                    :title="cellValue(row, col)"
                  >{{ cellValue(row, col) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div v-else-if="result.table" class="table-empty">没有符合条件的数据行</div>

        <!-- 无可展示数据 -->
        <div v-if="result.empty" class="empty-result">
          <div class="empty-result-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="8" y1="11" x2="14" y2="11"/>
            </svg>
          </div>
          <p class="empty-result-title">查询已完成，但没有返回可展示的数据</p>
          <p class="empty-result-desc">接口返回内容可能为空或不包含 answer / columns / rows 字段，可展开下方原始响应查看。</p>
        </div>

        <details v-if="hasRaw" class="raw-details">
          <summary>查看原始响应</summary>
          <pre class="raw-json">{{ rawJson }}</pre>
        </details>
      </div>

      <!-- 初始空状态 -->
      <div v-else class="state-panel empty-panel">
        <div class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <path d="M11 8l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9z"/>
          </svg>
        </div>
        <h3 class="empty-title">开始一次数据查询</h3>
        <p class="empty-desc">输入自然语言问题，Agent 会调用后端查询接口，并在这里展示回答与表格结果。</p>
        <div class="example-list">
          <button
            v-for="example in examples"
            :key="example"
            type="button"
            class="example-chip"
            :disabled="loading"
            @click="useExample(example)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
            <span>{{ example }}</span>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import request from '@/utils/request'
import config from '@/config'

const queryEndpoint = config.agent?.endpoints?.query || '/api/agent/query'
const MAX_DISPLAY_ROWS = 200
const DIRECT_KEYS = ['answer', 'columns', 'rows', 'records', 'list', 'items', 'headers', 'fields', 'tableData', 'tableColumns']
const SUCCESS_CODES = [0, 200, '0', '200']

const examples = [
  '查询最近 10 条订单记录',
  '统计每个部门的员工数量',
  '查询本月销售额最高的 5 个商品'
]

const question = ref('')
const loading = ref(false)
const error = ref('')
const validationError = ref('')
const result = ref(null)
const lastSubmitted = ref('')
const inputRef = ref(null)
let activeRequestId = 0

const canClear = computed(() => {
  return Boolean(question.value || result.value || error.value || validationError.value || loading.value)
})

const hasRaw = computed(() => {
  return result.value !== null && result.value.raw !== undefined && result.value.raw !== null
})

const rawJson = computed(() => {
  if (!result.value) return ''
  try {
    const text = JSON.stringify(result.value.raw, null, 2)
    return text === undefined ? String(result.value.raw) : text
  } catch {
    return String(result.value.raw)
  }
})

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function displayTime(date) {
  return date.toLocaleTimeString('zh-CN', { hour12: false })
}

function normalizeError(err) {
  if (err?.response) {
    const status = err.response.status
    const body = err.response.data
    if (status === 404) {
      return `查询接口不存在（HTTP 404）：${queryEndpoint}。请确认后端已提供该接口，或调整 src/config/index.js 中的 agent.endpoints.query 配置。`
    }
    const detail = typeof body === 'string'
      ? body
      : (body?.message || body?.msg || body?.error || '')
    const text = typeof detail === 'string' ? detail.trim() : ''
    return `请求失败（HTTP ${status}）${text ? `：${text}` : ''}`
  }
  if (err?.code === 'ECONNABORTED') return '请求超时，后端可能正在处理大量数据，请稍后重试'
  if (err?.request) return '无法连接到后端服务，请确认 excel-backend 正在运行'
  return err?.message || '未知错误'
}

/**
 * 兼容常见响应包装：{ code, data: {...} } / { success, data: {...} }。
 * 业务失败包装（success === false 或 code 非 0/200）按错误处理。
 */
function unwrapPayload(payload) {
  let current = payload
  for (let depth = 0; depth < 3; depth += 1) {
    if (!isPlainObject(current)) return current
    if (current.success === false) {
      throw new Error(current.message || current.msg || '查询失败')
    }
    const hasDirect = DIRECT_KEYS.some((key) => current[key] !== undefined)
    const codeOk = current.code === undefined || SUCCESS_CODES.includes(current.code)
    if (!hasDirect && !codeOk) {
      throw new Error(current.message || current.msg || `查询失败（code: ${current.code}）`)
    }
    if (hasDirect || current.data === undefined || current.data === null) return current
    current = current.data
  }
  return current
}

function pickAnswer(data) {
  if (typeof data === 'string') return data.trim()
  if (isPlainObject(data)) {
    for (const key of ['answer', 'content', 'text', 'message', 'msg', 'result']) {
      if (typeof data[key] === 'string' && data[key].trim()) return data[key].trim()
    }
  }
  return ''
}

function normalizeColumns(rawColumns, rows) {
  const rowsAreArrays = rows.length > 0 && Array.isArray(rows[0])
  if (Array.isArray(rawColumns) && rawColumns.length) {
    return rawColumns.map((col, index) => {
      if (isPlainObject(col)) {
        const label = col.label ?? col.title ?? col.name ?? col.key ?? col.prop ?? col.field ?? col.dataIndex ?? `列 ${index + 1}`
        const key = rowsAreArrays
          ? index
          : (col.key ?? col.prop ?? col.field ?? col.name ?? col.dataIndex ?? col.label ?? col.title ?? index)
        return { key, label: String(label) }
      }
      const text = String(col)
      return { key: rowsAreArrays ? index : text, label: text }
    })
  }

  const first = rows[0]
  if (Array.isArray(first)) {
    let width = 1
    for (const row of rows) {
      if (Array.isArray(row) && row.length > width) width = row.length
    }
    return Array.from({ length: width }, (_, index) => ({ key: index, label: `列 ${index + 1}` }))
  }
  if (isPlainObject(first)) {
    return Object.keys(first).map((key) => ({ key, label: key }))
  }
  return [{ key: 0, label: '值' }]
}

function normalizeRows(rows) {
  // 保持对象/数组两种形态，模板统一按列 key 取值
  return rows.map((row) => {
    if (Array.isArray(row)) return row
    if (isPlainObject(row)) return row
    return [row]
  })
}

function extractTable(data) {
  let rawColumns
  let rawRows

  if (Array.isArray(data)) {
    rawRows = data
  } else if (isPlainObject(data)) {
    rawColumns = data.columns ?? data.headers ?? data.fields ?? data.tableColumns
    rawRows = data.rows ?? data.records ?? data.list ?? data.items ?? data.tableData
  }

  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    return { columns: [], rows: [], total: 0 }
  }

  const columns = normalizeColumns(rawColumns, rawRows)
  const rows = normalizeRows(rawRows)
  return { columns, rows, total: rows.length }
}

/**
 * 约定接口返回 { answer, columns, rows }，并兼容：
 * - 外层包装 { code, data } / { success, data }
 * - 纯字符串回答
 * - rows 为对象数组或二维数组、columns 为字符串数组或 { key/label } 对象数组
 * - 行对象缺省 columns 时按首行字段自动推导
 */
function normalizeResult(raw) {
  const payload = unwrapPayload(raw)
  if (payload === null || payload === undefined) {
    throw new Error('接口返回为空，无法解析查询结果')
  }

  const finishedAt = displayTime(new Date())
  if (typeof payload === 'string') {
    const answer = payload.trim()
    return {
      answer,
      table: null,
      total: 0,
      truncated: false,
      empty: !answer,
      raw,
      elapsedMs: 0,
      finishedAt
    }
  }
  if (!isPlainObject(payload) && !Array.isArray(payload)) {
    return {
      answer: String(payload),
      table: null,
      total: 0,
      truncated: false,
      empty: false,
      raw,
      elapsedMs: 0,
      finishedAt
    }
  }

  const answer = pickAnswer(payload)
  const { columns, rows, total } = extractTable(payload)
  const truncated = total > MAX_DISPLAY_ROWS
  const table = columns.length
    ? { columns, rows: truncated ? rows.slice(0, MAX_DISPLAY_ROWS) : rows }
    : null
  const empty = !answer && !(table && total > 0)

  return {
    answer,
    table,
    total,
    truncated,
    empty,
    raw,
    elapsedMs: 0,
    finishedAt
  }
}

function cellValue(row, col) {
  let value
  if (Array.isArray(row)) value = row[col.key]
  else if (isPlainObject(row)) value = row[col.key]
  else value = row

  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value)
    } catch {
      return String(value)
    }
  }
  return String(value)
}

function useExample(example) {
  if (loading.value) return
  question.value = example
  validationError.value = ''
  inputRef.value?.focus()
}

async function submitQuery() {
  if (loading.value) return
  const q = question.value.trim()
  validationError.value = ''
  if (!q) {
    validationError.value = '请输入查询内容后再查询'
    inputRef.value?.focus()
    return
  }

  activeRequestId += 1
  const requestId = activeRequestId
  const startedAt = performance.now()

  loading.value = true
  error.value = ''
  result.value = null
  lastSubmitted.value = q

  try {
    const raw = await request.post(queryEndpoint, { question: q })
    if (requestId !== activeRequestId) return
    const normalized = normalizeResult(raw)
    normalized.elapsedMs = Math.round(performance.now() - startedAt)
    result.value = normalized
  } catch (err) {
    if (requestId !== activeRequestId) return
    result.value = null
    error.value = normalizeError(err)
  } finally {
    if (requestId === activeRequestId) loading.value = false
  }
}

function retryQuery() {
  if (loading.value) return
  const target = lastSubmitted.value || question.value.trim()
  if (!target) {
    validationError.value = '请输入查询内容后再查询'
    inputRef.value?.focus()
    return
  }
  question.value = target
  submitQuery()
}

function clearQuery() {
  activeRequestId += 1
  loading.value = false
  question.value = ''
  validationError.value = ''
  error.value = ''
  result.value = null
  lastSubmitted.value = ''
  inputRef.value?.focus()
}
</script>

<style scoped>
.agent-query-page {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  padding: 4px 0 8px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.query-card {
  position: relative;
  width: 100%;
  padding: 30px 34px 26px;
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

.card-head { display: flex; align-items: center; gap: 18px; margin-bottom: 22px; }
.query-icon-wrap { display: flex; flex-direction: column; align-items: center; gap: 10px; flex-shrink: 0; }
.query-icon {
  width: 64px; height: 64px;
  border-radius: 19px;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 12px 28px rgba(88, 86, 214, 0.34);
  display: flex; align-items: center; justify-content: center;
  color: white;
  animation: floaty 4s ease-in-out infinite;
}
.query-icon svg { width: 32px; height: 32px; }
.source-badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(88, 86, 214, 0.12);
  color: #4A47B8;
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
  font-size: 27px;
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

/* ===== Form ===== */
.query-form { display: flex; flex-direction: column; }
.query-label {
  margin-bottom: 7px;
  font-size: 13px;
  font-weight: 600;
  color: #3A3A3C;
}
.query-input-wrap { position: relative; }
.query-input {
  display: block;
  width: 100%;
  min-height: 84px;
  padding: 13px 16px;
  box-sizing: border-box;
  resize: vertical;
  border: 1.5px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.82);
  color: #1C1C1E;
  font-family: inherit;
  font-size: 15px;
  line-height: 1.55;
  transition: border-color 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
}
.query-input::placeholder { color: #A1A1A6; }
.query-input:hover:not(:disabled) { border-color: rgba(0, 0, 0, 0.14); }
.query-input:focus {
  outline: none;
  border-color: #5856D6;
  background: #fff;
  box-shadow: 0 0 0 4px rgba(88, 86, 214, 0.14);
}
.query-input:disabled { opacity: 0.65; cursor: not-allowed; }
.validation-error {
  margin: 7px 2px 0;
  font-size: 12px;
  font-weight: 500;
  color: #D70015;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
}
.endpoint {
  display: inline-flex; align-items: center; gap: 8px;
  min-width: 0;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.035);
  border: 1px solid rgba(0, 0, 0, 0.04);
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
.btn-group { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.clear-btn,
.query-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 13px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.clear-btn {
  border: 1px solid rgba(0, 0, 0, 0.06);
  background: rgba(0, 0, 0, 0.045);
  color: #3A3A3C;
}
.clear-btn:hover:not(:disabled) { background: rgba(0, 0, 0, 0.08); color: #1C1C1E; }
.clear-btn:disabled { opacity: 0.45; cursor: default; }
.query-btn {
  min-width: 96px;
  border: none;
  color: #fff;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 6px 16px rgba(88, 86, 214, 0.28);
}
.query-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 9px 22px rgba(88, 86, 214, 0.36); filter: brightness(1.03); }
.query-btn:active:not(:disabled) { transform: scale(0.98); }
.query-btn:disabled { opacity: 0.7; cursor: default; }
.query-btn-icon,
.spinner { width: 16px; height: 16px; }
.spinner { animation: spin 0.85s linear infinite; }
.clear-btn:focus-visible,
.query-btn:focus-visible,
.retry-btn:focus-visible,
.example-chip:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(88, 86, 214, 0.28); }
.input-hint {
  margin: 9px 2px 0;
  font-size: 12px;
  color: #8E8E93;
}

/* ===== Result area ===== */
.result-area { animation: fadeIn 0.3s ease both; }

.state-panel {
  border-radius: 20px;
  padding: 24px 22px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02), 0 12px 28px rgba(0, 0, 0, 0.05);
}

/* Loading */
.loading-panel { text-align: left; }
.loading-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #3A3A3C;
}
.loading-spinner {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  border: 2px solid rgba(88, 86, 214, 0.2);
  border-top-color: #5856D6;
  animation: spin 0.8s linear infinite;
}
.skeleton-row {
  padding: 11px 0;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}
.skeleton {
  display: block;
  height: 13px;
  border-radius: 7px;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.06) 25%, rgba(0, 0, 0, 0.11) 37%, rgba(0, 0, 0, 0.06) 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.state-text {
  margin: 10px 0 0;
  font-size: 12px;
  color: #8E8E93;
  text-align: center;
}

/* Error */
.error-panel { text-align: center; background: rgba(255, 59, 48, 0.05); border-color: rgba(255, 59, 48, 0.16); }
.error-icon {
  width: 44px; height: 44px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: rgba(255, 59, 48, 0.12);
  color: #D70015;
  display: flex; align-items: center; justify-content: center;
}
.error-icon svg { width: 25px; height: 25px; }
.error-title { margin: 0 0 6px; font-size: 17px; font-weight: 700; color: #1C1C1E; }
.error-message {
  margin: 0 auto 16px;
  max-width: 520px;
  font-size: 13px;
  line-height: 1.65;
  color: #6E6E73;
  word-break: break-word;
}
.retry-btn {
  padding: 9px 24px;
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
.error-tip { margin: 12px 0 0; font-size: 12px; color: #8E8E93; }

/* Result card */
.result-card {
  padding: 24px 26px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02), 0 16px 36px rgba(0, 0, 0, 0.07);
  animation: fadeIn 0.3s ease both;
}
.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.result-heading { display: flex; align-items: center; gap: 10px; }
.result-check {
  width: 30px; height: 30px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: rgba(52, 199, 89, 0.14);
  color: #1F7A3D;
}
.result-check svg { width: 16px; height: 16px; }
.result-title { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.2px; color: #1C1C1E; }
.result-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.meta-chip {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.045);
  font-size: 12px;
  font-weight: 500;
  color: #6E6E73;
  white-space: nowrap;
}

.answer-block {
  margin-bottom: 16px;
  padding: 15px 17px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(88, 86, 214, 0.08), rgba(175, 82, 222, 0.06));
  border: 1px solid rgba(88, 86, 214, 0.14);
}
.block-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 7px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: #4A47B8;
}
.block-label svg { width: 14px; height: 14px; }
.answer-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: #1C1C1E;
  white-space: pre-wrap;
  word-break: break-word;
}

.table-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}
.table-title { font-size: 13px; font-weight: 600; color: #3A3A3C; }
.table-note { font-size: 12px; color: #8E8E93; }
.table-scroll {
  overflow-x: auto;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.07);
  background: rgba(255, 255, 255, 0.78);
  -webkit-overflow-scrolling: touch;
}
.table-scroll table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.table-scroll th {
  position: sticky;
  top: 0;
  padding: 11px 14px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #6E6E73;
  background: rgba(242, 242, 247, 0.96);
  border-bottom: 1px solid rgba(0, 0, 0, 0.07);
  white-space: nowrap;
}
.table-scroll td {
  max-width: 360px;
  padding: 11px 14px;
  color: #1C1C1E;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  line-height: 1.5;
  vertical-align: top;
  white-space: pre-wrap;
  word-break: break-word;
}
.table-scroll tbody tr:first-child td { border-top: none; }
.table-scroll tbody tr:hover td { background: rgba(88, 86, 214, 0.04); }
.table-empty {
  padding: 18px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.03);
  text-align: center;
  font-size: 13px;
  color: #8E8E93;
}

.empty-result {
  padding: 22px 16px;
  border-radius: 16px;
  background: rgba(0, 0, 0, 0.028);
  text-align: center;
}
.empty-result-icon {
  width: 40px; height: 40px;
  margin: 0 auto 10px;
  border-radius: 50%;
  background: rgba(142, 142, 147, 0.14);
  color: #8E8E93;
  display: flex; align-items: center; justify-content: center;
}
.empty-result-icon svg { width: 21px; height: 21px; }
.empty-result-title { margin: 0 0 5px; font-size: 14px; font-weight: 600; color: #3A3A3C; }
.empty-result-desc { margin: 0 auto; max-width: 440px; font-size: 12px; line-height: 1.6; color: #8E8E93; }

.raw-details {
  margin-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  padding-top: 12px;
}
.raw-details summary {
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: #8E8E93;
  list-style: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  user-select: none;
}
.raw-details summary::-webkit-details-marker { display: none; }
.raw-details summary::before {
  content: '▸';
  font-size: 11px;
  transition: transform 0.2s ease;
}
.raw-details[open] summary::before { transform: rotate(90deg); }
.raw-details summary:hover { color: #5856D6; }
.raw-details summary:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(88, 86, 214, 0.22); border-radius: 6px; }
.raw-json {
  margin: 10px 0 0;
  padding: 14px;
  max-height: 280px;
  overflow: auto;
  border-radius: 12px;
  background: rgba(28, 28, 30, 0.055);
  border: 1px solid rgba(0, 0, 0, 0.05);
  font-family: 'SF Mono', ui-monospace, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  color: #3A3A3C;
  white-space: pre;
}

/* Initial empty state */
.empty-panel { text-align: center; padding: 34px 22px; }
.empty-icon {
  width: 56px; height: 56px;
  margin: 0 auto 14px;
  border-radius: 17px;
  background: linear-gradient(135deg, rgba(88, 86, 214, 0.14), rgba(175, 82, 222, 0.12));
  color: #5856D6;
  display: flex; align-items: center; justify-content: center;
}
.empty-icon svg { width: 28px; height: 28px; }
.empty-title { margin: 0 0 6px; font-size: 18px; font-weight: 700; letter-spacing: -0.3px; color: #1C1C1E; }
.empty-desc {
  margin: 0 auto 18px;
  max-width: 440px;
  font-size: 13px;
  line-height: 1.65;
  color: #6E6E73;
}
.example-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.example-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 13px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.06);
  background: rgba(255, 255, 255, 0.78);
  color: #3A3A3C;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}
.example-chip svg { width: 13px; height: 13px; color: #8E8E93; transition: color 0.2s ease; }
.example-chip:hover:not(:disabled) {
  border-color: rgba(88, 86, 214, 0.28);
  background: rgba(88, 86, 214, 0.06);
  color: #4A47B8;
  transform: translateY(-1px);
}
.example-chip:hover:not(:disabled) svg { color: #5856D6; }
.example-chip:disabled { opacity: 0.5; cursor: default; }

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
  .query-card, .query-icon, .source-dot, .result-area, .result-card, .skeleton, .loading-spinner, .spinner { animation: none; }
  .query-btn, .clear-btn, .retry-btn, .example-chip, .query-input { transition: none; }
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .agent-query-page { gap: 16px; }
  .query-card { padding: 24px 20px 22px; border-radius: 24px; }
  .card-head { gap: 14px; }
  .query-icon { width: 54px; height: 54px; border-radius: 16px; }
  .query-icon svg { width: 27px; height: 27px; }
  .head-text h2 { font-size: 22px; }
  .subtitle { font-size: 13px; }
  .result-card { padding: 20px 18px; border-radius: 20px; }
  .state-panel { padding: 20px 18px; }
}

@media (max-width: 560px) {
  .card-head { flex-direction: column; align-items: flex-start; gap: 12px; }
  .query-icon-wrap { flex-direction: row; align-items: center; gap: 12px; }
  .query-icon { width: 48px; height: 48px; border-radius: 14px; }
  .query-icon svg { width: 24px; height: 24px; }
  .head-text h2 { font-size: 21px; }
  .toolbar { flex-wrap: wrap; }
  .endpoint { flex: 1 1 100%; }
  .btn-group { width: 100%; }
  .clear-btn { flex: 0 0 96px; }
  .query-btn { flex: 1; }
  .empty-panel { padding: 28px 16px; }
  .example-list { flex-direction: column; align-items: stretch; }
  .example-chip { justify-content: center; }
  .result-header { align-items: flex-start; flex-direction: column; }
  .table-scroll td { max-width: 240px; }
}
</style>
