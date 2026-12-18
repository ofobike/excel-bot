<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">✨ 新功能演示</h1>
      <p class="page-subtitle">超链接导出与导入模板功能，支持 URL / 邮箱 / 文件超链接，模板下载与数据导入</p>
    </div>

    <div class="section-block">
      <div class="section-toolbar">
        <h2 class="section-subtitle">超链接导出</h2>
        <div class="toolbar-input">
          <label class="input-label">数据条数:</label>
          <input type="number" v-model.number="hyperlinkCount" min="1" max="1000" class="flat-input">
        </div>
      </div>
      <div class="export-grid">
        <div v-for="item in hyperlinkCards" :key="item.type" class="export-card surface-card">
          <div class="card-header">
            <h3 class="card-title">{{ item.title }}</h3>
            <div class="card-badge" :class="{ new: item.isNew }">{{ item.badge }}</div>
          </div>
          <p class="card-description">{{ item.desc }}</p>
          <div class="card-controls">
            <div class="button-container">
              <button @click="exportHyperlink(item.type)" :disabled="loadingMap[item.type]" class="btn btn-primary">
                {{ loadingMap[item.type] ? '导出中...' : '导出' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-block">
      <h2 class="section-subtitle">导入模板</h2>
      <div class="export-grid">
        <div class="export-card surface-card">
          <div class="card-header">
            <h3 class="card-title">下载空模板</h3>
            <div class="card-badge">模板</div>
          </div>
          <p class="card-description">仅含标题行 + 说明文字 + 表头，无示例数据</p>
          <div class="card-controls">
            <div class="button-container">
              <button @click="downloadBasicTemplate" :disabled="loadingBasicTpl" class="btn btn-primary">
                {{ loadingBasicTpl ? '下载中...' : '下载模板' }}
              </button>
            </div>
          </div>
        </div>

        <div class="export-card surface-card">
          <div class="card-header">
            <h3 class="card-title">下载带示例模板</h3>
            <div class="card-badge">模板</div>
          </div>
          <p class="card-description">带示例数据的模板，方便了解数据格式</p>
          <div class="card-controls">
            <div class="input-group">
              <label class="input-label">示例条数:</label>
              <input type="number" v-model.number="sampleCount" min="1" max="100" class="flat-input">
            </div>
            <div class="button-container">
              <button @click="downloadSampleTemplate" :disabled="loadingSampleTpl" class="btn btn-primary">
                {{ loadingSampleTpl ? '下载中...' : '下载模板' }}
              </button>
            </div>
          </div>
        </div>

        <div class="export-card surface-card">
          <div class="card-header">
            <h3 class="card-title">导入数据</h3>
            <div class="card-badge">导入</div>
          </div>
          <p class="card-description">上传 Excel 导入，带数据校验，失败返回结构化错误</p>
          <div class="card-controls">
            <div class="input-group">
              <label class="input-label">选择文件:</label>
              <label class="file-label">
                📁 选择Excel文件
                <input type="file" @change="handleImportFile($event, 'import')" accept=".xlsx,.xls" class="file-input" ref="importInput">
              </label>
              <span v-if="importFile" class="file-name">{{ importFile.name }}</span>
            </div>
            <div class="button-container">
              <button @click="submitImport(false)" :disabled="loadingImport || !importFile" class="btn btn-primary">
                {{ loadingImport ? '导入中...' : '开始导入' }}
              </button>
            </div>
          </div>
        </div>

        <div class="export-card surface-card">
          <div class="card-header">
            <h3 class="card-title">导入（跳过错误）</h3>
            <div class="card-badge new">NEW</div>
          </div>
          <p class="card-description">上传 Excel 导入，自动跳过错误行，只导入正确数据</p>
          <div class="card-controls">
            <div class="input-group">
              <label class="input-label">选择文件:</label>
              <label class="file-label">
                📁 选择Excel文件
                <input type="file" @change="handleImportFile($event, 'skip')" accept=".xlsx,.xls" class="file-input" ref="skipInput">
              </label>
              <span v-if="skipImportFile" class="file-name">{{ skipImportFile.name }}</span>
            </div>
            <div class="button-container">
              <button @click="submitImport(true)" :disabled="loadingSkipImport || !skipImportFile" class="btn btn-primary">
                {{ loadingSkipImport ? '导入中...' : '跳过错误导入' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="importResult" class="result-section">
      <h2 class="section-subtitle">导入结果</h2>
      <div class="result-card" :class="{ 'result-success': importResult.success, 'result-error': !importResult.success }">
        <div class="result-header">
          <span class="result-icon">{{ importResult.success ? '&#10003;' : '&#10007;' }}</span>
          <span class="result-title">{{ importResult.message }}</span>
        </div>
        <div class="result-details">
          <p v-if="importResult.count">导入数量: {{ importResult.count }} 条</p>
        </div>
        <div v-if="importResult.explanation" class="result-explanation">
          <p>{{ importResult.explanation }}</p>
        </div>
        <div v-if="importResult.errors && importResult.errors.length > 0" class="data-preview">
          <h4 class="preview-title">错误详情:</h4>
          <div class="preview-content"><pre>{{ JSON.stringify(importResult.errors.slice(0, 10), null, 2) }}</pre></div>
        </div>
        <div v-if="importResult.data && importResult.data.length > 0" class="data-preview">
          <h4 class="preview-title">导入数据预览:</h4>
          <div class="preview-content"><pre>{{ JSON.stringify(importResult.data.slice(0, 5), null, 2) }}</pre></div>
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

const loadingMap = reactive({ url: false, email: false, file: false, all: false })
const loadingBasicTpl = ref(false)
const loadingSampleTpl = ref(false)
const loadingImport = ref(false)
const loadingSkipImport = ref(false)
const hyperlinkCount = ref(10)
const sampleCount = ref(3)
const importFile = ref(null)
const skipImportFile = ref(null)
const importResult = ref(null)
const importInput = ref(null)
const skipInput = ref(null)

const hyperlinkCards = [
  { type: 'url', title: 'URL 超链接导出', badge: '链接', desc: '项目链接可点击跳转网页' },
  { type: 'email', title: '邮箱超链接导出', badge: '链接', desc: '点击邮箱可打开邮件客户端' },
  { type: 'file', title: '文件超链接导出', badge: '链接', desc: '点击可打开本地文件' },
  { type: 'all', title: '混合超链接导出', badge: 'NEW', isNew: true, desc: '一个 Sheet 同时包含 URL / 邮箱 / 文件三种链接' }
]

async function exportHyperlink(type) {
  try {
    loadingMap[type] = true
    await request.download(`/api/new-feature/hyperlink/${type}`, { count: hyperlinkCount.value })
    showNotification('success', '导出成功', '超链接 Excel 已开始下载')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingMap[type] = false
  }
}

async function downloadBasicTemplate() {
  try {
    loadingBasicTpl.value = true
    await request.download('/api/new-feature/import-template/basic')
    showNotification('success', '下载成功', '空模板已开始下载')
  } catch (error) {
    console.error('下载失败:', error)
    showNotification('error', '下载失败', error.message || '下载过程中出现错误')
  } finally {
    loadingBasicTpl.value = false
  }
}

async function downloadSampleTemplate() {
  try {
    loadingSampleTpl.value = true
    await request.download('/api/new-feature/import-template/with-samples', { sampleCount: sampleCount.value })
    showNotification('success', '下载成功', '带示例模板已开始下载')
  } catch (error) {
    console.error('下载失败:', error)
    showNotification('error', '下载失败', error.message || '下载过程中出现错误')
  } finally {
    loadingSampleTpl.value = false
  }
}

function handleImportFile(event, mode) {
  const file = event.target.files[0]
  if (mode === 'skip') skipImportFile.value = file
  else importFile.value = file
}

async function submitImport(skipErrors) {
  const file = skipErrors ? skipImportFile.value : importFile.value
  if (!file) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }

  const url = skipErrors
    ? '/api/new-feature/import-template/import-skip-errors'
    : '/api/new-feature/import-template/import'
  const loadingRef = skipErrors ? loadingSkipImport : loadingImport

  const formData = new FormData()
  formData.append('file', file)

  try {
    loadingRef.value = true
    importResult.value = null
    const response = await request.upload(url, formData)
    importResult.value = response
    showNotification('success', '导入成功', response.message || '数据已成功导入')

    if (skipErrors) {
      skipImportFile.value = null
      if (skipInput.value) skipInput.value.value = ''
    } else {
      importFile.value = null
      if (importInput.value) importInput.value.value = ''
    }
  } catch (error) {
    console.error('导入失败:', error)
    importResult.value = error.response?.data || { success: false, message: error.message || '导入过程中出现错误' }
    showNotification('error', '导入失败', error.message || '导入过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}
</script>

<style scoped>
.section-block { margin-bottom: 32px; }
.section-block:last-of-type { margin-bottom: 0; }
.section-toolbar {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;
}
.section-toolbar .section-subtitle { margin: 0; }
.toolbar-input { display: flex; align-items: center; gap: 8px; }
.toolbar-input .input-label { font-size: 13px; font-weight: 500; color: var(--color-muted); white-space: nowrap; }
.toolbar-input .flat-input { width: 80px; }
.result-explanation { background: rgba(0, 122, 255, 0.06); border-radius: 10px; padding: 12px; margin-bottom: 16px; }
.result-explanation p { margin: 0; color: #007AFF; font-size: 14px; }
.data-preview { margin-top: 16px; }
.preview-title { color: var(--color-text); font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.preview-content {
  background: rgba(0, 0, 0, 0.03); border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 12px; padding: 16px; overflow-x: auto; max-height: 400px; overflow-y: auto;
}
.preview-content pre { margin: 0; font-size: 13px; color: var(--color-text); white-space: pre-wrap; word-break: break-all; }
</style>
