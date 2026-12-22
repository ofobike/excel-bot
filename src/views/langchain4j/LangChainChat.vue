<template>
  <div class="agent-chat-page">
    <section class="chat-card">
      <!-- 1. 头部标题区 -->
      <div class="chat-head">
        <p class="eyebrow">LangChain4j · 对话</p>
        <h2>LangChain4j 问答</h2>
        <p class="subtitle">向 LangChain4j 提问，获取实时回答</p>
      </div>

      <!-- 2. 消息列表区 -->
      <div ref="messagesRef" class="chat-messages">
        <p v-if="messages.length === 0" class="empty">还没有对话，输入问题开始吧</p>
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
        <textarea v-model="question" rows="2" placeholder="输入问题，Enter 发送，Shift+Enter 换行"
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
import { useAsyncData } from '@/composables/useAsyncData'

const question = ref('')
/** @type {import('vue').Ref<Array<{ role: string, content: string }>>} */
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)

// TODO: 以后把这里换成真实的 LangChain4j 接口函数即可
async function mockAsk(text) {
  await new Promise(r => setTimeout(r, 500))
  return { answer: `LangChain4j 模拟回复：${text}` }
}

const { loading, error, execute: executeAsk } = useAsyncData(mockAsk)

async function scrollToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}
function clearMessages() {
  messages.value = []
  lastQuestion.value = ''
  question.value = ''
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
.subtitle { margin: 0 0 18px; font-size: 13px; color: #8e8e93; }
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
