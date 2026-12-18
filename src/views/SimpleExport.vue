<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">📤 导出功能</h1>
      <p class="page-subtitle">多种Excel导出方式，满足不同业务需求</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">基本导出</h3>
          <div class="card-badge">基础</div>
        </div>
        <p class="card-description">最简单的导出方式，返回 List 即可自动导出 Excel</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.simpleCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportSimple" :disabled="loadingSimple" class="btn btn-primary">
              {{ loadingSimple ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">空数据导出</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">导出只有表头的空 Excel，用于模板下载</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="exportEmpty" :disabled="loadingEmpty" class="btn btn-primary">
              {{ loadingEmpty ? '导出中...' : '导出空表格' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">注解字段导出</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">只导出标注了 @ExcelProperty 的字段</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.annotatedCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportOnlyAnnotated" :disabled="loadingAnnotated" class="btn btn-primary">
              {{ loadingAnnotated ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">多Sheet导出</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">在一个 Excel 文件中导出多个 Sheet</p>
        <div class="card-controls">
          <div class="input-row">
            <div class="input-group">
              <label class="input-label">用户:</label>
              <input type="number" v-model.number="exportData.userCount" min="1" max="500" class="flat-input">
            </div>
            <div class="input-group">
              <label class="input-label">订单:</label>
              <input type="number" v-model.number="exportData.orderCount" min="1" max="500" class="flat-input">
            </div>
          </div>
          <div class="button-container">
            <button @click="exportMultiSheet" :disabled="loadingMultiSheet" class="btn btn-primary">
              {{ loadingMultiSheet ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">多Sheet空数据</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">导出多个 Sheet，每个 Sheet 都只有表头</p>
        <div class="card-controls">
          <div class="button-container">
            <button @click="exportMultiSheetEmpty" :disabled="loadingMultiSheetEmpty" class="btn btn-primary">
              {{ loadingMultiSheetEmpty ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">列宽和行高设置</h3>
          <div class="card-badge">样式</div>
        </div>
        <p class="card-description">自定义列宽和行高，优化显示效果</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.styledCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportStyled" :disabled="loadingStyled" class="btn btn-primary">
              {{ loadingStyled ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">条件高亮导出</h3>
          <div class="card-badge new">金丝雀·新</div>
        </div>
        <p class="card-description">按年龄阈值上色（≥50红 / ≥35黄 / &lt;35绿），重点用户一目了然</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="exportData.highlightCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportHighlight" :disabled="loadingHighlight" class="btn btn-primary">
              {{ loadingHighlight ? '导出中...' : '导出高亮表' }}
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

const loadingSimple = ref(false)
const loadingEmpty = ref(false)
const loadingAnnotated = ref(false)
const loadingMultiSheet = ref(false)
const loadingMultiSheetEmpty = ref(false)
const loadingStyled = ref(false)
const loadingHighlight = ref(false)

const exportData = reactive({
  simpleCount: 10,
  annotatedCount: 10,
  userCount: 10,
  orderCount: 20,
  styledCount: 15,
  highlightCount: 10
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

function exportSimple() {
  handleExport('simple', { count: exportData.simpleCount }, loadingSimple)
}

function exportEmpty() {
  handleExport('empty', {}, loadingEmpty)
}

function exportOnlyAnnotated() {
  handleExport('annotated', { count: exportData.annotatedCount }, loadingAnnotated)
}

function exportMultiSheet() {
  handleExport('multiSheet', {
    userCount: exportData.userCount,
    orderCount: exportData.orderCount
  }, loadingMultiSheet)
}

function exportMultiSheetEmpty() {
  handleExport('multiSheetEmpty', {}, loadingMultiSheetEmpty)
}

function exportStyled() {
  handleExport('styled', { count: exportData.styledCount }, loadingStyled)
}

function exportHighlight() {
  handleExport('highlight', { count: exportData.highlightCount }, loadingHighlight)
}
</script>

<style scoped>
.input-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

@media (max-width: 768px) {
  .input-row {
    grid-template-columns: 1fr;
  }
}
</style>
