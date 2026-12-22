<template>
    <div class="agent-chat-page">
        <section class="chat-card">
            <div class="chat-head">
                <p class="eyebrow">Agent · 对话</p>
                <h2>Agent 问答</h2>
                <p class="subtitle">向 Agent 提问，获取实时回答</p>
            </div>

            <div ref="messagesRef" class="chat-messages">
                <p v-if="messages.length === 0" class="empty">还没有对话，输入问题开始吧</p>
                <div v-for="(msg, index) in messages" :key="index" class="message" :class="msg.role">
                    <div class="bubble">{{ msg.content }}</div>
                </div>
                <div v-if="loading" class="message assistant">
                    <div class="bubble typing">Agent 思考中…</div>
                </div>
            </div>

            <div v-if="error" class="error-panel" role="alert">
                <span>{{ error }}</span>
                <button type="button" class="retry-btn" :disabled="loading" @click="retry">
                    重试
                </button>
            </div>

            <form class="composer" @submit.prevent="send">
                <textarea v-model="question" rows="2" placeholder="输入问题，Enter 发送，Shift+Enter 换行" :disabled="loading"
                    @keydown.enter.exact.prevent="send"></textarea>
                <button type="submit" class="send-btn" :disabled="loading || !question.trim()">
                    {{ loading ? '发送中…' : '发送' }}
                </button>
                <button type="button" class="clear-btn" :disabled="loading || messages.length === 0"
                    @click="messages = []">
                    清空
                </button>
            </form>
        </section>
    </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { askAgent } from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

const question = ref('')
const messages = ref([])
const lastQuestion = ref('')
const messagesRef = ref(null)

const { loading, error, execute: executeAsk } = useAsyncData(askAgent)

async function scrollToBottom() {
    await nextTick()
    if (messagesRef.value) {
        messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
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

.clear-btn {
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #3a3a3c;
    background: #f2f2f7;
    cursor: pointer;
    transition: background 0.2s;
}

.clear-btn:hover:not(:disabled) {
    background: #e5e5ea;
}

.clear-btn:disabled {
    opacity: .45;
    cursor: not-allowed;
}
</style>
