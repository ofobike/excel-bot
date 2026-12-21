<template>
  <div class="workflow-page">
    <section class="workflow-card">
      <div class="head">
        <div>
          <p class="eyebrow">Agent · Spring AI Alibaba Graph</p>
          <h2>Graph 多步骤编排测试</h2>
          <p class="subtitle">StateGraph 节点 + 条件边 + OverAllState 共享状态</p>
        </div>
        <span class="graph-badge">Alibaba Graph</span>
      </div>

      <p class="endpoint">POST /api/chat/workflow/graph/ask</p>

      <form class="composer" @submit.prevent="submit">
        <textarea
          v-model="question"
          rows="3"
          placeholder="例如：现在几点了？顺便查一下 Nacos 配置的版本号"
          :disabled="loading"
          @keydown.enter.exact.prevent="submit"
        ></textarea>
        <div class="actions">
          <button type="button" class="btn secondary" :disabled="loading" @click="clearAll">
            清空
          </button>
          <button
            type="submit"
            class="btn primary"
            :disabled="loading || !question.trim()"
          >
            {{ loading ? '执行中…' : '执行 Graph 工作流' }}
          </button>
        </div>
      </form>

      <div class="examples">
        <span class="examples-label">示例：</span>
        <button
          v-for="example in examples"
          :key="example"
          type="button"
          class="example-btn"
          :disabled="loading"
          @click="fillExample(example)"
        >
          {{ example }}
        </button>
      </div>

      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" :disabled="loading" @click="submit">
          重试
        </button>
      </div>

      <div v-if="loading" class="state-panel">
        正在执行 Graph 工作流（classify → 条件分支 → execute → summarize）…
      </div>

      <div v-else-if="result" class="result-section">
        <div class="result-head">
          <h3 class="section-title">执行结果</h3>
          <span class="intent-badge">意图：{{ result.intent }}</span>
        </div>

        <h4 class="sub-title">Graph 节点执行步骤</h4>
        <ol class="steps-list">
          <li v-for="(step, index) in result.steps" :key="index" class="step-item">
            <span class="step-index">{{ index + 1 }}</span>
            <span class="step-text">{{ step }}</span>
          </li>
        </ol>

        <h4 class="sub-title">最终回答</h4>
        <p class="answer-text">{{ result.answer }}</p>
      </div>

      <p v-else class="empty">
        输入问题或点击示例，测试 Spring AI Alibaba Graph 多步骤编排
      </p>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { askWorkflowGraph } from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

const examples = [
  '现在几点了？',
  '当前 Nacos 配置的版本号是多少？',
  '现在几点了？顺便查一下 Nacos 配置的版本号',
  '知识库里 Spring AI 多轮会话记忆是怎么实现的？',
  '生成 3 条用户测试数据',
  '你好，请简单介绍一下你自己'
]

const question = ref('')
const result = ref(null)

const { loading, error, execute, reset } = useAsyncData(askWorkflowGraph)

function fillExample(text) {
  question.value = text
}

function clearAll() {
  question.value = ''
  result.value = null
  reset()
}

async function submit() {
  const text = question.value.trim()
  if (!text || loading.value) return

  result.value = null
  const data = await execute(text)
  if (data) {
    result.value = data
  }
}
</script>

<style scoped>
.workflow-page {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.workflow-card {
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
  margin: 0 0 10px;
  font-size: 13px;
  color: #8e8e93;
}

.graph-badge {
  flex-shrink: 0;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #1f7a3d;
  background: rgba(52, 199, 89, 0.12);
}

.endpoint {
  margin: 0 0 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  color: #8e8e93;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  min-height: 86px;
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

.examples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.examples-label {
  font-size: 12px;
  color: #8e8e93;
}

.example-btn {
  border: 1px solid rgba(88, 86, 214, 0.2);
  border-radius: 999px;
  padding: 5px 11px;
  font-size: 12px;
  color: #5856d6;
  background: rgba(88, 86, 214, 0.06);
  cursor: pointer;
}

.example-btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.error-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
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
  padding: 18px;
  border-radius: 12px;
  background: #f2f2f7;
  color: #8e8e93;
  font-size: 13px;
  text-align: center;
}

.result-section {
  margin-top: 18px;
}

.result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section-title {
  margin: 0;
  font-size: 15px;
  color: #1c1c1e;
}

.intent-badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #5856d6;
  background: rgba(88, 86, 214, 0.1);
}

.sub-title {
  margin: 14px 0 8px;
  font-size: 13px;
  color: #636366;
}

.steps-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: #f2f2f7;
  font-size: 13px;
  color: #3a3a3c;
}

.step-index {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #5856d6;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-text {
  word-break: break-word;
}

.answer-text {
  margin: 0;
  padding: 14px 16px;
  border-radius: 14px;
  background: #f2f2f7;
  font-size: 14px;
  line-height: 1.7;
  color: #1c1c1e;
  white-space: pre-wrap;
  word-break: break-word;
}

.empty {
  margin: 18px 0 0;
  font-size: 13px;
  color: #8e8e93;
  text-align: center;
}

@media (max-width: 640px) {
  .workflow-card {
    padding: 20px 18px;
  }

  .head {
    flex-direction: column;
  }
}
</style>
