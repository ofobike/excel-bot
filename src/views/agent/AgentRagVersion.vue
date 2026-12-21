<template>
  <div class="rag-page">
    <section class="rag-card">
      <div class="head">
        <p class="eyebrow">Agent · 知识库</p>
        <h2>版本化知识库</h2>
        <p class="subtitle">
          基于 metadata 版本隔离 + filterExpression 版本过滤，文档按 title + version 隔离存储与检索，不同版本的上传、删除与问答互不影响
        </p>
      </div>

      <!-- 1. 上传文档 -->
      <div class="section">
        <h3 class="section-title">1. 上传版本化文档</h3>

        <div class="upload-row">
          <label class="field-label">
            版本号
            <input
              v-model="uploadVersion"
              type="text"
              class="version-input"
              placeholder="如 v1 / v2"
              maxlength="64"
              :disabled="uploading"
            />
          </label>
          <input
            type="file"
            accept=".md,.markdown,.txt,.pdf,.doc,.docx"
            :disabled="uploading"
            @change="onFileChange"
          />
          <button
            type="button"
            class="btn primary"
            :disabled="uploading || !selectedFile"
            @click="handleUpload"
          >
            {{ uploading ? '上传中…' : '上传并入库' }}
          </button>
        </div>
        <p class="hint">版本号必填，只允许字母、数字、点、下划线、连字符（1~64 位），如 v1、v2</p>

        <p v-if="selectedFile" class="file-name">已选择：{{ selectedFile.name }}</p>

        <div v-if="uploading" class="progress">
          <div class="progress-bar" :style="{ width: uploadProgress + '%' }"></div>
        </div>
        <p v-if="uploading" class="progress-text">上传进度：{{ uploadProgress }}%</p>

        <p v-if="uploadMessage" class="success-text">{{ uploadMessage }}</p>

        <div v-if="uploadErrorText" class="error-panel" role="alert">
          <span>{{ uploadErrorText }}</span>
          <button type="button" class="retry-btn" :disabled="uploading" @click="handleUpload">
            重试
          </button>
        </div>
      </div>

      <!-- 2. 文档列表 -->
      <div class="section">
        <div class="section-head">
          <h3 class="section-title">2. 文档列表（{{ documents.length }}）</h3>
          <div class="doc-actions">
            <label class="field-label">
              版本筛选
              <input
                v-model="filterVersion"
                type="text"
                class="version-input"
                placeholder="留空查看全部版本"
                maxlength="64"
                :disabled="docsLoading || deleting"
                @keydown.enter.exact.prevent="reloadDocuments"
              />
            </label>
            <button
              type="button"
              class="btn secondary"
              :disabled="docsLoading || deleting"
              @click="reloadDocuments"
            >
              {{ docsLoading ? '查询中…' : '按版本查询' }}
            </button>
            <button
              type="button"
              class="btn secondary"
              :disabled="docsLoading || deleting"
              @click="reloadDocuments"
            >
              {{ docsLoading ? '刷新中…' : '刷新' }}
            </button>
          </div>
        </div>

        <div v-if="docsErrorText" class="error-panel" role="alert">
          <span>{{ docsErrorText }}</span>
          <button type="button" class="retry-btn" :disabled="docsLoading || deleting" @click="reloadDocuments">
            重试
          </button>
        </div>

        <div v-if="docsLoading && documents.length === 0" class="state-panel">
          正在加载文档列表…
        </div>
        <p v-else-if="documents.length === 0" class="empty">
          {{ filterVersion.trim() ? `版本 ${filterVersion.trim()} 下暂无文档` : '暂无文档，请先上传' }}
        </p>

        <div v-else class="doc-list">
          <div v-for="doc in documents" :key="docKey(doc)" class="doc-item">
            <div class="doc-info">
              <div class="doc-title-row">
                <strong class="doc-title">{{ doc.title }}</strong>
                <span class="version-tag">{{ doc.version }}</span>
              </div>
              <span class="doc-meta">
                {{ doc.chunks }} 个切片 · hash {{ formatHash(doc.contentHash) }}
              </span>
            </div>
            <button
              type="button"
              class="btn danger"
              :disabled="deleting && deletingKey === docKey(doc)"
              @click="handleDelete(doc)"
            >
              {{ deleting && deletingKey === docKey(doc) ? '删除中…' : '删除' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 3. 提问 -->
      <div class="section">
        <h3 class="section-title">3. 版本化提问</h3>

        <textarea
          v-model="question"
          rows="3"
          placeholder="例如：Spring AI 多轮会话记忆是怎么实现的？"
          :disabled="querying"
          @keydown.enter.exact.prevent="handleQuery"
        ></textarea>

        <div class="query-row">
          <label class="field-label">
            提问版本
            <input
              v-model="queryVersion"
              type="text"
              class="version-input"
              placeholder="如 v1 / v2"
              maxlength="64"
              :disabled="querying"
            />
          </label>
          <label class="topk-label">
            topK
            <input
              v-model.number="topK"
              type="number"
              min="1"
              max="20"
              :disabled="querying"
            />
          </label>
          <button
            type="button"
            class="btn primary"
            :disabled="querying || !question.trim()"
            @click="handleQuery"
          >
            {{ querying ? '检索中…' : '提问' }}
          </button>
        </div>
        <p class="hint">版本号必填，只允许字母、数字、点、下划线、连字符（1~64 位）；仅检索指定版本的文档</p>

        <div v-if="queryErrorText" class="error-panel" role="alert">
          <span>{{ queryErrorText }}</span>
          <button type="button" class="retry-btn" :disabled="querying" @click="handleQuery">
            重试
          </button>
        </div>
      </div>

      <!-- 4. 回答与来源 -->
      <div v-if="querying" class="state-panel">正在检索该版本知识库并生成回答…</div>

      <div v-else-if="result" class="section result-section">
        <div class="result-head">
          <h3 class="section-title">回答</h3>
          <span class="version-tag">版本 {{ result.version }}</span>
        </div>
        <p class="answer-text">{{ result.answer }}</p>

        <h3 class="section-title">引用来源（{{ result.sources.length }}）</h3>
        <p v-if="result.sources.length === 0" class="empty">
          该版本下未检索到知识库来源（可能是版本内知识库外问题，走了兜底）
        </p>
        <div v-else class="source-list">
          <div
            v-for="(source, index) in result.sources"
            :key="source.chunkId || index"
            class="source-card"
          >
            <div class="source-head">
              <strong>{{ source.title }}</strong>
              <span class="score">{{ formatScore(source.score) }}</span>
            </div>
            <p class="snippet">{{ source.snippet }}</p>
            <code class="chunk-id">{{ source.chunkId }}</code>
          </div>
        </div>
      </div>

      <p v-else class="empty">上传文档后输入问题并指定版本开始提问</p>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  uploadVersionedRagDocument,
  queryVersionedRag,
  getVersionedRagDocuments,
  deleteVersionedRagDocument
} from '@/api/agent'
import { useAsyncData } from '@/composables/useAsyncData'

// 版本号规则：字母、数字、点、下划线、连字符，长度 1~64（后端同样校验）
const VERSION_PATTERN = /^[A-Za-z0-9._-]{1,64}$/

// ===== 上传状态 =====
const uploadVersion = ref('')
const selectedFile = ref(null)
const uploadProgress = ref(0)
const uploadMessage = ref('')
const uploadValidationError = ref('')

// ===== 文档列表状态 =====
const documents = ref([])
const filterVersion = ref('')
const deletingKey = ref('')
const docsLocalError = ref('')

// ===== 问答状态 =====
const question = ref('')
const topK = ref(4)
const queryVersion = ref('')
const queryValidationError = ref('')
const result = ref(null)

const {
  loading: uploading,
  error: uploadError,
  execute: executeUpload,
  reset: resetUpload
} = useAsyncData(uploadVersionedRagDocument)

const {
  loading: querying,
  error: queryError,
  execute: executeQuery
} = useAsyncData(queryVersionedRag)

const {
  loading: docsLoading,
  error: docsError,
  execute: executeLoadDocs
} = useAsyncData(getVersionedRagDocuments)

const {
  loading: deleting,
  error: deleteError,
  execute: executeDeleteDoc,
  reset: resetDelete
} = useAsyncData(deleteVersionedRagDocument)

const uploadErrorText = computed(() => uploadValidationError.value || uploadError.value)
const queryErrorText = computed(() => queryValidationError.value || queryError.value)
const docsErrorText = computed(() => docsLocalError.value || docsError.value || deleteError.value)

/**
 * 校验版本号：必填且符合 ^[A-Za-z0-9._-]{1,64}$
 * @returns {{ ok: boolean, version?: string, message?: string }}
 */
function validateVersion(raw) {
  const version = String(raw ?? '').trim()
  if (!version) {
    return { ok: false, message: '请填写版本号（如 v1、v2）' }
  }
  if (!VERSION_PATTERN.test(version)) {
    return { ok: false, message: '版本号不合法：只允许字母、数字、点、下划线、连字符，长度 1~64 位' }
  }
  return { ok: true, version }
}

function docKey(doc) {
  return `${doc.version}::${doc.title}`
}

function formatHash(hash) {
  return hash ? `${String(hash).slice(0, 8)}…` : '—'
}

function onFileChange(event) {
  const file = event.target.files && event.target.files[0]
  selectedFile.value = file || null
  uploadMessage.value = ''
  uploadProgress.value = 0
  uploadValidationError.value = ''
  resetUpload()
}

async function loadDocuments() {
  docsLocalError.value = ''
  const raw = String(filterVersion.value ?? '').trim()
  let version
  if (raw) {
    const check = validateVersion(raw)
    if (!check.ok) {
      docsLocalError.value = `筛选条件${check.message}（留空表示查看全部版本）`
      return
    }
    version = check.version
  }
  const list = await executeLoadDocs(version)
  if (list) {
    documents.value = list
  }
}

async function reloadDocuments() {
  resetDelete()
  docsLocalError.value = ''
  await loadDocuments()
}

async function handleUpload() {
  if (uploading.value) return

  uploadMessage.value = ''
  uploadProgress.value = 0
  uploadValidationError.value = ''
  resetUpload()

  if (!selectedFile.value) {
    uploadValidationError.value = '请先选择要上传的文件'
    return
  }
  const check = validateVersion(uploadVersion.value)
  if (!check.ok) {
    uploadValidationError.value = check.message
    return
  }

  const data = await executeUpload(selectedFile.value, check.version, (percent) => {
    uploadProgress.value = percent
  })

  if (data) {
    uploadProgress.value = 100
    uploadMessage.value = data.skipped
      ? `版本 ${data.version} 下文档内容未变化，已跳过入库（${data.chunks} 个切片）`
      : `上传成功：${data.title}（版本 ${data.version}），共 ${data.chunks} 个切片`
    await loadDocuments()
  }
}

async function handleDelete(doc) {
  if (deleting.value) return

  docsLocalError.value = ''
  const check = validateVersion(doc.version)
  if (!check.ok) {
    docsLocalError.value = `文档「${doc.title}」的${check.message}，无法删除`
    return
  }
  if (!window.confirm(`确定删除版本「${check.version}」的文档「${doc.title}」及其全部向量吗？`)) return

  resetDelete()
  const key = docKey(doc)
  deletingKey.value = key
  const ok = await executeDeleteDoc(doc.title, check.version)
  deletingKey.value = ''

  if (ok) {
    await loadDocuments()
    // 如果当前回答引用的是被删文档，清空结果，避免展示过期来源
    if (
      result.value &&
      result.value.version === check.version &&
      result.value.sources.some(source => source.title === doc.title)
    ) {
      result.value = null
    }
  }
}

async function handleQuery() {
  if (querying.value) return

  queryValidationError.value = ''
  const text = question.value.trim()
  if (!text) {
    queryValidationError.value = '请输入问题'
    return
  }
  const check = validateVersion(queryVersion.value)
  if (!check.ok) {
    queryValidationError.value = check.message
    return
  }

  result.value = null
  const data = await executeQuery(text, topK.value, check.version)
  if (data) {
    result.value = data
  }
}

function formatScore(score) {
  if (score === null || score === undefined || score === '') return '—'
  const num = Number(score)
  return Number.isFinite(num) ? num.toFixed(4) : '—'
}

onMounted(reloadDocuments)
</script>

<style scoped>
.rag-page {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.rag-card {
  padding: 28px 30px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.08);
}

.eyebrow {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #5856d6;
  letter-spacing: .4px;
}

.head h2 {
  margin: 4px 0 6px;
  font-size: 22px;
  color: #1c1c1e;
}

.subtitle {
  margin: 0 0 18px;
  font-size: 13px;
  line-height: 1.6;
  color: #8e8e93;
}

.section {
  margin-bottom: 22px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.section-head .section-title {
  margin: 0;
}

.section-title {
  margin: 0 0 10px;
  font-size: 15px;
  color: #1c1c1e;
}

.upload-row,
.query-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.doc-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.field-label {
  font-size: 13px;
  color: #636366;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.version-input {
  width: 148px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 13px;
  outline: none;
}

.version-input:focus {
  border-color: #5856d6;
}

.hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: #8e8e93;
}

.file-name {
  margin: 10px 0 0;
  font-size: 13px;
  color: #636366;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  min-height: 80px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 14px;
  font-family: inherit;
  outline: none;
  margin-bottom: 10px;
}

textarea:focus {
  border-color: #5856d6;
}

.topk-label {
  font-size: 13px;
  color: #636366;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.topk-label input {
  width: 64px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 13px;
}

.btn {
  border-radius: 10px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn.primary {
  border: none;
  color: #fff;
  background: linear-gradient(135deg, #5856d6 0%, #af52de 100%);
}

.btn.secondary {
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: #fff;
  color: #3a3a3c;
}

.btn.danger {
  border: 1px solid rgba(255, 59, 48, 0.25);
  background: rgba(255, 59, 48, 0.06);
  color: #c62828;
}

.btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.progress {
  width: 100%;
  height: 8px;
  margin-top: 12px;
  border-radius: 999px;
  background: #f2f2f7;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(135deg, #5856d6 0%, #af52de 100%);
  transition: width .2s ease;
}

.progress-text {
  margin: 6px 0 0;
  font-size: 12px;
  color: #636366;
}

.success-text {
  margin: 10px 0 0;
  font-size: 13px;
  color: #1f7a3d;
}

.error-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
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

.state-panel {
  padding: 18px;
  border-radius: 12px;
  background: #f2f2f7;
  color: #8e8e93;
  font-size: 13px;
  text-align: center;
  margin-bottom: 18px;
}

.doc-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.doc-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #f2f2f7;
}

.doc-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.doc-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.doc-title {
  font-size: 13px;
  color: #1c1c1e;
  word-break: break-all;
}

.doc-meta {
  font-size: 12px;
  color: #8e8e93;
}

.version-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(88, 86, 214, 0.1);
  color: #5856d6;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.result-section {
  margin-top: 18px;
}

.result-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.result-head .section-title {
  margin: 0;
}

.answer-text {
  margin: 0 0 18px;
  padding: 14px 16px;
  border-radius: 14px;
  background: #f2f2f7;
  font-size: 14px;
  line-height: 1.7;
  color: #1c1c1e;
  white-space: pre-wrap;
  word-break: break-word;
}

.source-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.source-card {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f2f2f7;
}

.source-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  font-size: 13px;
  color: #1c1c1e;
}

.score {
  font-size: 12px;
  color: #5856d6;
  font-weight: 600;
}

.snippet {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.6;
  color: #3a3a3c;
  word-break: break-word;
}

.chunk-id {
  font-size: 11px;
  color: #8e8e93;
}

.empty {
  margin: 12px 0 0;
  font-size: 13px;
  color: #8e8e93;
  text-align: center;
}

@media (max-width: 640px) {
  .rag-card {
    padding: 20px 18px;
  }

  .doc-item {
    align-items: flex-start;
  }

  .version-input {
    width: 120px;
  }
}
</style>
