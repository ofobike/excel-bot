/**
 * Excel 功能模块子路由（挂载在 MainLayout 根路径下，父级 layout 由 router/index.js 组装）
 * 路由顺序、path、name 与拆分前保持完全一致。
 */
export default [
  {
    path: 'simpleExport',
    name: 'SimpleExport',
    component: () => import('@/views/excel/SimpleExport.vue')
  },
  {
    path: 'advancedExport',
    name: 'AdvancedExport',
    component: () => import('@/views/excel/AdvancedExport.vue')
  },
  {
    path: 'chartExport',
    name: 'ChartExport',
    component: () => import('@/views/excel/ChartExport.vue')
  },
  {
    path: 'nestedExport',
    name: 'NestedExport',
    component: () => import('@/views/excel/NestedExport.vue')
  },
  {
    path: 'basicImport',
    name: 'BasicImport',
    component: () => import('@/views/excel/BasicImport.vue')
  },
  {
    path: 'nestedImport',
    name: 'NestedImport',
    component: () => import('@/views/excel/NestedImport.vue')
  },
  {
    path: 'imageImportExport',
    name: 'ImageImportExport',
    component: () => import('@/views/excel/ImageImportExport.vue')
  },
  {
    path: 'dictConversion',
    name: 'DictConversion',
    component: () => import('@/views/excel/DictConversion.vue')
  },
  {
    path: 'previewImport',
    name: 'PreviewImport',
    component: () => import('@/views/excel/PreviewImport.vue')
  },
  {
    path: 'asyncImport',
    name: 'AsyncImport',
    component: () => import('@/views/excel/AsyncImport.vue')
  },
  {
    path: 'newFeature',
    name: 'NewFeature',
    component: () => import('@/views/excel/NewFeature.vue')
  }
]
