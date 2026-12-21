/**
 * Agent 模块子路由（挂载在 /agent 下，父级 layout/redirect 由 router/index.js 组装）
 * 路由顺序、path、name、meta 与拆分前保持完全一致。
 */
export default [
  {
    path: 'config',
    name: 'AgentConfig',
    component: () => import('@/views/agent/config/AgentConfig.vue'),
    meta: { title: 'Nacos 配置' }
  },
  {
    path: 'query',
    name: 'AgentQuery',
    component: () => import('@/views/agent/config/AgentQuery.vue'),
    meta: { title: '数据查询' }
  },
  {
    path: 'chat',
    name: 'AgentChat',
    component: () => import('@/views/agent/chat/AgentChat.vue'),
    meta: { title: 'Agent 对话' }
  },
  {
    path: 'advisors',
    name: 'AgentAdvisor',
    component: () => import('@/views/agent/advisor/AgentAdvisor.vue'),
    meta: { title: 'Advisor 组合' }
  },
  {
    path: 'session',
    name: 'AgentSession',
    component: () => import('@/views/agent/session/AgentSession.vue'),
    meta: { title: '多轮对话' }
  },
  {
    path: 'stream',
    name: 'AgentStream',
    component: () => import('@/views/agent/stream/AgentStream.vue'),
    meta: { title: '流式对话' }
  },
  {
    path: 'structured',
    name: 'AgentStructured',
    component: () => import('@/views/agent/structured/AgentStructured.vue'),
    meta: { title: '结构化输出' }
  },
  {
    path: 'usage',
    name: 'AgentUsage',
    component: () => import('@/views/agent/usage/AgentUsage.vue'),
    meta: { title: '用量统计' }
  },
  {
    path: 'guard',
    name: 'AgentGuard',
    component: () => import('@/views/agent/guard/AgentGuard.vue'),
    meta: { title: '护栏状态' }
  },
  {
    path: 'rag',
    name: 'AgentRag',
    component: () => import('@/views/agent/rag/AgentRag.vue'),
    meta: { title: '知识库问答' }
  },
  {
    path: 'rag-version',
    name: 'AgentRagVersion',
    component: () => import('@/views/agent/rag/AgentRagVersion.vue'),
    meta: { title: '版本化知识库' }
  },
  {
    path: 'workflow',
    name: 'AgentWorkflow',
    component: () => import('@/views/agent/workflow/AgentWorkflow.vue'),
    meta: { title: '多步编排' }
  },
  {
    path: 'workflow-graph',
    name: 'AgentWorkflowGraph',
    component: () => import('@/views/agent/workflow/AgentWorkflowGraph.vue'),
    meta: { title: 'Graph 编排' }
  }
]
