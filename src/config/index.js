export default {
  // 端点路径本身已带 /api，所以 API_BASE 只表示“同源根路径”。
  // 生产(nginx 反代)构建传 VITE_API_BASE=（空）-> 走同源 /api；
  // 本地直连后端开发不传 -> 回退 http://localhost:8088。
  // 用 ?? 而非 ||，否则空字符串会被当成 falsy 回退到 localhost:8088。
  API_BASE: import.meta.env.VITE_API_BASE ?? 'http://localhost:8088',

  export: {
    endpoints: {
      simple: '/api/export/basic/simple',
      empty: '/api/export/basic/empty',
      annotated: '/api/export/basic/annotated',
      multiSheet: '/api/export/basic/multi-sheet',
      multiSheetEmpty: '/api/export/basic/multi-sheet-empty',
      styled: '/api/export/basic/styled',
      highlight: '/api/export/basic/highlight',
      exportMerge: '/api/export/advanced/merge',
      desensitize: '/api/export/advanced/desensitize',
      exportWithProgress: '/api/export/advanced/with-progress',
      exportLargeData: '/api/export/advanced/large-data',
      validation: '/api/export/advanced/validation',
      validationCustom: '/api/export/advanced/validation-custom',
      multiSheetAdvanced: '/api/export/advanced/multi-sheet',
      formula: '/api/export/advanced/formula',
      sheetStyle: '/api/export/advanced/sheet-style',
      conditionalFormat: '/api/export/advanced/conditional-format',
      template: '/api/export/advanced/template',
      chart: '/api/export/advanced/chart',
      encrypted: '/api/export/advanced/encrypted',
      encryptedAdvanced: '/api/export/advanced/encrypted-advanced',
      rowNumber: '/api/export/advanced/row-number',
      dynamicFilename: '/api/export/advanced/dynamic-filename',
      nestedProperty: '/api/export/nested/nested-property',
      flattenProperty: '/api/export/nested/flatten-property',
      flattenListOrder: '/api/export/nested/flatten-list-order',
      flattenListStudent: '/api/export/nested/flatten-list-student',
      conditionalStyle: '/api/export/nested/conditional-style',
      dynamicHeader: '/api/export/nested/dynamic-header'
    }
  },

  import: {
    endpoints: {
      template: '/api/import/template',
      simple: '/api/import/simple',
      validate: '/api/import/validate',
      validateStructured: '/api/import/validate-structured',
      validateGrouped: '/api/import/validate-grouped',
      skipEmpty: '/api/import/skip-empty',
      customField: '/api/import/custom-field',
      withProgress: '/api/import/with-progress',
      largeTemplate: '/api/import/large-template',
      nestedProperty: '/api/import/nested/nested-property',
      flattenListOrder: '/api/import/nested/flatten-list-order'
    }
  },

  chart: {
    endpoints: {
      line: '/api/chart/line',
      column: '/api/chart/column',
      bar: '/api/chart/bar',
      pie: '/api/chart/pie',
      area: '/api/chart/area',
      scatter: '/api/chart/scatter',
      multiSeries: '/api/chart/multi-series',
      customPosition: '/api/chart/custom-position',
      multipleCharts: '/api/chart/multiple-charts',
      layeredAnalysis: '/api/chart/layered-analysis'
    }
  },

  agent: {
    endpoints: {
      // 数据查询接口：POST，请求体 { question }
      query: '/api/agent/query'
    }
  },

  timeout: 30000,

  download: {
    filenamePrefix: '导出数据',
    fileType: '.xlsx'
  }
}
