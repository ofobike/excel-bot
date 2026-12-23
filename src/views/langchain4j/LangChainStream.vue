<template>
  <div class="agent-chat-page">
    <section class="chat-card">
      <!-- 1. 头部标题区 -->
      <div class="chat-head">
        <p class="eyebrow">LangChain4j · 流式对话</p>
        <h2>LangChain4j 流式问答</h2>
        <p class="subtitle">回答逐字输出（SSE 流式）</p>
      </div>

      <!-- 2. 消息列表区 -->
      <div ref="messagesRef" class="chat-messages">
        <p v-if="messages.length === 0" class="empty">还没有对话，输入问题开始吧</p>
        <div v-for="(msg, index) in messages" :key="index" class="message" :class="msg.role">
          <div class="bubble">{{ msg.content || (msg.role === 'assistant' && loading ? '…' : '') }}</div>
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
          {{ loading ? '生成中…' : '发送' }}
        </button>
        <button type="button" class="clear-btn" :disabled="loading || messages.length === 0"
          @click="clearMessages">
          清空
        </button>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue'
import { buildLc4jStreamUrl } from '@/api/modules/lc4j'

const question = ref('')
/** @type {import('vue').Ref<Array<{ role: string, content: string }>>} */
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)

const loading = ref(false)  // 流式生成中
const error = ref('')       // 流式错误提示

// EventSource 实例：离开页面或结束时必须 close，否则会自动重连
let eventSource = null

function closeStream() {
  if (eventSource) {
    eventSource.close()
    eventSource = null
  }
}

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

function clearMessages() {
  if (loading.value) return
  closeStream()
  messages.value = []
  lastQuestion.value = ''
  question.value = ''
  error.value = ''
}

function startStream(text, appendUserMessage = true) {
  if (loading.value) return

  error.value = ''
  lastQuestion.value = text

  if (appendUserMessage) {
    messages.value.push({ role: 'user', content: text })
  }

  // 先插入一条空的 assistant 消息，后续收到 delta 就往里追加内容
  messages.value.push({ role: 'assistant', content: '' })
  const assistantIndex = messages.value.length - 1

  loading.value = true
  scrollToBottom()

  // 先关闭旧连接，再创建新连接
  closeStream()
  const es = new EventSource(buildLc4jStreamUrl(text))
  eventSource = es

  let finished = false

  // done / error 共用：加锁防重复处理，关闭连接防浏览器自动重连
  function finish() {
    if (finished) return
    finished = true
    loading.value = false
    closeStream()
  }

  es.addEventListener('delta', event => {
    if (finished) return
    try {
      const data = JSON.parse(event.data)
      if (data.content) {
        messages.value[assistantIndex].content += data.content
        scrollToBottom()
      }
    } catch (e) {
      // 忽略单条解析异常
    }
  })

  es.addEventListener('done', () => {
    if (finished) return
    if (!messages.value[assistantIndex].content) {
      messages.value[assistantIndex].content = '（无回答内容）'
    }
    finish()
    scrollToBottom()
  })

  es.addEventListener('error', event => {
    if (finished) return

    // 区分“后端发送的 error 事件（有 data）”和“EventSource 网络错误（无 data）”
    const raw = event?.data
    if (typeof raw === 'string' && raw) {
      try {
        const data = JSON.parse(raw)
        error.value = data.message || '生成失败，请稍后重试'
      } catch (e) {
        error.value = '生成失败，请稍后重试'
      }
    } else {
      error.value = '连接已断开或服务不可用'
    }

    // 还没收到任何内容时，删掉占位的空 assistant 气泡
    if (!messages.value[assistantIndex].content) {
      messages.value.splice(assistantIndex, 1)
    }
    finish()
  })
}

function send() {
  const text = question.value.trim()
  if (!text || loading.value) return
  question.value = ''
  startStream(text, true)
}

function retry() {
  if (loading.value || !lastQuestion.value) return
  // 重试不重复追加用户消息
  startStream(lastQuestion.value, false)
}

onBeforeUnmount(() => {
  // 离开页面时断开连接，防止后台继续接收/自动重连
  closeStream()
})
</script>

<style scoped>
.agent-chat-page { width: 100%; max-width: 860px; margin: 0 auto; }
.chat-card { display: flex; flex-direction: column; min-height: 560px; padding: 28px 30px; border-radius: 24px; background: rgba(255, 255, 255, 0.9); border: 1px solid rgba(0, 0, 0, 0.06); box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08); }
.eyebrow { margin: 0; font-size: 12px; font-weight: 600; color: #5856d6; }
.chat-head h2 { margin: 4px 0 6px; font-size: 22px; color: #1c1c1e; }
.subtitle { margin: 0 0 18px; font-size: 13px; color: #8e8e93; }
.chat-messages { flex: 1; min-height: 280px; max-height: 420px; overflow-y: auto; padding: 14px; border-radius: 16px; background: rgba(245, 245, 247, 0.8); margin-bottom: 14px; }
.empty { margin: 90px 0 0; text-align: center; color: #8e8e93; font-size: 14px; }
.message { display: flex; margin-bottom: 10px; }
.message.user { justify-content: flex-end; }
.message.assistant { justify-content: flex-start; }
.bubble { max-width: 75%; padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.5; white-space: pre-wrap; }
.message.user .bubble { background: #5856d6; color: #fff; }
.message.assistant .bubble { background: #fff; color: #1c1c1e; border: 1px solid rgba(0, 0, 0, 0.06); }
.error-panel { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; margin-bottom: 12px; border-radius: 10px; background: #fff2f0; color: #cf1322; font-size: 13px; }
.retry-btn { border: none; background: #cf1322; color: #fff; padding: 4px 12px; border-radius: 6px; cursor: pointer; }
.composer { display: flex; gap: 10px; align-items: flex-end; }
.composer textarea { flex: 1; resize: none; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(0, 0, 0, 0.12); font-size: 14px; font-family: inherit; }
.send-btn { border: none; border-radius: 12px; padding: 12px 20px; font-size: 14px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #5856d6 0%, #af52de 100%); cursor: pointer; }
.send-btn:disabled { opacity: .5; cursor: not-allowed; }
.clear-btn { border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 12px; padding: 12px 16px; font-size: 14px; color: #3a3a3c; background: #f2f2f7; cursor: pointer; }
.clear-btn:disabled { opacity: .45; cursor: not-allowed; }
</style>
