<template>
  <div class="base-export-container">
    <div class="header">
      <h1 class="page-title">📊 图表导出功能</h1>
      <p class="page-subtitle">多种图表类型导出，满足数据可视化需求</p>
    </div>

    <div class="export-grid">
      <div v-for="chart in chartCards" :key="chart.key" class="export-card surface-card">
        <div class="card-header">
          <h3 class="card-title">{{ chart.title }}</h3>
          <div class="card-badge" :class="{ new: chart.isNew }">{{ chart.badge }}</div>
        </div>
        <p class="card-description">{{ chart.desc }}</p>
        <div class="card-controls">
          <div class="input-group">
            <label class="input-label">月份数:</label>
            <input type="number" v-model.number="chartData[chart.key]" min="1" max="12" class="flat-input">
          </div>
          <div class="button-container">
            <button @click="chart.action" :disabled="loadingMap[chart.key]" class="btn btn-primary">
              {{ loadingMap[chart.key] ? '导出中...' : '导出' }}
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

const loadingMap = reactive({
  lineMonths: false, columnMonths: false, barMonths: false, pieMonths: false,
  areaMonths: false, scatterMonths: false, multiSeriesMonths: false,
  multipleChartsMonths: false, layeredMonths: false
})

const chartData = reactive({
  lineMonths: 12, columnMonths: 12, barMonths: 12, pieMonths: 12,
  areaMonths: 12, scatterMonths: 12, multiSeriesMonths: 12,
  multipleChartsMonths: 12, layeredMonths: 12
})

async function handleExport(url, params = {}, key) {
  try {
    loadingMap[key] = true
    await request.download(url, params)
    showNotification('success', '导出成功', '图表文件已开始下载')
  } catch (error) {
    console.error('导出失败:', error)
    showNotification('error', '导出失败', error.message || '导出过程中出现错误')
  } finally {
    loadingMap[key] = false
  }
}

const chartCards = [
  { key: 'lineMonths', title: '折线图', badge: '图表', desc: '展示数据随时间的变化趋势，适合销售趋势、温度变化等', action: () => handleExport('/api/chart/line', { months: chartData.lineMonths }, 'lineMonths') },
  { key: 'columnMonths', title: '柱状图', badge: '图表', desc: '比较不同类别的数据，适合销售对比、成本分析等', action: () => handleExport('/api/chart/column', { months: chartData.columnMonths }, 'columnMonths') },
  { key: 'barMonths', title: '条形图', badge: '图表', desc: '横向比较不同项目，适合部门对比、产品销量排行等', action: () => handleExport('/api/chart/bar', { months: chartData.barMonths }, 'barMonths') },
  { key: 'pieMonths', title: '饼图', badge: '图表', desc: '展示各部分占总体的比例，适合市场份额、销售占比等', action: () => handleExport('/api/chart/pie', { months: chartData.pieMonths }, 'pieMonths') },
  { key: 'areaMonths', title: '面积图', badge: '图表', desc: '展示数量随时间的累积变化，适合累计销售额、用户增长等', action: () => handleExport('/api/chart/area', { months: chartData.areaMonths }, 'areaMonths') },
  { key: 'scatterMonths', title: '散点图', badge: '图表', desc: '展示两个变量之间的相关性，适合数据分布、异常检测等', action: () => handleExport('/api/chart/scatter', { months: chartData.scatterMonths }, 'scatterMonths') },
  { key: 'multiSeriesMonths', title: '多系列图表', badge: '高级', isNew: true, desc: '在一个图表中显示多个数据系列，展示完整财务数据', action: () => handleExport('/api/chart/multi-series', { months: chartData.multiSeriesMonths }, 'multiSeriesMonths') },
  { key: 'multipleChartsMonths', title: '多图表组合', badge: '高级', isNew: true, desc: '在一个 Sheet 中同时展示折线图、柱状图、饼图', action: () => handleExport('/api/chart/multiple-charts', { months: chartData.multipleChartsMonths }, 'multipleChartsMonths') },
  { key: 'layeredMonths', title: '分层数据分析', badge: '高级', isNew: true, desc: '使用不同数据系列创建多个独立图表进行分层分析', action: () => handleExport('/api/chart/layered-analysis', { months: chartData.layeredMonths }, 'layeredMonths') }
]
</script>

<style scoped>
</style>
