<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">👀 数据预览导入</h1>
      <p class="page-subtitle">上传Excel后先预览数据，确认无误后再导入，支持分页查看和错误高亮</p>
    </div>

    <div v-if="!sessionId" class="upload-section">
      <div class="upload-card">
        <h3>上传 Excel 文件</h3>
        <p>上传后会先预览数据，不会立即入库</p>
        <div class="upload-controls">
          <label class="upload-file-label">📁 选择文件
            <input type="file" @change="handleFileSelect" accept=".xlsx,.xls" class="file-input">
          </label>
          <span v-if="selectedFile" class="file-name">{{ selectedFile.name }}</span>
          <div class="input-group">
            <label>每页显示:</label>
            <input type="number" v-model.number="pageSize" min="5" max="100" class="flat-input upload-input">
          </div>
        </div>
        <button @click="uploadAndPreview" :disabled="loadingUpload || !selectedFile" class="btn btn-primary btn-large">
          {{ loadingUpload ? '上传中...' : '上传并预览' }}
        </button>
      </div>
    </div>

    <div v-if="sessionId" class="preview-section">
      <div class="stats-bar">
        <div class="stat-item"><span class="stat-label">总行数:</span><span class="stat-value">{{ previewData.totalRows }}</span></div>
        <div class="stat-item"><span class="stat-label">有效数据:</span><span class="stat-value success">{{ previewData.validCount }}</span></div>
        <div class="stat-item" v-if="previewData.hasErrors"><span class="stat-label">错误数据:</span><span class="stat-value error">{{ previewData.errorCount }}</span></div>
        <div class="stat-item"><span class="stat-label">当前页:</span><span class="stat-value">{{ previewData.currentPage }} / {{ previewData.totalPages }}</span></div>
      </div>

      <div class="table-container">
        <table class="data-table">
          <thead><tr><th>ID</th><th>用户名</th><th>邮箱</th><th>年龄</th><th>状态</th><th>创建时间</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in previewData.data" :key="index">
              <td>{{ row.id }}</td><td>{{ row.username }}</td><td>{{ row.email }}</td>
              <td>{{ row.age }}</td><td>{{ row.status }}</td><td>{{ row.createTime }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination">
        <button @click="goToPage(1)" :disabled="previewData.currentPage === 1" class="btn btn-secondary">首页</button>
        <button @click="goToPage(previewData.currentPage - 1)" :disabled="previewData.currentPage === 1" class="btn btn-secondary">上一页</button>
        <span class="page-info">{{ previewData.currentPage }} / {{ previewData.totalPages }}</span>
        <button @click="goToPage(previewData.currentPage + 1)" :disabled="previewData.currentPage === previewData.totalPages" class="btn btn-secondary">下一页</button>
        <button @click="goToPage(previewData.totalPages)" :disabled="previewData.currentPage === previewData.totalPages" class="btn btn-secondary">末页</button>
      </div>

      <div v-if="previewData.hasErrors" class="error-section">
        <h3>错误数据 ({{ previewData.errorCount }} 条)</h3>
        <button @click="loadErrors" :disabled="loadingErrors" class="btn btn-warning">
          {{ loadingErrors ? '加载中...' : '查看错误详情' }}
        </button>
        <div v-if="errorData" class="error-list">
          <div v-for="(error, index) in errorData.errors" :key="index" class="error-item">
            <span class="error-line">行 {{ error.lineNum }}:</span>
            <span class="error-msg">{{ error.messages.join(', ') }}</span>
          </div>
        </div>
      </div>

      <div class="action-buttons">
        <button @click="confirmImport(false)" :disabled="loadingImport" class="btn btn-success btn-large">
          {{ loadingImport ? '导入中...' : '确认导入（严格模式）' }}
        </button>
        <button v-if="previewData.hasErrors" @click="confirmImport(true)" :disabled="loadingImport" class="btn btn-warning btn-large">
          {{ loadingImport ? '导入中...' : '跳过错误导入' }}
        </button>
        <button @click="cancelPreview" :disabled="loadingCancel" class="btn btn-danger">取消预览</button>
      </div>
    </div>

    <div v-if="importResult" class="result-section">
      <div class="result-card" :class="{ 'result-success': importResult.success, 'result-error': !importResult.success }">
        <div class="result-header">
          <span class="result-icon">{{ importResult.success ? '&#10003;' : '&#10007;' }}</span>
          <span class="result-title">{{ importResult.message }}</span>
        </div>
        <div class="result-details">
          <p v-if="importResult.importedCount">成功导入: {{ importResult.importedCount }} 条</p>
          <p v-if="importResult.skippedCount">跳过错误: {{ importResult.skippedCount }} 条</p>
        </div>
      </div>
    </div>

    <div v-if="showToast" class="apple-toast" :class="{ 'toast-success': toastType === 'success', 'toast-error': toastType === 'error' }">
      <div class="toast-icon">
        <span v-if="toastType === 'success'">&#10003;</span>
        <span v-if="toastType === 'error'">&#9888;</span>
      </div>
      <div class="toast-content">
        <div class="toast-title">{{ toastTitle }}</div>
        <div class="toast-message">{{ toastMessage }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useToast } from '@/composables/useToast'
import request from '@/utils/request'
import '@/styles/page-shared.css'

const { showToast, toastType, toastTitle, toastMessage, showNotification } = useToast()

const loadingUpload = ref(false)
const loadingErrors = ref(false)
const loadingImport = ref(false)
const loadingCancel = ref(false)
const selectedFile = ref(null)
const pageSize = ref(10)
const sessionId = ref(null)
const errorData = ref(null)
const importResult = ref(null)

const previewData = reactive({
  totalRows: 0, totalPages: 0, currentPage: 1, data: [],
  hasErrors: false, errorCount: 0, validCount: 0
})

function handleFileSelect(e) {
  selectedFile.value = e.target.files[0]
  importResult.value = null
}

async function uploadAndPreview() {
  if (!selectedFile.value) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }
  const formData = new FormData()
  formData.append('file', selectedFile.value)
  formData.append('pageSize', pageSize.value)
  try {
    loadingUpload.value = true
    const res = await request.upload('/api/preview/upload', formData)
    sessionId.value = res.sessionId
    Object.assign(previewData, {
      totalRows: res.totalRows, totalPages: res.totalPages, currentPage: res.currentPage,
      data: res.data, hasErrors: res.hasErrors, errorCount: res.errorCount, validCount: res.validCount
    })
    errorData.value = null; importResult.value = null
    showNotification('success', '上传成功', `共 ${res.totalRows} 行数据，${res.validCount} 条有效`)
  } catch (error) {
    console.error('上传失败:', error)
    showNotification('error', '上传失败', error.message || '上传过程中出现错误')
  } finally {
    loadingUpload.value = false
  }
}

async function goToPage(page) {
  if (page < 1 || page > previewData.totalPages) return
  try {
    const res = await request.get(`/api/preview/${sessionId.value}/page/${page}`, { pageSize: pageSize.value })
    previewData.currentPage = res.currentPage
    previewData.data = res.data
  } catch (error) {
    console.error('获取数据失败:', error)
    showNotification('error', '获取失败', error.message || '获取分页数据失败')
  }
}

async function loadErrors() {
  try {
    loadingErrors.value = true
    errorData.value = await request.get(`/api/preview/${sessionId.value}/errors`, { page: 1, pageSize: 50 })
  } catch (error) {
    console.error('获取错误数据失败:', error)
    showNotification('error', '获取失败', error.message || '获取错误数据失败')
  } finally {
    loadingErrors.value = false
  }
}

async function confirmImport(skipErrors) {
  try {
    loadingImport.value = true
    const res = await request.post(`/api/preview/${sessionId.value}/confirm`, {}, { params: { skipErrors } })
    importResult.value = res; sessionId.value = null
    showNotification('success', '导入成功', res.message || '数据已成功导入')
  } catch (error) {
    console.error('导入失败:', error)
    importResult.value = error.response?.data || { success: false, message: error.message || '导入过程中出现错误' }
    showNotification('error', '导入失败', error.message || '导入过程中出现错误')
  } finally {
    loadingImport.value = false
  }
}

async function cancelPreview() {
  try {
    loadingCancel.value = true
    await request.delete(`/api/preview/${sessionId.value}`)
    sessionId.value = null
    Object.assign(previewData, { totalRows: 0, totalPages: 0, currentPage: 1, data: [], hasErrors: false, errorCount: 0, validCount: 0 })
    errorData.value = null; importResult.value = null
    showNotification('success', '已取消', '预览已取消')
  } catch (error) {
    console.error('取消失败:', error)
  } finally {
    loadingCancel.value = false
  }
}
</script>

<style scoped>
.upload-section { margin-bottom: 28px; }
.upload-card {
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-radius: 16px; padding: 32px; color: white; text-align: center;
  box-shadow: 0 8px 28px rgba(0, 122, 255, 0.25);
}
.upload-card h3 { font-size: 1.4em; margin-bottom: 8px; font-weight: 700; }
.upload-card p { opacity: 0.85; margin-bottom: 20px; font-size: 14px; }
.upload-controls { display: flex; gap: 15px; justify-content: center; align-items: center; margin-bottom: 20px; flex-wrap: wrap; }
.upload-file-label {
  background: rgba(255, 255, 255, 0.18); color: white; padding: 10px 20px; border-radius: 10px;
  cursor: pointer; display: inline-block; transition: all 0.25s ease;
  border: 1.5px solid rgba(255, 255, 255, 0.25); font-size: 14px;
}
.upload-file-label:hover { background: rgba(255, 255, 255, 0.28); }
.upload-input {
  padding: 8px 12px; border: 1.5px solid rgba(255, 255, 255, 0.25); border-radius: 10px;
  width: 80px; background: rgba(255, 255, 255, 0.12); color: white; font-size: 14px;
}
.preview-section {
  background: rgba(255, 255, 255, 0.9); backdrop-filter: saturate(180%) blur(20px);
  border-radius: 16px; padding: 24px; border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.stats-bar { display: flex; gap: 24px; margin-bottom: 20px; padding: 14px 16px; background: rgba(0, 0, 0, 0.03); border-radius: 12px; flex-wrap: wrap; }
.stat-item { display: flex; align-items: center; gap: 6px; }
.stat-label { color: var(--color-muted); font-size: 13px; }
.stat-value { font-weight: 600; color: var(--color-text); font-size: 15px; }
.stat-value.success { color: #34C759; }
.stat-value.error { color: #FF3B30; }
.table-container { overflow-x: auto; margin-bottom: 20px; border-radius: 12px; border: 1px solid rgba(0, 0, 0, 0.06); }
.data-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.data-table th, .data-table td { padding: 12px 16px; text-align: left; border-bottom: 1px solid rgba(0, 0, 0, 0.04); font-size: 14px; }
.data-table th { background: rgba(0, 122, 255, 0.06); color: var(--color-primary); font-weight: 600; font-size: 13px; position: sticky; top: 0; }
.data-table tr:hover td { background: rgba(0, 0, 0, 0.02); }
.data-table td { color: var(--color-text); }
.data-table tr:last-child td { border-bottom: none; }
.pagination { display: flex; justify-content: center; align-items: center; gap: 10px; margin-bottom: 24px; }
.page-info { font-weight: 600; color: var(--color-text); min-width: 80px; text-align: center; font-size: 14px; }
.error-section { margin-bottom: 24px; padding: 16px; background: rgba(255, 59, 48, 0.04); border-radius: 12px; border: 1px solid rgba(255, 59, 48, 0.12); }
.error-section h3 { color: #FF3B30; margin-bottom: 12px; font-size: 15px; font-weight: 600; }
.error-list { margin-top: 12px; max-height: 300px; overflow-y: auto; }
.error-item { padding: 8px 10px; border-bottom: 1px solid rgba(255, 59, 48, 0.08); font-size: 13px; }
.error-item:last-child { border-bottom: none; }
.error-line { font-weight: 600; color: #FF3B30; margin-right: 8px; }
.error-msg { color: var(--color-muted); }
.action-buttons { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.btn-large { padding: 12px 24px; font-size: 15px; }
@media (max-width: 768px) {
  .stats-bar { flex-direction: column; gap: 10px; }
  .action-buttons { flex-direction: column; }
  .btn-large { width: 100%; }
}
</style>
