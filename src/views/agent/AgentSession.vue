<template>
  <div class="agent-chat-page">
    <section class="chat-card">
      <div class="chat-head">
        <div>
          <p class="eyebrow">Agent · 多轮对话</p>
          <h2>Agent 多轮对话</h2>
          <p class="subtitle">支持上下文记忆，刷新页面可恢复当前会话</p>
        </div>
        <button
          type="button"
          class="clear-btn"
          :disabled="!conversationId || clearing"
          @click="handleClear"
        >
          {{ clearing ? '清空中…' : '清空会话' }}
        </button>
      </div>

      <div ref="messagesRef" class="chat-messages">
        <p v-if="historyLoading" class="empty">正在加载历史记录…</p>
        <p v-else-if="messages.length === 0" class="empty">还没有对话，输入问题开始吧</p>
        <div v-for="msg in messages" :key="msg.id" class="message" :class="msg.role">
          <div class="bubble">{{ msg.content }}</div>
        </div>
        <div v-if="loading" class="message assistant">
          <div class="bubble typing">Agent 思考中…</div>
        </div>
      </div>

      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button
          type="button"
          class="retry-btn"
          :disabled="loading || clearing"
          @click="retry"
        >
          重试
        </button>
      </div>

      <form class="composer" @submit.prevent="send">
        <textarea
          v-model="question"
          rows="2"
          placeholder="输入问题，Enter 发送，Shift+Enter 换行"
          :disabled="loading || clearing"
          @keydown.enter.exact.prevent="send"
        ></textarea>
        <button
          type="submit"
          class="send-btn"
          :disabled="loading || clearing || !question.trim()"
        >
          {{ loading ? '发送中…' : '发送' }}
        </button>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import {
  askAgentInSession,
  getChatHistory,
  clearChatHistory
} from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

const STORAGE_KEY = 'agent_chat_conversation_id'

let messageSeq = 0
function createMessage(role, content) {
  messageSeq += 1
  return { id: `${Date.now()}-${messageSeq}`, role, content }
}

const question = ref('')
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)
const conversationId = ref(localStorage.getItem(STORAGE_KEY) || '')

const {
  loading,
  error: askError,
  execute: executeAsk,
  reset: resetAsk
} = useAsyncData(askAgentInSession)

const {
  loading: historyLoading,
  error: historyError,
  execute: executeLoadHistory,
  reset: resetHistory
} = useAsyncData(getChatHistory)

const {
  loading: clearing,
  error: clearError,
  execute: executeClearHistory,
  reset: resetClear
} = useAsyncData(clearChatHistory)

const error = computed(() => askError.value || historyError.value || clearError.value)

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

async function handleAsk(text, appendUserMessage = true) {
  if (loading.value || clearing.value) return
  lastQuestion.value = text

  if (appendUserMessage) {
    messages.value.push(createMessage('user', text))
  }

  const result = await executeAsk(text, conversationId.value || undefined)
  if (result) {
    if (result.conversationId) {
      conversationId.value = result.conversationId
      localStorage.setItem(STORAGE_KEY, result.conversationId)
    }
    messages.value.push(createMessage('assistant', result.answer))
    await scrollToBottom()
  }
}

function send() {
  const text = question.value.trim()
  if (!text || loading.value || clearing.value) return
  question.value = ''
  handleAsk(text, true)
}

async function retry() {
  if (loading.value || clearing.value) return
  if (lastQuestion.value) {
    await handleAsk(lastQuestion.value, false)
    return
  }
  if (conversationId.value) {
    const list = await executeLoadHistory(conversationId.value)
    if (list) {
      messages.value = list.map(item => createMessage(item.role, item.content))
      await scrollToBottom()
    }
  }
}

async function handleClear() {
  if (!conversationId.value || clearing.value) return
  const ok = await executeClearHistory(conversationId.value)
  if (!ok) return

  conversationId.value = ''
  localStorage.removeItem(STORAGE_KEY)
  messages.value = []
  lastQuestion.value = ''
  question.value = ''
  resetAsk()
  resetHistory()
  resetClear()
}

onMounted(async () => {
  if (!conversationId.value) return
  const list = await executeLoadHistory(conversationId.value)
  if (list) {
    messages.value = list.map(item => createMessage(item.role, item.content))
    await scrollToBottom()
  }
})
</script>

<style scoped>
.agent-chat-page {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
}

.chat-card {
  display: flex;
  flex-direction: column;
  min-height: 560px;
  padding: 28px 30px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08);
}

.chat-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.chat-head h2 {
  margin: 4px 0 6px;
  font-size: 22px;
  color: #1c1c1e;
}

.eyebrow {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #5856d6;
  letter-spacing: .4px;
}

.subtitle {
  margin: 0 0 18px;
  font-size: 13px;
  color: #8e8e93;
}

.clear-btn {
  flex-shrink: 0;
  border: 1px solid rgba(255, 59, 48, 0.25);
  border-radius: 10px;
  padding: 8px 14px;
  font-size: 13px;
  color: #c62828;
  background: rgba(255, 59, 48, 0.06);
  cursor: pointer;
}

.clear-btn:disabled {
  opacity: .45;
  cursor: not-allowed;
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

.send-btn {
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #5856d6 0%, #af52de 100%);
  cursor: pointer;
}

.send-btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}
</style>
