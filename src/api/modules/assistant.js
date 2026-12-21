import request from '@/utils/request'
import { ensureSuccess } from './shared'

/**
 * 获取 Nacos 配置（兼容新旧两种返回结构）
 */
export async function getNacosConfig() {
    const data = await request.get('/api/nacos-config/get')
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('接口返回格式异常')
    }
    if (data.success === false) {
        throw new Error(data.message || '配置获取失败')
    }
    const cfg = data.config ?? data ?? {}
    return {
        appName: cfg['app-name'] ?? cfg.name,
        version: cfg.version,
        featureSwitch: cfg['feature-switch'] ?? cfg.featureSwitch,
        dataId: data.dataId,
        group: data.group,
        message: data.message
    }
}

/**
 * Advisor 组合问答：日志 + 顺序追踪 + 会话记忆 + RAG Advisor
 * @param {string} question 用户问题
 * @param {string} [conversationId] 可选，不传表示新会话
 */
export async function askWithAdvisors(question, conversationId) {
    const body = { question }
    if (conversationId) {
        body.conversationId = conversationId
    }
    const res = ensureSuccess(await request.post('/api/chat/advisors/ask', body))
    const data = res.data || {}
    return {
        conversationId: data.conversationId ?? conversationId ?? '',
        question: data.question ?? question,
        answer: data.answer ?? ''
    }
}

/**
 * 多步骤编排：分类 → 执行 → 汇总
 */
export async function askWorkflow(question) {
    const res = ensureSuccess(await request.post('/api/chat/workflow/ask', { question }))
    const data = res.data || {}
    return {
        question: data.question ?? question,
        intent: data.intent ?? '',
        steps: Array.isArray(data.steps) ? data.steps : [],
        answer: data.answer ?? ''
    }
}

/**
 * Spring AI Alibaba Graph 版多步骤编排
 */
export async function askWorkflowGraph(question) {
  const res = ensureSuccess(await request.post('/api/chat/workflow/graph/ask', { question }))
  const data = res.data || {}
  return {
    question: data.question ?? question,
    intent: data.intent ?? '',
    steps: Array.isArray(data.steps) ? data.steps : [],
    answer: data.answer ?? ''
  }
}
