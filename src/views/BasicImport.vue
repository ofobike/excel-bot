<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">📥 导入功能</h1>
      <p class="page-subtitle">多种Excel导入方式，支持验证、跳过空行、自定义字段名、进度显示等</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导入模板</h3>
          <div class="card-badge">工具</div>
        </div>
        <p class="card-description">下载标准导入模板，包含示例数据</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="downloadTemplate" :disabled="loadingTemplate" class="btn btn-primary">
              {{ loadingTemplate ? '下载中...' : '下载模板' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">大文件模板</h3>
          <div class="card-badge">工具</div>
        </div>
        <p class="card-description">生成大量测试数据用于导入性能测试</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="templateData.largeCount" min="100" max="100000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="downloadLargeTemplate" :disabled="loadingLargeTemplate" class="btn btn-primary">
              {{ loadingLargeTemplate ? '下载中...' : '下载模板' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">基本导入</h3>
          <div class="card-badge new">基础</div>
        </div>
        <p class="card-description">最简单的导入方式，自动解析 Excel 数据</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleSimpleImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.simple" class="file-name">{{ importFiles.simple.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitSimpleImport" :disabled="loadingSimple || !importFiles.simple" class="btn btn-primary">
              {{ loadingSimple ? '导入中...' : '开始导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">带验证导入</h3>
          <div class="card-badge">验证</div>
        </div>
        <p class="card-description">导入时自动验证数据格式，返回错误信息</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleValidateImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.validate" class="file-name">{{ importFiles.validate.name }}</span>
          </div>
          <div class="input-group">
            <label class="input-label">验证模式:</label>
            <div class="radio-group">
              <label class="radio-label"><input type="radio" v-model="validateMode" value="default"> 默认格式</label>
              <label class="radio-label"><input type="radio" v-model="validateMode" value="structured"> 结构化错误</label>
              <label class="radio-label"><input type="radio" v-model="validateMode" value="grouped"> 按类型分组</label>
            </div>
          </div>
          <div class="button-container">
            <button @click="submitValidateImport" :disabled="loadingValidate || !importFiles.validate" class="btn btn-primary">
              {{ loadingValidate ? '导入中...' : '验证导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">跳过空行导入</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">导入时自动跳过空行数据</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleSkipEmptyImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.skipEmpty" class="file-name">{{ importFiles.skipEmpty.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitSkipEmptyImport" :disabled="loadingSkipEmpty || !importFiles.skipEmpty" class="btn btn-primary">
              {{ loadingSkipEmpty ? '导入中...' : '开始导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">自定义字段名导入</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">支持自定义文件字段名的导入方式</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleCustomFieldImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.customField" class="file-name">{{ importFiles.customField.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitCustomFieldImport" :disabled="loadingCustomField || !importFiles.customField" class="btn btn-primary">
              {{ loadingCustomField ? '导入中...' : '开始导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">带进度导入</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">大文件导入时显示进度，支持跳过错误数据</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleProgressImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.progress" class="file-name">{{ importFiles.progress.name }}</span>
          </div>
          <div class="input-group">
            <label class="checkbox-label"><input type="checkbox" v-model="skipErrors"> 跳过错误数据</label>
          </div>
          <div class="button-container">
            <button @click="submitProgressImport" :disabled="loadingProgress || !importFiles.progress" class="btn btn-primary">
              {{ loadingProgress ? '导入中...' : '开始导入' }}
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
          <p v-if="importResult.validCount">有效数据: {{ importResult.validCount }} 条</p>
          <p v-if="importResult.errorCount">错误数据: {{ importResult.errorCount }} 条</p>
        </div>
        <div v-if="importResult.errors && importResult.errors.length > 0" class="error-list">
          <h4>错误详情:</h4>
          <ul>
            <li v-for="(error, index) in importResult.errors" :key="index" class="error-item">{{ error }}</li>
          </ul>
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

const loadingTemplate = ref(false)
const loadingLargeTemplate = ref(false)
const loadingSimple = ref(false)
const loadingValidate = ref(false)
const loadingSkipEmpty = ref(false)
const loadingCustomField = ref(false)
const loadingProgress = ref(false)

const templateData = reactive({ largeCount: 10000 })
const importFiles = reactive({ simple: null, validate: null, skipEmpty: null, customField: null, progress: null })
const validateMode = ref('default')
const skipErrors = ref(false)
const importResult = ref(null)

async function handleExport(url, params = {}, loadingRef) {
  try {
    loadingRef.value = true
    await request.download(url, params)
    showNotification('success', '下载成功', '模板文件已开始下载')
  } catch (error) {
    console.error('下载失败:', error)
    showNotification('error', '下载失败', error.message || '下载过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function downloadTemplate() { handleExport('/api/import/template', {}, loadingTemplate) }
function downloadLargeTemplate() { handleExport('/api/import/large-template', { count: templateData.largeCount }, loadingLargeTemplate) }

function handleSimpleImport(e) { importFiles.simple = e.target.files[0] }
function handleValidateImport(e) { importFiles.validate = e.target.files[0] }
function handleSkipEmptyImport(e) { importFiles.skipEmpty = e.target.files[0] }
function handleCustomFieldImport(e) { importFiles.customField = e.target.files[0] }
function handleProgressImport(e) { importFiles.progress = e.target.files[0] }

async function submitImport(url, file, fieldName = 'file', loadingRef) {
  if (!file) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }
  const formData = new FormData()
  formData.append(fieldName, file)
  try {
    loadingRef.value = true
    importResult.value = null
    const response = await request.upload(url, formData)
    importResult.value = response
    showNotification('success', '导入成功', '数据已成功导入')
  } catch (error) {
    console.error('导入失败:', error)
    importResult.value = error.response?.data || { success: false, message: error.message || '导入过程中出现错误' }
    showNotification('error', '导入失败', error.message || '导入过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function submitSimpleImport() { submitImport('/api/import/simple', importFiles.simple, 'file', loadingSimple) }

function submitValidateImport() {
  let url = '/api/import/validate'
  if (validateMode.value === 'structured') url = '/api/import/validate-structured'
  else if (validateMode.value === 'grouped') url = '/api/import/validate-grouped'
  submitImport(url, importFiles.validate, 'file', loadingValidate)
}

function submitSkipEmptyImport() { submitImport('/api/import/skip-empty', importFiles.skipEmpty, 'file', loadingSkipEmpty) }
function submitCustomFieldImport() { submitImport('/api/import/custom-field', importFiles.customField, 'excelFile', loadingCustomField) }

async function submitProgressImport() {
  const formData = new FormData()
  formData.append('file', importFiles.progress)
  formData.append('skipErrors', skipErrors.value)
  try {
    loadingProgress.value = true
    importResult.value = null
    const response = await request.upload('/api/import/with-progress', formData)
    importResult.value = response
    showNotification('success', '导入成功', '数据已成功导入')
  } catch (error) {
    console.error('导入失败:', error)
    importResult.value = error.response?.data || { success: false, message: error.message || '导入过程中出现错误' }
    showNotification('error', '导入失败', error.message || '导入过程中出现错误')
  } finally {
    loadingProgress.value = false
  }
}
</script>

<style scoped>
.radio-group { display: flex; gap: 16px; flex-wrap: wrap; }
.radio-label { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--color-text); cursor: pointer; }
.checkbox-label { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--color-text); cursor: pointer; }
.error-list { background: rgba(255, 59, 48, 0.06); border-radius: 12px; padding: 16px; }
.error-list h4 { color: #FF3B30; margin-bottom: 12px; font-size: 14px; font-weight: 600; }
.error-list ul { list-style: none; padding: 0; margin: 0; }
.error-item { padding: 8px 0; border-bottom: 1px solid rgba(255, 59, 48, 0.1); color: var(--color-muted); font-size: 13px; }
.error-item:last-child { border-bottom: none; }
@media (max-width: 768px) {
  .radio-group { flex-direction: column; gap: 8px; }
}
</style>
