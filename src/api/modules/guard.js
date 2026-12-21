import request from '@/utils/request'
import { ensureSuccess, toMetricNumber, toRateBucketMap } from './shared'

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
