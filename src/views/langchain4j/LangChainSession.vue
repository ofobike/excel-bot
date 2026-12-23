<template>
  <div class="agent-chat-page">
    <section class="chat-card">
      <!-- 1. 头部标题区 -->
      <div class="chat-head">
        <p class="eyebrow">LangChain4j · 多轮对话</p>
        <h2>LangChain4j 多轮对话</h2>
        <p class="subtitle">
          LangChain4j 多轮问答 · 会话：{{ conversationId || '新会话' }}
        </p>
      </div>

      <!-- 2. 消息列表区 -->
      <div ref="messagesRef" class="chat-messages">
        <p v-if="historyLoading" class="empty">正在加载历史记录…</p>
        <p v-else-if="messages.length === 0" class="empty">还没有对话，输入问题开始吧</p>
        <div v-for="(msg, index) in messages" :key="index" class="message" :class="msg.role">
          <div class="bubble">{{ msg.content }}</div>
        </div>
        <div v-if="loading" class="message assistant">
          <div class="bubble typing">思考中…</div>
        </div>
      </div>

      <!-- 3. 错误提示区 -->
      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" :disabled="loading" @click="retry">重试</button>
      </div>

      <!-- 4. 底部输入与操作区 -->
      <form class="composer" @submit.prevent="send">
        <textarea v-model="question" rows="2" maxlength="2000" placeholder="输入问题，Enter 发送，Shift+Enter 换行"
          :disabled="loading" @keydown.enter.exact.prevent="send"></textarea>
        <button type="submit" class="send-btn" :disabled="loading || !question.trim()">
          {{ loading ? '发送中…' : '发送' }}
        </button>
        <button type="button" class="clear-btn" :disabled="loading || (messages.length === 0 && !conversationId)"
          @click="clearMessages">
          清空会话
        </button>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { askLc4jInSession, getLc4jHistory, clearLc4jHistory } from '@/api/modules/lc4j'
import { useAsyncData } from '@/composables/useAsyncData'

// localStorage 的 key：跨刷新保留会话 ID
const STORAGE_KEY = 'lc4j_chat_conversation_id'

const question = ref('')
/** @type {import('vue').Ref<Array<{ role: string, content: string }>>} */
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)
const historyLoading = ref(false)

// 从 localStorage 恢复上一次的会话 ID；为空表示新会话
const conversationId = ref(localStorage.getItem(STORAGE_KEY) || '')

// 每次 executeAsk(text) 时才执行，因此能读到最新的 conversationId
const { loading, error, execute: executeAsk, reset } = useAsyncData(
  (text) => askLc4jInSession(text, conversationId.value || undefined)
)

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

// 刷新页面后按 conversationId 从后端（Redis）恢复历史
onMounted(async () => {
  if (!conversationId.value) return
  historyLoading.value = true
  try {
    messages.value = await getLc4jHistory(conversationId.value)
    await scrollToBottom()
  } catch (e) {
    console.warn('加载 LangChain4j 历史记录失败', e)
  } finally {
    historyLoading.value = false
  }
})

async function clearMessages() {
  if (conversationId.value) {
    try {
      await clearLc4jHistory(conversationId.value)
    } catch (e) {
      console.warn('清空 LangChain4j 历史记录失败', e)
    }
  }
  messages.value = []
  lastQuestion.value = ''
  question.value = ''
  conversationId.value = ''
  localStorage.removeItem(STORAGE_KEY)
  reset()
}

async function askQuestion(text, appendUserMessage = true) {
  if (loading.value) return
  lastQuestion.value = text
  if (appendUserMessage) {
    messages.value.push({ role: 'user', content: text })
  }

  const res = await executeAsk(text)
  if (!res) return

  // 首轮后端生成 conversationId，前端保存供后续轮次和刷新后使用
  if (res.conversationId) {
    conversationId.value = res.conversationId
    localStorage.setItem(STORAGE_KEY, res.conversationId)
  }

  messages.value.push({ role: 'assistant', content: res.answer })
  await scrollToBottom()
}

function send() {
  const text = question.value.trim()
  if (!text) return
  question.value = ''
  askQuestion(text, true)
}

function retry() {
  if (lastQuestion.value) {
    askQuestion(lastQuestion.value, false)
  }
}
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
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08);
}

.eyebrow {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #5856d6;
}

.chat-head h2 {
  margin: 4px 0 6px;
  font-size: 22px;
  color: #1c1c1e;
}

.subtitle {
  margin: 0 0 18px;
  font-size: 13px;
  color: #8e8e93;
  word-break: break-all;
}

.chat-messages {
  flex: 1;
  min-height: 280px;
  max-height: 420px;
  overflow-y: auto;
  padding: 14px;
  border-radius: 16px;
  background: rgba(245, 245, 247, 0.8);
  margin-bottom: 14px;
}

.empty {
  margin: 90px 0 0;
  text-align: center;
  color: #8e8e93;
  font-size: 14px;
}

.message {
  display: flex;
  margin-bottom: 10px;
}

.message.user {
  justify-content: flex-end;
}

.message.assistant {
  justify-content: flex-start;
}

.bubble {
  max-width: 75%;
  padding: 10px 14px;
  border-radius: 14px;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.message.user .bubble {
  background: #5856d6;
  color: #fff;
}

.message.assistant .bubble {
  background: #fff;
  color: #1c1c1e;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.bubble.typing {
  color: #8e8e93;
}

.error-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  margin-bottom: 12px;
  border-radius: 10px;
  background: #fff2f0;
  color: #cf1322;
  font-size: 13px;
}

.retry-btn {
  border: none;
  background: #cf1322;
  color: #fff;
  padding: 4px 12px;
  border-radius: 6px;
  cursor: pointer;
}

.composer {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.composer textarea {
  flex: 1;
  resize: none;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 14px;
  font-family: inherit;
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

.clear-btn {
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
  color: #3a3a3c;
  background: #f2f2f7;
  cursor: pointer;
}

.clear-btn:disabled {
  opacity: .45;
  cursor: not-allowed;
}
</style>
