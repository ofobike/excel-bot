<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">📖 字典转换功能</h1>
      <p class="page-subtitle">数据库值与字典标签自动转换，支持导出转换和导入反向转换</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导出字典转换</h3>
          <div class="card-badge">字典</div>
        </div>
        <p class="card-description">数据库值(0/1/2)导出时自动转换为字典标签(女/男/未知)</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="dictData.exportCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportDictExample" :disabled="loadingExport" class="btn btn-primary">
              {{ loadingExport ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">下载字典模板</h3>
          <div class="card-badge">工具</div>
        </div>
        <p class="card-description">下载包含示例数据的模板，展示字典转换效果</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="downloadDictTemplate" :disabled="loadingTemplate" class="btn btn-primary">
              {{ loadingTemplate ? '下载中...' : '下载模板' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导入字典转换</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">Excel中的字典标签(女/男)导入时自动转换为数据库值(0/1)</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">
              📁 选择Excel文件
              <input type="file" @change="handleDictImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFile" class="file-name">{{ importFile.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitDictImport" :disabled="loadingImport || !importFile" class="btn btn-primary">
              {{ loadingImport ? '导入中...' : '开始导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">查看字典配置</h3>
          <div class="card-badge">查看</div>
        </div>
        <p class="card-description">查看系统中配置的所有字典信息</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="loadDictConfig" :disabled="loadingConfig" class="btn btn-primary">
              {{ loadingConfig ? '加载中...' : '查看配置' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="dictConfig" class="config-section">
      <h2 class="section-subtitle">字典配置信息</h2>
      <div class="config-card">
        <div class="config-item" v-for="(dict, dictName) in dictConfig.dictionaries" :key="dictName">
          <h4 class="config-item-title">{{ dictName }}</h4>
          <table class="dict-table">
            <thead><tr><th>字典值</th><th>字典标签</th></tr></thead>
            <tbody>
              <tr v-for="(label, value) in dict" :key="value">
                <td>{{ value }}</td><td>{{ label }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="config-explanation">{{ dictConfig.explanation }}</p>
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
        <div v-if="importResult.data && importResult.data.length > 0" class="data-preview">
          <h4 class="preview-title">转换后数据 (字典标签已转换为字典值):</h4>
          <div class="preview-content"><pre>{{ JSON.stringify(importResult.data, null, 2) }}</pre></div>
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
const loadingTemplate = ref(false)
const loadingImport = ref(false)
const loadingConfig = ref(false)
const dictData = reactive({ exportCount: 10 })
const importFile = ref(null)
const dictConfig = ref(null)
const importResult = ref(null)

async function handleExport(url, params = {}, loadingRef) {
  try {
    loadingRef.value = true
    await request.download(url, params)
    showNotification('success', '导出成功', '字典转换示例已开始下载')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function exportDictExample() { handleExport('/api/dict/export', { count: dictData.exportCount }, loadingExport) }
function downloadDictTemplate() { handleExport('/api/dict/template', {}, loadingTemplate) }

function handleDictImport(event) { importFile.value = event.target.files[0] }

async function submitDictImport() {
  if (!importFile.value) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }
  const formData = new FormData()
  formData.append('file', importFile.value)
  try {
    loadingImport.value = true
    importResult.value = null
    const response = await request.upload('/api/dict/import', formData)
    importResult.value = response
    showNotification('success', '导入成功', '字典转换导入已完成')
  } catch (error) {
    console.error('导入失败:', error)
    importResult.value = error.response?.data || { success: false, message: error.message || '导入过程中出现错误' }
    showNotification('error', '导入失败', error.message || '导入过程中出现错误')
  } finally {
    loadingImport.value = false
  }
}

async function loadDictConfig() {
  try {
    loadingConfig.value = true
    const response = await request.get('/api/dict/config')
    dictConfig.value = response
    showNotification('success', '加载成功', '字典配置已加载')
  } catch (error) {
    console.error('加载失败:', error)
    showNotification('error', '加载失败', error.message || '加载字典配置失败')
  } finally {
    loadingConfig.value = false
  }
}
</script>

<style scoped>
.config-section { margin-top: 32px; }
.config-card {
  background: rgba(255, 255, 255, 0.9); backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.06); border-radius: 16px; padding: 22px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.03);
}
.config-item { margin-bottom: 20px; }
.config-item-title { color: var(--color-text); font-size: 15px; font-weight: 600; margin-bottom: 12px; }
.dict-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
.dict-table th, .dict-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid rgba(0, 0, 0, 0.06); font-size: 14px; }
.dict-table th { background: rgba(0, 0, 0, 0.03); font-weight: 600; color: var(--color-text); }
.dict-table td { color: var(--color-muted); }
.config-explanation { color: var(--color-muted); font-style: italic; margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(0, 0, 0, 0.06); font-size: 14px; }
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
