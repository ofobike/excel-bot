/**
 * Agent 相关 API 兼容入口：
 * 具体实现已拆分到 src/api/modules/ 下，本文件仅做 re-export，保持原有导入路径与导出名称不变。
 */
export * from './modules/chat'
export * from './modules/structured'
export * from './modules/rag'
export * from './modules/assistant'
export * from './modules/guard'
