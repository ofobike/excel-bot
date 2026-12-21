import request from '@/utils/request'
import { ensureSuccess } from './shared'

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
