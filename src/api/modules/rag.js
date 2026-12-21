import request from '@/utils/request'
import { ensureSuccess } from './shared'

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
