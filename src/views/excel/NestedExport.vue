<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">🔗 嵌套对象导出功能</h1>
      <p class="page-subtitle">嵌套对象字段提取、扁平化展开、条件样式、动态表头等高级导出功能</p>
    </div>

    <div class="export-grid">
      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@NestedProperty</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">嵌套对象字段提取，自动解析嵌套属性并导出为平铺列</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="nestedData.nestedPropertyCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportNestedProperty" :disabled="loadingNestedProperty" class="btn btn-primary">
              {{ loadingNestedProperty ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@FlattenProperty</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">嵌套对象自动展开，将嵌套结构扁平化为多列</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="nestedData.flattenPropertyCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportFlattenProperty" :disabled="loadingFlattenProperty" class="btn btn-primary">
              {{ loadingFlattenProperty ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@FlattenList 订单明细</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">订单明细列表展开，自动合并相同订单的单元格</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">订单数:</label>
            <input type="number" v-model.number="nestedData.flattenListOrderCount" min="1" max="100" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportFlattenListOrder" :disabled="loadingFlattenListOrder" class="btn btn-primary">
              {{ loadingFlattenListOrder ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@FlattenList 学生课程</h3>
          <div class="card-badge">高级</div>
        </div>
        <p class="card-description">学生多 List 展开，包含课程和奖项信息</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">学生数:</label>
            <input type="number" v-model.number="nestedData.flattenListStudentCount" min="1" max="100" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportFlattenListStudent" :disabled="loadingFlattenListStudent" class="btn btn-primary">
              {{ loadingFlattenListStudent ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@ConditionalStyle</h3>
          <div class="card-badge">样式</div>
        </div>
        <p class="card-description">根据单元格值自动应用不同样式（颜色、图标等）</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="nestedData.conditionalStyleCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportConditionalStyle" :disabled="loadingConditionalStyle" class="btn btn-primary">
              {{ loadingConditionalStyle ? '导出中...' : '导出' }}
            </button>
          </div>
        </div>
      </div>

      <div class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">@DynamicHeaders</h3>
          <div class="card-badge new">NEW</div>
        </div>
        <p class="card-description">动态表头生成，根据数据自动创建表头列</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">数据量:</label>
            <input type="number" v-model.number="nestedData.dynamicHeaderCount" min="1" max="1000" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="exportDynamicHeader" :disabled="loadingDynamicHeader" class="btn btn-primary">
              {{ loadingDynamicHeader ? '导出中...' : '导出' }}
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

const loadingNestedProperty = ref(false)
const loadingFlattenProperty = ref(false)
const loadingFlattenListOrder = ref(false)
const loadingFlattenListStudent = ref(false)
const loadingConditionalStyle = ref(false)
const loadingDynamicHeader = ref(false)

const nestedData = reactive({
  nestedPropertyCount: 10,
  flattenPropertyCount: 10,
  flattenListOrderCount: 5,
  flattenListStudentCount: 5,
  conditionalStyleCount: 20,
  dynamicHeaderCount: 15
})

async function handleExport(url, params = {}, loadingRef) {
  try {
    loadingRef.value = true
    await request.download(url, params)
    showNotification('success', '导出成功', '嵌套对象数据已开始下载')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingRef.value = false
  }
}

function exportNestedProperty() { handleExport('/api/export/nested/nested-property', { count: nestedData.nestedPropertyCount }, loadingNestedProperty) }
function exportFlattenProperty() { handleExport('/api/export/nested/flatten-property', { count: nestedData.flattenPropertyCount }, loadingFlattenProperty) }
function exportFlattenListOrder() { handleExport('/api/export/nested/flatten-list-order', { count: nestedData.flattenListOrderCount }, loadingFlattenListOrder) }
function exportFlattenListStudent() { handleExport('/api/export/nested/flatten-list-student', { count: nestedData.flattenListStudentCount }, loadingFlattenListStudent) }
function exportConditionalStyle() { handleExport('/api/export/nested/conditional-style', { count: nestedData.conditionalStyleCount }, loadingConditionalStyle) }
function exportDynamicHeader() { handleExport('/api/export/nested/dynamic-header', { count: nestedData.dynamicHeaderCount }, loadingDynamicHeader) }
</script>

<style scoped>
</style>
