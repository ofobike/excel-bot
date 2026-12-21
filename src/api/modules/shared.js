/**
 * API 模块内部共享辅助函数（不对外导出，不改变 src/api/agent.js 的导出清单）
 */
export function ensureSuccess(res) {
    if (!res || typeof res !== 'object') {
        throw new Error('接口返回格式异常')
    }
    if (res.success === false) {
        throw new Error(res.message || '请求失败')
    }
    return res
}

export function toMetricNumber(value) {
    const num = Number(value)
    return Number.isFinite(num) ? num : 0
}

export function toMetricCountMap(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {}
    }
    return Object.entries(value).reduce((acc, [key, count]) => {
        acc[key] = toMetricNumber(count)
        return acc
    }, {})
}

export function toRateBucketMap(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {}
    }
    return Object.entries(value).reduce((acc, [scene, tokens]) => {
        acc[scene] = toMetricNumber(tokens)
        return acc
    }, {})
}
