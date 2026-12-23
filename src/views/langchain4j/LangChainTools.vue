<template>
  <div class="agent-chat-page">
    <section class="chat-card">
      <!-- 1. 头部标题区 -->
      <div class="chat-head">
        <p class="eyebrow">LangChain4j · 工具调用</p>
        <h2>LangChain4j 工具调用</h2>
        <p class="subtitle">模型自动决定是否调用工具：getCurrentTime（当前时间）、add（两数求和）</p>
      </div>

      <!-- 2. 示例问题区 -->
      <div class="example-list">
        <button
          v-for="example in examples"
          :key="example"
          type="button"
          class="example-chip"
          :disabled="loading"
          @click="useExample(example)"
        >
          {{ example }}
        </button>
      </div>

      <!-- 3. 消息列表区 -->
      <div ref="messagesRef" class="chat-messages">
        <p v-if="messages.length === 0" class="empty">还没有对话，点击示例问题或输入问题开始吧</p>
        <div v-for="(msg, index) in messages" :key="index" class="message" :class="msg.role">
          <div class="bubble">{{ msg.content }}</div>
        </div>
        <div v-if="loading" class="message assistant">
          <div class="bubble typing">思考中…</div>
        </div>
      </div>

      <!-- 4. 错误提示区 -->
      <div v-if="error" class="error-panel" role="alert">
        <span>{{ error }}</span>
        <button type="button" class="retry-btn" :disabled="loading" @click="retry">重试</button>
      </div>

      <!-- 5. 底部输入与操作区 -->
      <form class="composer" @submit.prevent="send">
        <textarea v-model="question" rows="2" maxlength="2000" placeholder="输入问题，Enter 发送，Shift+Enter 换行"
          :disabled="loading" @keydown.enter.exact.prevent="send"></textarea>
        <button type="submit" class="send-btn" :disabled="loading || !question.trim()">
          {{ loading ? '发送中…' : '发送' }}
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
import { ref, nextTick } from 'vue'
import { askLc4jWithTools } from '@/api/modules/lc4j'
import { useAsyncData } from '@/composables/useAsyncData'

// 示例问题：触发时间工具 / 加法工具
const examples = [
  '现在几点了？',
  '今天几号？',
  '请计算 123 + 456 等于多少？'
]

const question = ref('')
/** @type {import('vue').Ref<Array<{ role: string, content: string }>>} */
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)

// useAsyncData 统一管理 loading / error，并做防竞态处理
const { loading, error, execute: executeAsk, reset } = useAsyncData(askLc4jWithTools)

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

function useExample(example) {
  question.value = example
}

function clearMessages() {
  messages.value = []
  lastQuestion.value = ''
  question.value = ''
  // reset 会清空 error 并让进行中的旧请求结果失效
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
.agent-chat-page { width: 100%; max-width: 860px; margin: 0 auto; }
.chat-card { display: flex; flex-direction: column; min-height: 560px; padding: 28px 30px; border-radius: 24px; background: rgba(255, 255, 255, 0.9); border: 1px solid rgba(0, 0, 0, 0.06); box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08); }
.eyebrow { margin: 0; font-size: 12px; font-weight: 600; color: #5856d6; }
.chat-head h2 { margin: 4px 0 6px; font-size: 22px; color: #1c1c1e; }
.subtitle { margin: 0 0 14px; font-size: 13px; color: #8e8e93; }
.example-list { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.example-chip { border: 1px solid rgba(88, 86, 214, 0.25); border-radius: 999px; padding: 6px 12px; font-size: 13px; color: #5856d6; background: #f5f5ff; cursor: pointer; transition: background 0.2s; }
.example-chip:hover:not(:disabled) { background: #e9e8ff; }
.example-chip:disabled { opacity: .5; cursor: not-allowed; }
.chat-messages { flex: 1; min-height: 280px; max-height: 420px; overflow-y: auto; padding: 14px; border-radius: 16px; background: rgba(245, 245, 247, 0.8); margin-bottom: 14px; }
.empty { margin: 90px 0 0; text-align: center; color: #8e8e93; font-size: 14px; }
.message { display: flex; margin-bottom: 10px; }
.message.user { justify-content: flex-end; }
.message.assistant { justify-content: flex-start; }
.bubble { max-width: 75%; padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.5; white-space: pre-wrap; }
.message.user .bubble { background: #5856d6; color: #fff; }
.message.assistant .bubble { background: #fff; color: #1c1c1e; border: 1px solid rgba(0, 0, 0, 0.06); }
.bubble.typing { color: #8e8e93; }
.error-panel { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; margin-bottom: 12px; border-radius: 10px; background: #fff2f0; color: #cf1322; font-size: 13px; }
.retry-btn { border: none; background: #cf1322; color: #fff; padding: 4px 12px; border-radius: 6px; cursor: pointer; }
.composer { display: flex; gap: 10px; align-items: flex-end; }
.composer textarea { flex: 1; resize: none; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(0, 0, 0, 0.12); font-size: 14px; font-family: inherit; }
.send-btn { border: none; border-radius: 12px; padding: 12px 20px; font-size: 14px; font-weight: 600; color: #fff; background: linear-gradient(135deg, #5856d6 0%, #af52de 100%); cursor: pointer; }
.send-btn:disabled { opacity: .5; cursor: not-allowed; }
.clear-btn { border: 1px solid rgba(0, 0, 0, 0.1); border-radius: 12px; padding: 12px 16px; font-size: 14px; color: #3a3a3c; background: #f2f2f7; cursor: pointer; }
.clear-btn:disabled { opacity: .45; cursor: not-allowed; }
</style>
