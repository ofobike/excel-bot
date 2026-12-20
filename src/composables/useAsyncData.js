import { ref } from 'vue'

/**
 * 统一管理异步请求的 data / loading / error
 * @param {Function} fetcher 返回 Promise 的函数，比如 api/agent.js 里的 askAgent
 * @param {Object} [options]
 * @param {*} [options.initialData=null] data 的初始值
 * @param {boolean} [options.immediate=false] 是否创建后立刻执行一次
 */
export function useAsyncData(fetcher, options = {}) {
  const { initialData = null, immediate = false } = options

  const data = ref(initialData)
  const loading = ref(false)
  const error = ref('')

  // 请求序号：防止旧请求晚返回覆盖新结果
  let requestId = 0

  function normalizeError(err) {
    if (err?.response) {
      const status = err.response.status
      const body = err.response.data
      const detail = typeof body === 'string' ? body : (body?.message || body?.msg || '')
      return `请求失败（HTTP ${status}）${detail ? `：${detail}` : ''}`
    }
    if (err?.code === 'ECONNABORTED') return '请求超时，请稍后重试'
    if (err?.request) return '无法连接到后端服务，请确认服务正在运行'
    return err?.message || '请求失败，请稍后重试'
  }

  /**
   * 执行请求，支持传参（会原样传给 fetcher）
   * @returns {Promise<*>} 成功返回结果，失败返回 undefined（错误信息在 error.value）
   */
  async function execute(...args) {
    const currentId = ++requestId
    loading.value = true
    error.value = ''

    try {
      const result = await fetcher(...args)
      if (currentId !== requestId) return undefined // 已被更新的请求取代
      data.value = result
      return result
    } catch (err) {
      if (currentId !== requestId) return undefined
      error.value = normalizeError(err)
      return undefined
    } finally {
      if (currentId === requestId) {
        loading.value = false
      }
    }
  }
  /**
   * 重置为初始状态，并让进行中的旧请求结果失效
   * 适用场景：切换会话 / 清空历史 / 切换查询对象时，
   * 调用方可解构为 resetHistory、resetClear、resetAsk 等别名清理对应请求状态，
   * 避免旧请求晚返回把过期数据写回 data，或残留旧错误提示。
   */
  function reset() {
    requestId += 1
    data.value = initialData
    loading.value = false
    error.value = ''
  }
  if (immediate) {
    execute()
  }

  // 返回 reset，供 AgentStream.vue / AgentSession.vue 等调用方解构使用
  return { data, loading, error, execute, reset }
}
