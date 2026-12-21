<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">🔥 高级导出功能</h1>
      <p class="page-subtitle">allbs-excel 框架高级特性演示</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">合并单元格导出</h3>
          <div class="card-badge new">高级</div>
        </div>
        <p class="card-description">自动合并相同值的单元格，支持依赖关系合并</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.simpleCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportMerge" :disabled="loadingMerge" class="btn btn-primary">
              {{ loadingMerge ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">数据脱敏 + 字典转换</h3>
          <div class="card-badge new">高级</div>
        </div>
        <p class="card-description">支持手机号、身份证等敏感数据脱敏，字典值自动转换</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.annotatedCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="desensitize" :disabled="loadingDesensitize" class="btn btn-primary">
              {{ loadingDesensitize ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导出进度回调</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">实时监听导出进度，适用于大数据量导出</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.progressCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportWithProgress" :disabled="loadingProgress" class="btn btn-primary">
              {{ loadingProgress ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
        <div v-if="progressWithProgress.showProgress" class="progress-container">
          <div class="progress-bar-wrapper">
            <div class="progress-bar" :style="{ width: progressWithProgress.percentage + '%' }">{{ progressWithProgress.displayPercentage }}%</div>
          </div>
          <div class="progress-info">
            <span class="progress-status" :class="progressWithProgress.statusClass">{{ progressWithProgress.statusText }}</span>
            <span class="progress-detail">{{ progressWithProgress.currentRow }}/{{ progressWithProgress.totalRows }}</span>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">大数据量导出</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">测试大数据量导出性能，实时显示进度</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.largeCount" min="1000" max="100000" step="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportLargeData" :disabled="loadingLarge" class="btn btn-primary">
              {{ loadingLarge ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
        <div v-if="largeProgress.showProgress" class="progress-container">
          <div class="progress-bar-wrapper">
            <div class="progress-bar" :style="{ width: largeProgress.percentage + '%' }">{{ largeProgress.displayPercentage }}%</div>
          </div>
          <div class="progress-info">
            <span class="progress-status" :class="largeProgress.statusClass">{{ largeProgress.statusText }}</span>
            <span class="progress-detail">{{ largeProgress.currentRow }}/{{ largeProgress.totalRows }}</span>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">合并 + 进度</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">合并单元格功能结合进度回调</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.mergeProgressCount" min="100" max="30000" step="100" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportMergeWithProgress" :disabled="loadingMergeProgress" class="btn btn-primary">
              {{ loadingMergeProgress ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">冻结窗格 + 筛选</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">冻结首行、自动筛选、列宽设置</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.sheetStyleCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportSheetStyle" :disabled="loadingSheetStyle" class="btn btn-primary">
              {{ loadingSheetStyle ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">条件格式（图标集）</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">根据数值自动显示图标（红绿灯、箭头、旗帜）</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.conditionalFormatCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportConditionalFormat" :disabled="loadingConditionalFormat" class="btn btn-primary">
              {{ loadingConditionalFormat ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">导入模板生成</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">生成包含示例数据的导入模板</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">示例行数:</label>
            <input type="number" v-model.number="exportData.templateSamples" min="0" max="10" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportTemplate" :disabled="loadingTemplate" class="btn btn-primary">
              {{ loadingTemplate ? '下载中...' : '下载模板' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">Excel 加密</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">两种加密方式：简单密码保护 & AGILE高级加密</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.encryptedCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportEncrypted" :disabled="loadingEncrypted" class="btn btn-primary">
              🔒 简单加密
            </button>
          </div>
          <div class="button-container">
            <button @click="exportEncryptedAdvanced" :disabled="loadingEncryptedAdvanced" class="btn btn-secondary">
              🔐 AGILE 高级加密
            </button>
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

const loadingMerge = ref(false)
const loadingDesensitize = ref(false)
const loadingProgress = ref(false)
const loadingLarge = ref(false)
const loadingMergeProgress = ref(false)
const loadingSheetStyle = ref(false)
const loadingConditionalFormat = ref(false)
const loadingTemplate = ref(false)
const loadingEncrypted = ref(false)
const loadingEncryptedAdvanced = ref(false)

const exportData = reactive({
  simpleCount: 10,
  annotatedCount: 10,
  progressCount: 5000,
  orderCount: 20,
  styledCount: 15,
  largeCount: 20000,
  mergeProgressCount: 3000,
  sheetStyleCount: 20,
  conditionalFormatCount: 15,
  templateSamples: 3,
  encryptedCount: 20
})

const largeProgress = reactive({
  percentage: 0, displayPercentage: '0', statusText: '准备中...',
  statusClass: '', currentRow: 0, totalRows: 0, showProgress: false
})

const progressWithProgress = reactive({
  percentage: 0, displayPercentage: '0', statusText: '准备中...',
  statusClass: '', currentRow: 0, totalRows: 0, showProgress: false
})

async function handleExport(endpoint, params = {}, loadingRef) {
  try {
    loadingRef.value = true
    await request.export(endpoint, params)
    showNotification('success', '导出成功', '导出请求已发送，文件将开始下载')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function exportMerge() { handleExport('exportMerge', { count: exportData.simpleCount }, loadingMerge) }
function desensitize() { handleExport('desensitize', { count: exportData.annotatedCount }, loadingDesensitize) }

function resetProgress(target) {
  target.percentage = 0; target.displayPercentage = '0'; target.statusText = '准备中...'
  target.statusClass = ''; target.currentRow = 0; target.totalRows = 0; target.showProgress = true
}

async function exportWithProgress() {
  try {
    loadingProgress.value = true
    resetProgress(progressWithProgress)
    await request.export('exportWithProgress', { count: exportData.progressCount })
    progressWithProgress.percentage = 100; progressWithProgress.displayPercentage = '100'
    progressWithProgress.statusText = '✓ 导出完成'; progressWithProgress.statusClass = 'success'
    progressWithProgress.currentRow = exportData.progressCount
    setTimeout(() => { progressWithProgress.showProgress = false }, 3000)
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
    progressWithProgress.statusText = '✗ 导出失败'; progressWithProgress.statusClass = 'error'
    setTimeout(() => { progressWithProgress.showProgress = false }, 5000)
  } finally {
    loadingProgress.value = false
  }
}

async function exportLargeData() {
  try {
    loadingLarge.value = true
    resetProgress(largeProgress)
    await request.export('exportLargeData', { count: exportData.largeCount })
    largeProgress.percentage = 100; largeProgress.displayPercentage = '100'
    largeProgress.statusText = '✓ 导出完成'; largeProgress.statusClass = 'success'
    largeProgress.currentRow = exportData.largeCount
    setTimeout(() => { largeProgress.showProgress = false }, 3000)
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
    largeProgress.statusText = '✗ 导出失败'; largeProgress.statusClass = 'error'
    setTimeout(() => { largeProgress.showProgress = false }, 5000)
  } finally {
    loadingLarge.value = false
  }
}

async function exportMergeWithProgress() {
  try {
    loadingMergeProgress.value = true
    await request.export('exportMergeWithProgress', { count: exportData.mergeProgressCount })
    showNotification('success', '导出成功', '合并单元格带进度导出已完成')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingMergeProgress.value = false
  }
}

function exportSheetStyle() { handleExport('sheetStyle', { count: exportData.sheetStyleCount }, loadingSheetStyle) }
function exportConditionalFormat() { handleExport('conditionalFormat', { count: exportData.conditionalFormatCount }, loadingConditionalFormat) }
function exportTemplate() { handleExport('template', { sampleRows: exportData.templateSamples }, loadingTemplate) }
function exportEncrypted() { handleExport('encrypted', { count: exportData.encryptedCount }, loadingEncrypted) }
function exportEncryptedAdvanced() { handleExport('encryptedAdvanced', { count: exportData.encryptedCount, password: 'password123' }, loadingEncryptedAdvanced) }
</script>

<style scoped>
.progress-container {
  margin-top: 16px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.progress-bar-wrapper {
  height: 20px;
  background: rgba(0, 0, 0, 0.06);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #007AFF 0%, #5856d6 100%);
  border-radius: 10px;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
  font-weight: 600;
  min-width: 40px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: var(--color-muted);
}

.progress-status.success { color: #34C759; }
.progress-status.error { color: #FF3B30; }
</style>
