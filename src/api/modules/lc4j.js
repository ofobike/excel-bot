import request from '@/utils/request'
import config from '@/config'
import { ensureSuccess } from './shared'

/**
 * LangChain4j 单轮问答
 * 对应后端 Lc4jChatController#ask：POST /api/lc4j/chat/ask
 *
 * @param {string} question 用户问题（后端校验：非空且不超过 2000 字）
 * @returns {Promise<{ question: string, answer: string }>}
 */
export async function askLc4j(question) {
  const res = ensureSuccess(
    await request.post('/api/lc4j/chat/ask', { question })
  )
  const data = res.data
  if (!data?.answer) {
    throw new Error('接口未返回 answer')
  }
  return {
    question: data.question ?? question,
    answer: data.answer
  }
}

/**
 * LangChain4j 多轮问答
 * 对应 POST /api/lc4j/chat/session
 *
 * @param {string} question 本轮问题
 * @param {string} [conversationId] 会话 ID，不传表示新会话（后端生成并返回）
 * @returns {Promise<{ conversationId: string, question: string, answer: string }>}
 */
export async function askLc4jInSession(question, conversationId) {
  const body = conversationId ? { question, conversationId } : { question }
  const res = ensureSuccess(
    await request.post('/api/lc4j/chat/session', body)
  )
  const data = res.data
  if (!data?.answer) {
    throw new Error('接口未返回 answer')
  }
  return {
    conversationId: data.conversationId ?? conversationId ?? '',
    question: data.question ?? question,
    answer: data.answer
  }
}

/**
 * 构造 LangChain4j 单轮流式问答的 SSE 地址
 * 对应后端 GET /api/lc4j/chat/stream?question=...
 * （EventSource 只支持 GET，因此把参数拼在查询串里）
 *
 * @param {string} question 本轮问题
 * @returns {string} 可直接传给 new EventSource(url) 的地址
 */
export function buildLc4jStreamUrl(question) {
  const params = new URLSearchParams({ question })
  const base = config.API_BASE || ''   // 生产为空串（同源 /api）；开发为 http://localhost:8088
  return `${base}/api/lc4j/chat/stream?${params.toString()}`
}

/**
 * LangChain4j 工具调用问答
 * 对应 POST /api/lc4j/chat/tools
 * 后端会自动把 @Tool 方法提供给模型，由模型决定是否调用
 *
 * @param {string} question 用户问题
 * @returns {Promise<{ question: string, answer: string }>}
 */
export async function askLc4jWithTools(question) {
  const res = ensureSuccess(
    await request.post('/api/lc4j/chat/tools', { question })
  )
  const data = res.data
  if (!data?.answer) {
    throw new Error('接口未返回 answer')
  }
  return {
    question: data.question ?? question,
    answer: data.answer
  }
}

/**
 * LangChain4j 结构化输出：抽取单个人物
 * 对应 POST /api/lc4j/chat/extract/person
 * 返回 PersonInfo：{ name, age, city, hobbies }
 *
 * @param {string} question 一段人物描述文本
 */
export async function extractLc4jPerson(question) {
  const res = ensureSuccess(
    await request.post('/api/lc4j/chat/extract/person', { question })
  )
  const data = res.data
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('接口未返回人物信息')
  }
  return data
}

/**
 * LangChain4j 结构化输出：抽取多个人物
 * 对应 POST /api/lc4j/chat/extract/persons
 * 返回 List<PersonInfo>
 *
 * @param {string} question 一段包含多个人物的文本
 */
export async function extractLc4jPersons(question) {
  const res = ensureSuccess(
    await request.post('/api/lc4j/chat/extract/persons', { question })
  )
  return Array.isArray(res.data) ? res.data : []
}
/**
 * LangChain4j Advisor 组合问答（日志 + 顺序追踪 + 会话记忆）
 * 对应 POST /api/lc4j/chat/advisors/ask
 *
 * @param {string} question 本轮问题
 * @param {string} [conversationId] 会话 ID，不传表示新会话（后端生成并返回）
 * @returns {Promise<{ conversationId: string, question: string, answer: string }>}
 */
export async function askLc4jWithAdvisors(question, conversationId) {
  const body = conversationId ? { question, conversationId } : { question }
  const res = ensureSuccess(
    await request.post('/api/lc4j/chat/advisors/ask', body)
  )
  const data = res.data
  if (!data?.answer) {
    throw new Error('接口未返回 answer')
  }
  return {
    conversationId: data.conversationId ?? conversationId ?? '',
    question: data.question ?? question,
    answer: data.answer
  }
}

/** 查询 LangChain4j 会话历史，返回统一小写 role：user / assistant */
export async function getLc4jHistory(conversationId) {
  const res = ensureSuccess(
    await request.get('/api/lc4j/chat/history', { conversationId })
  )
  const list = Array.isArray(res.data) ? res.data : []
  return list.map(item => ({
    role: String(item.role || '').toLowerCase() === 'user' ? 'user' : 'assistant',
    content: item.content ?? ''
  }))
}

/** 清空 LangChain4j 会话记忆 */
export async function clearLc4jHistory(conversationId) {
  return ensureSuccess(
    await request.delete('/api/lc4j/chat/history', { conversationId })
  )
}
