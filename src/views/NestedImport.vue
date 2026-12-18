<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">🔗 嵌套对象导入功能</h1>
      <p class="page-subtitle">自动处理嵌套对象导入，支持 @NestedProperty 和 @FlattenList 注解</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@NestedProperty 导入</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">自动处理嵌套对象导入，框架会自动检测 @NestedProperty 注解并注册转换器</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleNestedPropertyImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.nestedProperty" class="file-name">{{ importFiles.nestedProperty.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitNestedPropertyImport" :disabled="loadingNestedProperty || !importFiles.nestedProperty" class="btn btn-primary">
              {{ loadingNestedProperty ? '导入中...' : '开始导入' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@FlattenList 导入</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">订单明细聚合导入，自动处理多行数据聚合为嵌套列表结构</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">选择文件:</label>
            <label class="file-label">📁 选择Excel文件
              <input type="file" @change="handleFlattenListImport" accept=".xlsx,.xls" class="file-input">
            </label>
            <span v-if="importFiles.flattenList" class="file-name">{{ importFiles.flattenList.name }}</span>
          </div>
          <div class="button-container">
            <button @click="submitFlattenListImport" :disabled="loadingFlattenList || !importFiles.flattenList" class="btn btn-primary">
              {{ loadingFlattenList ? '导入中...' : '开始导入' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="usage-section">
      <h2 class="section-subtitle">使用说明</h2>
      <div class="usage-card">
        <h4 class="usage-title">@NestedProperty 导入</h4>
        <ul class="usage-list">
          <li>Excel 中的列会自动映射到嵌套对象的属性</li>
          <li>例如：Excel 列 "地址.省" 会映射到 address.province</li>
          <li>框架会自动检测 @NestedProperty 注解并注册 NestedObjectConverter</li>
        </ul>
      </div>
      <div class="usage-card">
        <h4 class="usage-title">@FlattenList 导入</h4>
        <ul class="usage-list">
          <li>Excel 中的多行数据会自动聚合为嵌套列表</li>
          <li>例如：订单主表信息相同的多行会聚合为一个订单的多个明细</li>
          <li>框架会自动检测 @FlattenList 注解并使用 FlattenListReadListener</li>
        </ul>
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
        <div v-if="importResult.data && importResult.data.length > 0" class="data-preview">
          <h4 class="preview-title">数据预览 (前5条):</h4>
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

const loadingNestedProperty = ref(false)
const loadingFlattenList = ref(false)
const importFiles = reactive({ nestedProperty: null, flattenList: null })
const importResult = ref(null)

function handleNestedPropertyImport(e) { importFiles.nestedProperty = e.target.files[0] }
function handleFlattenListImport(e) { importFiles.flattenList = e.target.files[0] }

async function submitImport(url, file, loadingRef) {
  if (!file) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }
  const formData = new FormData()
  formData.append('file', file)
  try {
    loadingRef.value = true
    importResult.value = null
    const response = await request.upload(url, formData)
    importResult.value = response
    showNotification('success', '导入成功', '嵌套对象数据已成功导入')
  } catch (error) {
    console.error('导入失败:', error)
    importResult.value = error.response?.data || { success: false, message: error.message || '导入过程中出现错误' }
    showNotification('error', '导入失败', error.message || '导入过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function submitNestedPropertyImport() { submitImport('/api/import/nested/nested-property', importFiles.nestedProperty, loadingNestedProperty) }
function submitFlattenListImport() { submitImport('/api/import/nested/flatten-list-order', importFiles.flattenList, loadingFlattenList) }
</script>

<style scoped>
.usage-section { margin-top: 32px; }
.usage-card {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 16px;
  padding: 22px;
  margin-bottom: 12px;
  border-left: 3px solid #007AFF;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.03);
}
.usage-title { color: var(--color-text); font-size: 15px; font-weight: 600; margin-bottom: 12px; }
.usage-list { margin: 0; padding-left: 20px; }
.usage-list li { color: var(--color-muted); margin-bottom: 8px; line-height: 1.5; font-size: 13px; }
.data-preview { margin-top: 16px; }
.preview-title { color: var(--color-text); font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.preview-content {
  background: rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  padding: 16px;
  overflow-x: auto;
}
.preview-content pre { margin: 0; font-size: 13px; color: var(--color-text); white-space: pre-wrap; word-break: break-all; }
</style>
