<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">🖼️ 图片导入导出</h1>
      <p class="page-subtitle">支持 Base64 和字节数组格式的图片导入导出，多种读取模式可选</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导出带图片</h3>
          <div class="card-badge">图片</div>
        </div>
        <p class="card-description">导出包含商品图片的 Excel 文件，支持 Base64 和字节数组格式</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="exportWithImages" :disabled="loadingExport" class="btn btn-primary">
              {{ loadingExport ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导入带图片（自动）</h3>
          <div class="card-badge">图片</div>
        </div>
        <p class="card-description">自动检测图片格式，导入包含图片的 Excel 文件</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">
              📁 选择Excel文件
              <input type="file" @change="handleImageImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.auto" class="file-name">{{ importFiles.auto.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitImageImport('auto')" :disabled="loadingAuto || !importFiles.auto" class="btn btn-primary">
              {{ loadingAuto ? '导入中...' : '自动模式导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导入带图片（Drawing）</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">使用 Drawing 模式读取 Excel 中的真实图片</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">
              📁 选择Excel文件
              <input type="file" @change="handleDrawingImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.drawing" class="file-name">{{ importFiles.drawing.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitImageImport('drawing')" :disabled="loadingDrawing || !importFiles.drawing" class="btn btn-primary">
              {{ loadingDrawing ? '导入中...' : 'Drawing模式导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导入带图片（Base64）</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">使用 Base64 模式读取 Excel 中的图片文本</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">
              📁 选择Excel文件
              <input type="file" @change="handleBase64Import" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.base64" class="file-name">{{ importFiles.base64.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitImageImport('base64')" :disabled="loadingBase64 || !importFiles.base64" class="btn btn-primary">
              {{ loadingBase64 ? '导入中...' : 'Base64模式导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">下载图片模板</h3>
          <div class="card-badge">工具</div>
        </div>
        <p class="card-description">下载包含示例图片的导入模板</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="downloadTemplate" :disabled="loadingTemplate" class="btn btn-primary">
              {{ loadingTemplate ? '下载中...' : '下载模板' }}
            </button>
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
          <p v-if="importResult.mode">读取模式: {{ importResult.mode }}</p>
        </div>
        <div v-if="importResult.products && importResult.products.length > 0" class="data-preview">
          <h4 class="preview-title">商品数据预览:</h4>
          <div class="preview-content">
            <pre>{{ JSON.stringify(importResult.products, null, 2) }}</pre>
          </div>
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

const loadingExport = ref(false)
const loadingAuto = ref(false)
const loadingDrawing = ref(false)
const loadingBase64 = ref(false)
const loadingTemplate = ref(false)
const importFiles = reactive({ auto: null, drawing: null, base64: null })
const importResult = ref(null)

async function handleExport(url, params = {}, loadingRef) {
  try {
    loadingRef.value = true
    await request.download(url, params)
    showNotification('success', '导出成功', '带图片的Excel已开始下载')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function exportWithImages() { handleExport('/api/image/export', {}, loadingExport) }
function downloadTemplate() { handleExport('/api/image/template', {}, loadingTemplate) }

function handleImageImport(event) { importFiles.auto = event.target.files[0] }
function handleDrawingImport(event) { importFiles.drawing = event.target.files[0] }
function handleBase64Import(event) { importFiles.base64 = event.target.files[0] }

async function submitImageImport(mode) {
  const file = importFiles[mode]
  if (!file) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }

  const urlMap = { auto: '/api/image/import', drawing: '/api/image/import/drawing', base64: '/api/image/import/base64' }
  const loadingMap = { auto: loadingAuto, drawing: loadingDrawing, base64: loadingBase64 }
  const loadingRef = loadingMap[mode]

  const formData = new FormData()
  formData.append('file', file)

  try {
    loadingRef.value = true
    importResult.value = null
    const response = await request.upload(urlMap[mode], formData)
    importResult.value = response
    showNotification('success', '导入成功', '带图片的数据已成功导入')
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
.data-preview { margin-top: 16px; }
.preview-title { color: var(--color-text); font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.preview-content {
  background: rgba(0, 0, 0, 0.03); border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 12px; padding: 16px; overflow-x: auto; max-height: 400px; overflow-y: auto;
}
.preview-content pre { margin: 0; font-size: 13px; color: var(--color-text); white-space: pre-wrap; word-break: break-all; }
</style>
