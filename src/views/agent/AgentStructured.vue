<template>
  <div class="structured-page">
    <section class="structured-card">
      <div class="head">
        <p class="eyebrow">Agent · 结构化输出</p>
        <h2>结构化信息抽取</h2>
        <p class="subtitle">模型回复会被稳定映射为 Java 对象对应的 JSON</p>
      </div>

      <div class="tabs">
        <button
          v-for="item in modes"
          :key="item.key"
          type="button"
          class="tab-btn"
          :class="{ active: mode === item.key }"
          :disabled="loading"
          @click="switchMode(item.key)"
        >
          {{ item.label }}
        </button>
      </div>

      <p class="endpoint">{{ currentMode.endpoint }}</p>

      <form class="input-area" @submit.prevent="submit">
        <textarea
          v-model="question"
          rows="3"
          :placeholder="currentMode.placeholder"
          :disabled="loading"
        ></textarea>
        <div class="actions">
          <button
            type="button"
            class="btn secondary"
            :disabled="loading"
            @click="fillExample"
          >
            填入示例
          </button>
          <button
            type="button"
            class="btn secondary"
            :disabled="loading"
            @click="clearAll"
          >
            清空
          </button>
          <button
            type="submit"
            class="btn primary"
            :disabled="loading || !question.trim()"
          >
            {{ loading ? '抽取中…' : '开始抽取' }}
          </button>
        </div>
      </form>

      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" :disabled="loading" @click="submit">
          重试
        </button>
      </div>

      <div v-if="loading" class="state-panel">模型正在抽取结构化数据…</div>

      <div v-else-if="hasResult" class="result-panel">
        <h3 class="result-title">抽取结果</h3>

        <div class="person-list">
          <div v-for="(person, index) in resultList" :key="index" class="person-card">
            <div class="person-row">
              <span class="field-name">姓名</span>
              <span class="field-value">{{ display(person.name) }}</span>
            </div>
            <div class="person-row">
              <span class="field-name">年龄</span>
              <span class="field-value">{{ display(person.age) }}</span>
            </div>
            <div class="person-row">
              <span class="field-name">城市</span>
              <span class="field-value">{{ display(person.city) }}</span>
            </div>
            <div class="person-row">
              <span class="field-name">爱好</span>
              <span class="field-value">{{ formatHobbies(person.hobbies) }}</span>
            </div>
          </div>
        </div>

        <details class="raw-box">
          <summary>查看原始 JSON</summary>
          <pre>{{ JSON.stringify(result, null, 2) }}</pre>
        </details>
      </div>

      <p v-else-if="!loading" class="empty">输入一段文字，点击「开始抽取」查看结果</p>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { extractPerson, extractPersons, extractPersonManual } from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

const modes = [
  {
    key: 'person',
    label: '单个人物',
    endpoint: 'POST /api/chat/structured/person',
    placeholder: '张三，28岁，杭州人，喜欢打篮球和摄影'
  },
  {
    key: 'persons',
    label: '多个人物',
    endpoint: 'POST /api/chat/structured/persons',
    placeholder: '张三28岁杭州人，李四35岁上海人，喜欢读书'
  },
  {
    key: 'manual',
    label: '手动 Converter',
    endpoint: 'POST /api/chat/structured/person/manual',
    placeholder: '王五，40岁，北京人，爱好是跑步'
  }
]

const mode = ref('person')
const question = ref('')
const result = ref(null)

const currentMode = computed(
  () => modes.find(item => item.key === mode.value) || modes[0]
)

const fetcherMap = {
  person: extractPerson,
  persons: extractPersons,
  manual: extractPersonManual
}

const { loading, error, execute, reset } = useAsyncData((text) => {
  const fetcher = fetcherMap[mode.value]
  return fetcher(text)
})

const hasResult = computed(() => result.value !== null && result.value !== undefined)

const resultList = computed(() => {
  if (Array.isArray(result.value)) return result.value
  if (result.value && typeof result.value === 'object') return [result.value]
  return []
})

function display(value) {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

function formatHobbies(hobbies) {
  if (!Array.isArray(hobbies) || hobbies.length === 0) return '—'
  return hobbies.join('、')
}

async function submit() {
  const text = question.value.trim()
  if (!text || loading.value) return
  const data = await execute(text)
  if (data !== undefined) {
    result.value = data
  }
}

function switchMode(nextMode) {
  if (loading.value || mode.value === nextMode) return
  mode.value = nextMode
  result.value = null
  reset()
}

function fillExample() {
  question.value = currentMode.value.placeholder
}

function clearAll() {
  question.value = ''
  result.value = null
  reset()
}
</script>

<style scoped>
.structured-page {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
}

.structured-card {
  padding: 28px 30px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08);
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

.tabs {
  display: inline-flex;
  gap: 6px;
  padding: 4px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.04);
  margin-bottom: 10px;
}

.tab-btn {
  border: none;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 13px;
  color: #636366;
  background: transparent;
  cursor: pointer;
}

.tab-btn.active {
  background: #fff;
  color: #5856d6;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.tab-btn:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.endpoint {
  margin: 0 0 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  color: #8e8e93;
}

.input-area textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  min-height: 80px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

.input-area textarea:focus {
  border-color: #5856d6;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}

.btn {
  border-radius: 10px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn.secondary {
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: #fff;
  color: #3a3a3c;
}

.btn.primary {
  border: none;
  color: #fff;
  background: linear-gradient(135deg, #5856d6 0%, #af52de 100%);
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
  margin-top: 14px;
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

.state-panel {
  margin-top: 16px;
  padding: 14px;
  border-radius: 12px;
  background: #f2f2f7;
  color: #8e8e93;
  font-size: 13px;
  text-align: center;
}

.result-panel {
  margin-top: 18px;
}

.result-title {
  margin: 0 0 10px;
  font-size: 15px;
  color: #1c1c1e;
}

.person-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.person-card {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f2f2f7;
}

.person-row {
  display: flex;
  gap: 12px;
  padding: 4px 0;
  font-size: 13px;
}

.field-name {
  width: 56px;
  flex-shrink: 0;
  color: #8e8e93;
}

.field-value {
  color: #1c1c1e;
  font-weight: 500;
  word-break: break-word;
}

.raw-box {
  margin-top: 12px;
  font-size: 12px;
  color: #636366;
}

.raw-box pre {
  margin: 8px 0 0;
  padding: 12px;
  border-radius: 10px;
  background: #1c1c1e;
  color: #f2f2f7;
  overflow-x: auto;
}

.empty {
  margin-top: 16px;
  color: #8e8e93;
  font-size: 13px;
  text-align: center;
}
</style>
