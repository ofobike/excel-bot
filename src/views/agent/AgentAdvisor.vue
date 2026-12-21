<template>
  <div class="advisor-page">
    <section class="advisor-card">
      <div class="head">
        <div>
          <p class="eyebrow">Agent · Advisor 组合</p>
          <h2>Advisor 组合测试</h2>
          <p class="subtitle">日志 + 顺序追踪 + 会话记忆 + RAG Advisor 组合调用</p>
        </div>
        <div class="head-actions">
          <span class="session-id">会话 ID：{{ conversationId || '（新会话）' }}</span>
          <button
            type="button"
            class="btn secondary"
            :disabled="loading"
            @click="newSession"
          >
            新会话
          </button>
        </div>
      </div>

      <p class="endpoint">POST /api/chat/advisors/ask</p>

      <div ref="messagesRef" class="chat-messages">
        <p v-if="messages.length === 0" class="empty">
          输入问题开始测试；第二轮会自动带上 conversationId
        </p>

        <div
          v-for="msg in messages"
          :key="msg.id"
          class="message"
          :class="msg.role"
        >
          <div class="bubble">{{ msg.content }}</div>
        </div>

        <div v-if="loading" class="message assistant">
          <div class="bubble typing">Advisor 链路处理中…</div>
        </div>
      </div>

      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" :disabled="loading" @click="retry">
          重试
        </button>
      </div>

      <form class="composer" @submit.prevent="send">
        <textarea
          v-model="question"
          rows="2"
          placeholder="例如：Spring AI 多轮会话记忆是怎么实现的？"
          :disabled="loading"
          @keydown.enter.exact.prevent="send"
        ></textarea>
        <button
          type="submit"
          class="btn primary"
          :disabled="loading || !question.trim()"
        >
          {{ loading ? '请求中…' : '发送' }}
        </button>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { askWithAdvisors } from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

let messageSeq = 0
function createMessage(role, content) {
  messageSeq += 1
  return { id: `${Date.now()}-${messageSeq}`, role, content }
}

const question = ref('')
const conversationId = ref('')
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)

const {
  loading,
  error,
  execute,
  reset
} = useAsyncData(askWithAdvisors)

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

async function handleAsk(text, appendUserMessage = true) {
  if (!text || loading.value) return

  lastQuestion.value = text
  if (appendUserMessage) {
    messages.value.push(createMessage('user', text))
  }

  const data = await execute(text, conversationId.value || undefined)
  if (data) {
    if (data.conversationId) {
      conversationId.value = data.conversationId
    }
    messages.value.push(createMessage('assistant', data.answer))
    await scrollToBottom()
  }
}

function send() {
  const text = question.value.trim()
  if (!text || loading.value) return
  question.value = ''
  handleAsk(text, true)
}

function retry() {
  if (lastQuestion.value) {
    handleAsk(lastQuestion.value, false)
  }
}

function newSession() {
  if (loading.value) return
  conversationId.value = ''
  messages.value = []
  lastQuestion.value = ''
  question.value = ''
  reset()
}
</script>

<style scoped>
.advisor-page {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.advisor-card {
  display: flex;
  flex-direction: column;
  min-height: 560px;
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
  flex-wrap: wrap;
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

.head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.session-id {
  font-size: 12px;
  color: #8e8e93;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.endpoint {
  margin: 0 0 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  color: #8e8e93;
}

.chat-messages {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  padding: 14px 4px;
  max-height: 420px;
}

.empty {
  color: #8e8e93;
  font-size: 13px;
  text-align: center;
  margin-top: 40px;
}

.message {
  display: flex;
}

.message.user {
  justify-content: flex-end;
}

.bubble {
  max-width: 78%;
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.message.user .bubble {
  background: #5856d6;
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message.assistant .bubble {
  background: #f2f2f7;
  color: #1c1c1e;
  border-bottom-left-radius: 4px;
}

.typing {
  color: #8e8e93;
}

.error-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0;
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

.composer {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  margin-top: 12px;
}

.composer textarea {
  flex: 1;
  resize: vertical;
  min-height: 48px;
  max-height: 140px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

.composer textarea:focus {
  border-color: #5856d6;
}

.btn {
  border-radius: 10px;
  padding: 10px 16px;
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
</style>
