import request from '@/utils/request'
import config from '@/config'


export async function askAgent(question) {
    const res = await request.post('/api/chat/ask', { question })
    if (!res || typeof res !== 'object') {
        throw new Error('接口返回格式异常!')
    }
    if (res.success === false) {
        throw new Error(res.message || '接口返回异常!')
    }
    const answer = res.data?.answer
    if (!answer) {
        throw new Error('接口返回数据异常!')
    }
    return {
        question: res.data?.question ?? question,
        answer
    }
}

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

function ensureSuccess(res) {
    if (!res || typeof res !== 'object') {
        throw new Error('接口返回格式异常')
    }
    if (res.success === false) {
        throw new Error(res.message || '请求失败')
    }
    return res
}

/**
 * 多轮问答：conversationId 不传表示新会话
 * @returns {{ conversationId: string, question: string, answer: string }}
 */
export async function askAgentInSession(question, conversationId) {
    const body = conversationId ? { question, conversationId } : { question }
    const res = ensureSuccess(await request.post('/api/chat/session/ask', body))
    const data = res.data
    if (!data?.answer) {
        throw new Error('接口未返回 answer')
    }
    return {
        conversationId: data.conversationId,
        question: data.question ?? question,
        answer: data.answer
    }
}

/**
 * 查询会话历史，返回统一的小写 role：user / assistant
 */
export async function getChatHistory(conversationId) {
    const res = ensureSuccess(
        await request.get('/api/chat/session/history', { conversationId })
    )
    const list = Array.isArray(res.data) ? res.data : []
    return list.map(item => ({
        role: String(item.role || '').toLowerCase() === 'user' ? 'user' : 'assistant',
        content: item.content ?? ''
    }))
}

/**
 * 清空会话记忆
 */
export async function clearChatHistory(conversationId) {
    ensureSuccess(
        await request.delete('/api/chat/session/history', { conversationId })
    )
    return true
}

/**
 * 构造多轮流式问答的 SSE 地址（EventSource 只支持 GET，因此参数拼接在查询串中）
 * @param {string} question 本轮问题
 * @param {string} [conversationId] 会话 ID，不传表示新会话
 *
 * API_BASE 取值见 @/config：
 * - 开发环境默认 http://localhost:8088（直连后端）
 * - 生产构建通过 VITE_API_BASE=（空）置空，走同源 /api（由 nginx 反向代理）
 * - 兜底用 || ''，保证未配置时也能拼出同源相对地址
 */
export function buildAgentSessionStreamUrl(question, conversationId) {
    const params = new URLSearchParams()
    params.set('question', question)
    if (conversationId) params.set('conversationId', conversationId)
    const base = config.API_BASE || ''   // 生产同源为 ''，开发默认 http://localhost:8088
    return `${base}/api/chat/session/stream?${params.toString()}`
}

/**
 * 构造单轮流式问答的 SSE 地址（EventSource 只支持 GET）
 * @param {string} question 本轮问题
 */
export function buildAgentStreamUrl(question) {
    const params = new URLSearchParams({ question })
    // 与 buildAgentSessionStreamUrl 一致：生产同源为 ''，开发默认 http://localhost:8088
    const base = config.API_BASE || ''
    return `${base}/api/chat/stream?${params.toString()}`
}

/**
 * 结构化输出：抽取单个人物信息（ChatClient.entity）
 */
export async function extractPerson(question) {
    const res = ensureSuccess(
        await request.post('/api/chat/structured/person', { question })
    )
    return res.data
}

/**
 * 结构化输出：抽取多个人物信息（ParameterizedTypeReference<List<...>>）
 */
export async function extractPersons(question) {
    const res = ensureSuccess(
        await request.post('/api/chat/structured/persons', { question })
    )
    const list = Array.isArray(res.data) ? res.data : []
    return list
}

/**
 * 结构化输出：手动 BeanOutputConverter 示例
 */
export async function extractPersonManual(question) {
    const res = ensureSuccess(
        await request.post('/api/chat/structured/person/manual', { question })
    )
    return res.data
}


/**
 * 查询 AI Token 用量统计（后端内存累计，重启会清零）
 */
export async function getChatUsage() {
    const res = ensureSuccess(await request.get('/api/chat/usage'))
    const data = res.data || {}
    return {
        requests: data.requests ?? 0,
        promptTokens: data.promptTokens ?? 0,
        completionTokens: data.completionTokens ?? 0,
        totalTokens: data.totalTokens ?? 0,
        sceneTotalTokens: data.sceneTotalTokens ?? {}
    }
}
function toMetricNumber(value) {
    const num = Number(value)
    return Number.isFinite(num) ? num : 0
}

function toMetricCountMap(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {}
    }
    return Object.entries(value).reduce((acc, [key, count]) => {
        acc[key] = toMetricNumber(count)
        return acc
    }, {})
}

/**
 * 查询 AI 可观测指标（后端内存累计，重启会清零）
 * 包含 AI 调用、错误/耗时、场景分布、RAG 命中/兜底、工具调用、Token 用量
 */
export async function getAiMetrics() {
    const res = ensureSuccess(await request.get('/api/chat/metrics'))
    const data = res.data && typeof res.data === 'object' ? res.data : {}
    const token = data.tokenUsage && typeof data.tokenUsage === 'object' ? data.tokenUsage : {}
    return {
        aiCalls: toMetricNumber(data.aiCalls),
        aiErrors: toMetricNumber(data.aiErrors),
        avgAiLatencyMs: toMetricNumber(data.avgAiLatencyMs),
        sceneCalls: toMetricCountMap(data.sceneCalls),
        ragQueries: toMetricNumber(data.ragQueries),
        ragHits: toMetricNumber(data.ragHits),
        ragFallbacks: toMetricNumber(data.ragFallbacks),
        avgRagSearchMs: toMetricNumber(data.avgRagSearchMs),
        avgRagLlmMs: toMetricNumber(data.avgRagLlmMs),
        toolCalls: toMetricNumber(data.toolCalls),
        toolErrors: toMetricNumber(data.toolErrors),
        avgToolLatencyMs: toMetricNumber(data.avgToolLatencyMs),
        toolCallsByName: toMetricCountMap(data.toolCallsByName),
        tokenUsage: {
            requests: toMetricNumber(token.requests),
            promptTokens: toMetricNumber(token.promptTokens),
            completionTokens: toMetricNumber(token.completionTokens),
            totalTokens: toMetricNumber(token.totalTokens),
            sceneTotalTokens: toMetricCountMap(token.sceneTotalTokens)
        }
    }
}
/**
 * 上传知识库文档（multipart/form-data，字段名 file）
 * @param {File} file 选中的 md/txt 文件
 * @param {(percent: number) => void} [onProgress] 上传进度回调 0~100
 */
export async function uploadRagDocument(file, onProgress) {
    const formData = new FormData()
    formData.append('file', file)
    const res = ensureSuccess(
        await request.upload('/api/rag/upload', formData, onProgress)
    )
    return {
        title: res.data?.title ?? file.name,
        chunks: res.data?.chunks ?? 0,
        skipped: Boolean(res.data?.skipped)
    }
}
/**
 * RAG 检索问答
 * @param {string} question 用户问题
 * @param {number} [topK] 可选，检索返回条数，不传用后端默认配置
 */
export async function queryRag(question, topK) {
    const body = { question }
    if (topK) {
        body.topK = Number(topK)
    }
    const res = ensureSuccess(await request.post('/api/rag/query', body))
    const data = res.data || {}
    return {
        question: data.question ?? question,
        answer: data.answer ?? '',
        sources: Array.isArray(data.sources) ? data.sources : []
    }
}

/**
 * 获取知识库文档列表
 */
export async function getRagDocuments() {
    const res = ensureSuccess(await request.get('/api/rag/documents'))
    const list = Array.isArray(res.data) ? res.data : []
    return list.map(item => ({
        title: item.title ?? '',
        contentHash: item.contentHash ?? '',
        chunks: Number(item.chunks ?? 0)
    }))
}

/**
 * 按 title 删除知识库文档（Milvus 向量 + Redis 注册表）
 */
export async function deleteRagDocument(title) {
    const res = await request.delete('/api/rag/documents', { title })
    ensureSuccess(res)
    return true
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

/**
 * 上传版本化知识库文档（multipart/form-data，字段 file + version）
 * @param {File} file 选中的 md/markdown/txt/pdf/doc/docx 文件
 * @param {string} version 版本号（如 v1 / v2）
 * @param {(percent: number) => void} [onProgress] 上传进度回调 0~100
 * @returns {Promise<{ title: string, version: string, chunks: number, skipped: boolean }>}
 */
export async function uploadVersionedRagDocument(file, version, onProgress) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('version', version)
  const res = ensureSuccess(
    await request.upload('/api/rag/versions/upload', formData, onProgress)
  )
  return {
    title: res.data?.title ?? file.name,
    version: res.data?.version ?? version,
    chunks: Number(res.data?.chunks ?? 0),
    skipped: Boolean(res.data?.skipped)
  }
}

/**
 * 版本化 RAG 检索问答（按 metadata 版本过滤）
 * @param {string} question 用户问题
 * @param {number} [topK] 可选，检索返回条数，不传用后端默认配置
 * @param {string} version 版本号（必填）
 */
export async function queryVersionedRag(question, topK, version) {
  const body = { question, version }
  if (topK) {
    body.topK = Number(topK)
  }
  const res = ensureSuccess(await request.post('/api/rag/versions/query', body))
  const data = res.data || {}
  return {
    question: data.question ?? question,
    version: data.version ?? version,
    answer: data.answer ?? '',
    sources: Array.isArray(data.sources) ? data.sources : []
  }
}

/**
 * 获取版本化知识库文档列表
 * @param {string} [version] 可选，不传返回全部版本的文档
 */
export async function getVersionedRagDocuments(version) {
  const params = version ? { version } : {}
  const res = ensureSuccess(await request.get('/api/rag/versions/documents', params))
  const list = Array.isArray(res.data) ? res.data : []
  return list.map(item => ({
    title: item.title ?? '',
    version: item.version ?? '',
    contentHash: item.contentHash ?? '',
    chunks: Number(item.chunks ?? 0)
  }))
}

/**
 * 按 title + version 删除版本化知识库文档（对应版本的向量 + 注册表）
 */
export async function deleteVersionedRagDocument(title, version) {
  const res = await request.delete('/api/rag/versions/documents', { title, version })
  ensureSuccess(res)
  return true
}

function toRateBucketMap(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {}
  }
  return Object.entries(value).reduce((acc, [scene, tokens]) => {
    acc[scene] = toMetricNumber(tokens)
    return acc
  }, {})
}

/**
 * 查询 AI 成本与稳定性护栏状态
 * （uid 上下文 + Redis 回答缓存 + Redis 令牌桶限流 + 日预算账本 + 异常人话兜底）
 * 请求头 X-User-Id 由请求拦截器统一携带
 */
export async function getAiGuardStatus() {
  const res = ensureSuccess(await request.get('/api/chat/guard/status'))
  const data = res.data && typeof res.data === 'object' ? res.data : {}
  return {
    uid: data.uid ?? '',
    enabled: Boolean(data.enabled),
    cacheEnabled: Boolean(data.cacheEnabled),
    cacheTtlSeconds: toMetricNumber(data.cacheTtlSeconds),
    cacheKeyPrefix: data.cacheKeyPrefix ?? '',
    cacheScenes: Array.isArray(data.cacheScenes) ? data.cacheScenes.map(item => String(item)) : [],
    userIdHeader: data.userIdHeader ?? '',
    dailyBudgetTokens: toMetricNumber(data.dailyBudgetTokens),
    // 功能 4：按用户日预算闸 + Redis 账本
    budgetEnabled: Boolean(data.budgetEnabled),
    budgetScenes: Array.isArray(data.budgetScenes) ? data.budgetScenes.map(item => String(item)) : [],
    budgetTtlSeconds: toMetricNumber(data.budgetTtlSeconds),
    todayBudgetRemaining: toMetricNumber(data.todayBudgetRemaining),
    rateCapacity: toMetricNumber(data.rateCapacity),
    rateRefillSeconds: toMetricNumber(data.rateRefillSeconds),
    // 功能 3：Redis 令牌桶限流
    rateLimitEnabled: Boolean(data.rateLimitEnabled),
    rateLimitScenes: Array.isArray(data.rateLimitScenes) ? data.rateLimitScenes.map(item => String(item)) : [],
    rateKeyPrefix: data.rateKeyPrefix ?? '',
    rateBuckets: toRateBucketMap(data.rateBuckets),
    serverTime: data.serverTime ?? '',
    budgetKey: data.budgetKey ?? '',
    todayBudgetUsed: toMetricNumber(data.todayBudgetUsed),
    redisOk: Boolean(data.redisOk),
    cacheKeyCount: toMetricNumber(data.cacheKeyCount),
    sampleCacheKeys: Array.isArray(data.sampleCacheKeys) ? data.sampleCacheKeys.map(item => String(item)) : []
  }
}
