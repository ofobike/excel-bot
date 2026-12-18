<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">⚡ 异步导入功能</h1>
      <p class="page-subtitle">支持大文件异步导入，实时进度推送，任务管理</p>
    </div>

    <div class="submit-section">
      <div class="submit-card">
        <h3>提交异步导入任务</h3>
        <p>上传文件后异步处理，支持实时进度查看和任务管理</p>
        <div class="submit-controls">
          <label class="upload-file-label">📁 选择文件
            <input type="file" @change="handleFileSelect" accept=".xlsx,.xls" class="file-input">
          </label>
          <span v-if="selectedFile" class="file-name">{{ selectedFile.name }}</span>
          <label class="checkbox-label"><input type="checkbox" v-model="skipErrors"> 跳过错误数据</label>
        </div>
        <button @click="submitTask" :disabled="loadingSubmit || !selectedFile" class="btn btn-primary btn-large">
          {{ loadingSubmit ? '提交中...' : '提交任务' }}
        </button>
      </div>
    </div>

    <div class="task-section">
      <div class="section-header">
        <h2 class="sub-title">任务列表</h2>
        <div class="section-actions">
          <button @click="refreshTasks" :disabled="loadingRefresh" class="btn btn-secondary">🔄 刷新</button>
          <button @click="clearCompleted" :disabled="loadingClear" class="btn btn-warning">🧹 清除已完成</button>
        </div>
      </div>

      <div v-if="tasks.length === 0" class="empty-state"><p>暂无任务，请提交导入任务</p></div>

      <div v-else class="task-list">
        <div v-for="task in tasks" :key="task.taskId" class="task-card" :class="getTaskStatusClass(task.status)">
          <div class="task-header">
            <div class="task-info">
              <span class="task-name">{{ task.fileName }}</span>
              <span class="task-id">{{ task.taskId }}</span>
            </div>
            <span class="task-status" :class="getStatusBadgeClass(task.status)">{{ getStatusText(task.status) }}</span>
          </div>

          <div v-if="task.status === 'PROCESSING' || task.status === 'COMPLETED'" class="task-progress">
            <div class="progress-bar-wrapper"><div class="progress-bar" :style="{ width: task.progress + '%' }">{{ task.progress }}%</div></div>
            <div class="progress-info">
              <span>{{ task.processedRows }} / {{ task.totalRows }}</span>
              <span>成功: {{ task.successCount }} | 错误: {{ task.errorCount }}</span>
            </div>
          </div>

          <div class="task-details">
            <div class="detail-item"><span class="detail-label">创建时间:</span><span class="detail-value">{{ formatTime(task.createdAt) }}</span></div>
            <div v-if="task.completedAt" class="detail-item"><span class="detail-label">完成时间:</span><span class="detail-value">{{ formatTime(task.completedAt) }}</span></div>
            <div v-if="task.errorMessage" class="detail-item error"><span class="detail-label">错误信息:</span><span class="detail-value">{{ task.errorMessage }}</span></div>
          </div>

          <div v-if="task.errors && task.errors.length > 0" class="task-errors">
            <h4>错误详情 (前20条):</h4>
            <div class="error-list">
              <div v-for="(error, index) in task.errors" :key="index" class="error-item">
                <span class="error-row">行 {{ error.rowIndex }}:</span>
                <span class="error-fields">{{ formatFieldErrors(error.fieldErrors) }}</span>
              </div>
            </div>
            <p v-if="task.hasMoreErrors" class="more-errors">还有更多错误...</p>
          </div>

          <div v-if="task.previewData && task.previewData.length > 0" class="task-preview">
            <h4>成功数据预览:</h4>
            <div class="preview-content"><pre>{{ JSON.stringify(task.previewData.slice(0, 3), null, 2) }}</pre></div>
          </div>

          <div class="task-actions">
            <button @click="viewTaskDetail(task.taskId)" :disabled="loadingTaskAction" class="btn btn-info btn-sm">查看详情</button>
            <button v-if="task.status === 'PENDING' || task.status === 'PROCESSING'" @click="cancelTask(task.taskId)" :disabled="loadingTaskAction" class="btn btn-warning btn-sm">取消任务</button>
            <button @click="deleteTask(task.taskId)" :disabled="loadingTaskAction" class="btn btn-danger btn-sm">删除</button>
            <button v-if="task.status === 'PROCESSING'" @click="subscribeProgress(task.taskId)" :disabled="sseConnected" class="btn btn-success btn-sm">
              {{ sseConnected ? '已订阅' : '订阅进度' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="sseProgress" class="sse-panel">
      <div class="sse-header">
        <h3>实时进度推送</h3>
        <button @click="closeSse" class="btn btn-danger btn-sm">关闭连接</button>
      </div>
      <div class="sse-content">
        <div class="sse-progress"><div class="progress-bar-wrapper large"><div class="progress-bar" :style="{ width: sseProgress.progress + '%' }">{{ sseProgress.progress }}%</div></div></div>
        <div class="sse-stats">
          <div class="stat-item"><span class="stat-label">状态:</span><span class="stat-value">{{ sseProgress.status }}</span></div>
          <div class="stat-item"><span class="stat-label">已处理:</span><span class="stat-value">{{ sseProgress.processedRows }} / {{ sseProgress.totalRows }}</span></div>
          <div class="stat-item"><span class="stat-label">成功:</span><span class="stat-value success">{{ sseProgress.successCount }}</span></div>
          <div class="stat-item"><span class="stat-label">错误:</span><span class="stat-value error">{{ sseProgress.errorCount }}</span></div>
        </div>
        <div v-if="sseProgress.message" class="sse-message">{{ sseProgress.message }}</div>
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
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useToast } from '@/composables/useToast'
import request from '@/utils/request'
import config from '@/config'
import '@/styles/page-shared.css'

const { showToast, toastType, toastTitle, toastMessage, showNotification } = useToast()

const loadingSubmit = ref(false)
const loadingRefresh = ref(false)
const loadingClear = ref(false)
const loadingTaskAction = ref(false)
const selectedFile = ref(null)
const skipErrors = ref(false)
const tasks = ref([])
const sseProgress = ref(null)
const sseConnected = ref(false)
let eventSource = null

function handleFileSelect(e) { selectedFile.value = e.target.files[0] }

async function submitTask() {
  if (!selectedFile.value) {
    showNotification('error', '请选择文件', '请先选择要导入的 Excel 文件')
    return
  }
  const formData = new FormData()
  formData.append('file', selectedFile.value)
  formData.append('skipErrors', skipErrors.value)
  try {
    loadingSubmit.value = true
    const res = await request.upload('/api/async-import/submit', formData)
    if (res.success) {
      showNotification('success', '任务已提交', `任务ID: ${res.taskId}`)
      selectedFile.value = null
      refreshTasks()
    } else {
      showNotification('error', '提交失败', res.message)
    }
  } catch (error) {
    console.error('提交任务失败:', error)
    showNotification('error', '提交失败', error.message || '提交任务失败')
  } finally {
    loadingSubmit.value = false
  }
}

async function refreshTasks() {
  try {
    loadingRefresh.value = true
    const res = await request.get('/api/async-import/tasks')
    if (res.success) tasks.value = res.tasks || []
  } catch (error) {
    console.error('获取任务列表失败:', error)
    showNotification('error', '获取失败', '获取任务列表失败')
  } finally {
    loadingRefresh.value = false
  }
}

async function viewTaskDetail(taskId) {
  try {
    loadingTaskAction.value = true
    const res = await request.get(`/api/async-import/task/${taskId}`)
    if (res.success) {
      const index = tasks.value.findIndex(t => t.taskId === taskId)
      if (index !== -1) tasks.value[index] = { ...tasks.value[index], ...res }
    }
  } catch (error) {
    console.error('获取任务详情失败:', error)
    showNotification('error', '获取失败', '获取任务详情失败')
  } finally {
    loadingTaskAction.value = false
  }
}

async function cancelTask(taskId) {
  try {
    loadingTaskAction.value = true
    const res = await request.post(`/api/async-import/task/${taskId}/cancel`)
    if (res.success) { showNotification('success', '取消成功', res.message); refreshTasks() }
    else showNotification('error', '取消失败', res.message)
  } catch (error) {
    console.error('取消任务失败:', error)
    showNotification('error', '取消失败', '取消任务失败')
  } finally {
    loadingTaskAction.value = false
  }
}

async function deleteTask(taskId) {
  try {
    loadingTaskAction.value = true
    const res = await request.delete(`/api/async-import/task/${taskId}`)
    if (res.success) { showNotification('success', '删除成功', res.message); refreshTasks() }
    else showNotification('error', '删除失败', res.message)
  } catch (error) {
    console.error('删除任务失败:', error)
    showNotification('error', '删除失败', '删除任务失败')
  } finally {
    loadingTaskAction.value = false
  }
}

async function clearCompleted() {
  try {
    loadingClear.value = true
    const res = await request.delete('/api/async-import/tasks/completed')
    if (res.success) { showNotification('success', '清除成功', res.message); refreshTasks() }
  } catch (error) {
    console.error('清除任务失败:', error)
    showNotification('error', '清除失败', '清除已完成任务失败')
  } finally {
    loadingClear.value = false
  }
}

function subscribeProgress(taskId) {
  closeSse()
  const sseUrl = `${config.API_BASE}/api/async-import/subscribe/${taskId}`
  eventSource = new EventSource(sseUrl)
  sseConnected.value = true
  sseProgress.value = { taskId, progress: 0, status: '连接中...', processedRows: 0, totalRows: 0, successCount: 0, errorCount: 0, message: '' }

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)
      sseProgress.value = { ...sseProgress.value, ...data }
      if (data.status === 'COMPLETED' || data.status === 'FAILED' || data.status === 'CANCELLED') {
        closeSse(); refreshTasks()
      }
    } catch (e) { console.error('解析SSE数据失败:', e) }
  }
  eventSource.onerror = (error) => { console.error('SSE连接错误:', error); closeSse() }
}

function closeSse() {
  if (eventSource) { eventSource.close(); eventSource = null }
  sseConnected.value = false
}

function getTaskStatusClass(status) {
  return { PENDING: 'status-pending', PROCESSING: 'status-processing', COMPLETED: 'status-completed', FAILED: 'status-failed', CANCELLED: 'status-cancelled' }[status] || ''
}
function getStatusBadgeClass(status) {
  return { PENDING: 'badge-pending', PROCESSING: 'badge-processing', COMPLETED: 'badge-completed', FAILED: 'badge-failed', CANCELLED: 'badge-cancelled' }[status] || ''
}
function getStatusText(status) {
  return { PENDING: '等待中', PROCESSING: '处理中', COMPLETED: '已完成', FAILED: '失败', CANCELLED: '已取消' }[status] || status
}
function formatTime(timeStr) { return timeStr ? new Date(timeStr).toLocaleString('zh-CN') : '-' }
function formatFieldErrors(fieldErrors) {
  if (!fieldErrors) return ''
  if (typeof fieldErrors === 'string') return fieldErrors
  if (Array.isArray(fieldErrors)) return fieldErrors.map(e => `${e.field}: ${e.message}`).join(', ')
  return JSON.stringify(fieldErrors)
}

onMounted(() => { refreshTasks() })
onBeforeUnmount(() => { closeSse() })
</script>

<style scoped>
.submit-section { margin-bottom: 28px; }
.submit-card {
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-radius: 16px; padding: 32px; color: white; text-align: center;
  box-shadow: 0 8px 28px rgba(0, 122, 255, 0.25);
}
.submit-card h3 { font-size: 1.4em; margin-bottom: 8px; font-weight: 700; }
.submit-card p { opacity: 0.85; margin-bottom: 20px; font-size: 14px; }
.submit-controls { display: flex; gap: 15px; justify-content: center; align-items: center; margin-bottom: 20px; flex-wrap: wrap; }
.upload-file-label {
  background: rgba(255, 255, 255, 0.18); color: white; padding: 10px 20px; border-radius: 10px;
  cursor: pointer; display: inline-block; transition: all 0.25s ease;
  border: 1.5px solid rgba(255, 255, 255, 0.25); font-size: 14px;
}
.upload-file-label:hover { background: rgba(255, 255, 255, 0.28); }
.checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; color: rgba(255, 255, 255, 0.9); }
.checkbox-label input[type="checkbox"] { accent-color: white; }
.task-section {
  background: rgba(255, 255, 255, 0.9); backdrop-filter: saturate(180%) blur(20px);
  border-radius: 16px; padding: 24px; border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); margin-bottom: 28px;
}
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.sub-title { font-size: 20px; font-weight: 600; color: var(--color-text); margin: 0; }
.section-actions { display: flex; gap: 10px; }
.empty-state { text-align: center; padding: 48px 24px; color: var(--color-muted); background: rgba(0, 0, 0, 0.02); border-radius: 12px; font-size: 15px; }
.task-list { display: flex; flex-direction: column; gap: 14px; }
.task-card {
  background: rgba(255, 255, 255, 0.9); backdrop-filter: saturate(180%) blur(20px);
  border-radius: 16px; padding: 20px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(0, 0, 0, 0.06); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  border-left: 3px solid rgba(0, 0, 0, 0.08);
}
.task-card:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04); }
.status-pending { border-left-color: #FF9500; }
.status-processing { border-left-color: #007AFF; }
.status-completed { border-left-color: #34C759; }
.status-failed { border-left-color: #FF3B30; }
.status-cancelled { border-left-color: #8E8E93; }
.task-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.task-info { display: flex; flex-direction: column; gap: 4px; }
.task-name { font-weight: 600; color: var(--color-text); font-size: 15px; }
.task-id { font-size: 12px; color: var(--color-muted); font-family: 'SF Mono', SFMono-Regular, Menlo, monospace; }
.task-status { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; letter-spacing: 0.3px; }
.badge-pending { background: rgba(255, 149, 0, 0.12); color: #FF9500; }
.badge-processing { background: rgba(0, 122, 255, 0.12); color: #007AFF; }
.badge-completed { background: rgba(52, 199, 89, 0.12); color: #34C759; }
.badge-failed { background: rgba(255, 59, 48, 0.12); color: #FF3B30; }
.badge-cancelled { background: rgba(142, 142, 147, 0.12); color: #8E8E93; }
.task-progress { margin-bottom: 14px; }
.progress-bar-wrapper { background: rgba(0, 0, 0, 0.05); border-radius: 10px; height: 20px; overflow: hidden; margin-bottom: 8px; }
.progress-bar-wrapper.large { height: 28px; }
.progress-bar {
  height: 100%; background: linear-gradient(90deg, #007AFF 0%, #5856D6 100%);
  border-radius: 10px; display: flex; align-items: center; justify-content: center;
  color: white; font-weight: 600; font-size: 12px; min-width: 40px;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.progress-info { display: flex; justify-content: space-between; font-size: 13px; color: var(--color-muted); }
.task-details { margin-bottom: 14px; padding: 12px 14px; background: rgba(0, 0, 0, 0.02); border-radius: 10px; }
.detail-item { display: flex; gap: 10px; margin-bottom: 5px; font-size: 13px; }
.detail-item:last-child { margin-bottom: 0; }
.detail-label { color: var(--color-muted); min-width: 80px; }
.detail-value { color: var(--color-text); }
.detail-item.error .detail-value { color: #FF3B30; }
.task-errors { margin-bottom: 14px; padding: 14px; background: rgba(255, 59, 48, 0.04); border-radius: 12px; border: 1px solid rgba(255, 59, 48, 0.12); }
.task-errors h4 { color: #FF3B30; margin-bottom: 10px; font-size: 14px; font-weight: 600; }
.error-list { max-height: 200px; overflow-y: auto; }
.error-item { padding: 8px 10px; border-bottom: 1px solid rgba(255, 59, 48, 0.08); font-size: 13px; }
.error-item:last-child { border-bottom: none; }
.error-row { font-weight: 600; color: #FF3B30; margin-right: 8px; }
.error-fields { color: var(--color-muted); }
.more-errors { margin-top: 10px; color: var(--color-muted); font-style: italic; font-size: 13px; }
.task-preview { margin-bottom: 14px; }
.task-preview h4 { color: #007AFF; margin-bottom: 10px; font-size: 14px; font-weight: 600; }
.preview-content {
  background: rgba(0, 0, 0, 0.03); border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 12px; padding: 14px; overflow-x: auto; max-height: 200px; overflow-y: auto;
}
.preview-content pre { margin: 0; font-size: 13px; color: var(--color-text); white-space: pre-wrap; word-break: break-all; }
.task-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.btn-sm { padding: 6px 14px; font-size: 13px; }
.btn-large { padding: 12px 28px; font-size: 15px; }
.sse-panel {
  position: fixed; bottom: 20px; right: 20px; width: 400px;
  background: rgba(255, 255, 255, 0.95); backdrop-filter: saturate(180%) blur(20px);
  border-radius: 16px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  z-index: 1000; overflow: hidden; border: 1px solid rgba(0, 0, 0, 0.08);
}
.sse-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 20px; background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%); color: white;
}
.sse-header h3 { margin: 0; font-size: 15px; font-weight: 600; }
.sse-content { padding: 20px; }
.sse-progress { margin-bottom: 16px; }
.sse-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
.stat-item { display: flex; flex-direction: column; gap: 4px; }
.stat-label { font-size: 12px; color: var(--color-muted); }
.stat-value { font-weight: 600; color: var(--color-text); font-size: 15px; }
.stat-value.success { color: #34C759; }
.stat-value.error { color: #FF3B30; }
.sse-message { padding: 10px 14px; background: rgba(0, 0, 0, 0.03); border-radius: 10px; font-size: 13px; color: var(--color-muted); }
@media (max-width: 768px) {
  .section-header { flex-direction: column; gap: 12px; align-items: flex-start; }
  .section-actions { width: 100%; }
  .section-actions .btn { flex: 1; }
  .task-header { flex-direction: column; align-items: flex-start; gap: 10px; }
  .task-actions { flex-direction: column; }
  .task-actions .btn { width: 100%; text-align: center; }
  .sse-panel { left: 12px; right: 12px; width: auto; bottom: 12px; }
}
</style>
