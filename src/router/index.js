import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/portal'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/portal',
    name: 'Portal',
    component: () => import('@/views/Portal.vue')
  },
  {
    path: '/agent',
    component: () => import('@/layouts/AgentLayout.vue'),
    redirect: '/agent/config',
    children: [
      {
        path: 'config',
        name: 'AgentConfig',
        component: () => import('@/views/agent/AgentConfig.vue'),
        meta: { title: 'Nacos 配置' }
      },
      {
        path: 'query',
        name: 'AgentQuery',
        component: () => import('@/views/agent/AgentQuery.vue'),
        meta: { title: '数据查询' }
      },
      {
        path: 'chat',
        name: 'AgentChat',
        component: () => import('@/views/agent/AgentChat.vue'),
        meta: { title: 'Agent 对话' }
      },
      {
        path: 'advisors',
        name: 'AgentAdvisor',
        component: () => import('@/views/agent/AgentAdvisor.vue'),
        meta: { title: 'Advisor 组合' }
      },
      {
        path: 'session',
        name: 'AgentSession',
        component: () => import('@/views/agent/AgentSession.vue'),
        meta: { title: '多轮对话' }
      },
      {
        path: 'stream',
        name: 'AgentStream',
        component: () => import('@/views/agent/AgentStream.vue'),
        meta: { title: '流式对话' }
      },
      {
        path: 'structured',
        name: 'AgentStructured',
        component: () => import('@/views/agent/AgentStructured.vue'),
        meta: { title: '结构化输出' }
      },
      {
        path: 'usage',
        name: 'AgentUsage',
        component: () => import('@/views/agent/AgentUsage.vue'),
        meta: { title: '用量统计' }
      },
      {
        path: 'guard',
        name: 'AgentGuard',
        component: () => import('@/views/agent/AgentGuard.vue'),
        meta: { title: '护栏状态' }
      },
      {
        path: 'rag',
        name: 'AgentRag',
        component: () => import('@/views/agent/AgentRag.vue'),
        meta: { title: '知识库问答' }
      },
      {
        path: 'rag-version',
        name: 'AgentRagVersion',
        component: () => import('@/views/agent/AgentRagVersion.vue'),
        meta: { title: '版本化知识库' }
      },
      {
        path: 'workflow',
        name: 'AgentWorkflow',
        component: () => import('@/views/agent/AgentWorkflow.vue'),
        meta: { title: '多步编排' }
      },
      {
        path: 'workflow-graph',
        name: 'AgentWorkflowGraph',
        component: () => import('@/views/agent/AgentWorkflowGraph.vue'),
        meta: { title: 'Graph 编排' }
      }
    ]
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: 'simpleExport',
        name: 'SimpleExport',
        component: () => import('@/views/SimpleExport.vue')
      },
      {
        path: 'advancedExport',
        name: 'AdvancedExport',
        component: () => import('@/views/AdvancedExport.vue')
      },
      {
        path: 'chartExport',
        name: 'ChartExport',
        component: () => import('@/views/ChartExport.vue')
      },
      {
        path: 'nestedExport',
        name: 'NestedExport',
        component: () => import('@/views/NestedExport.vue')
      },
      {
        path: 'basicImport',
        name: 'BasicImport',
        component: () => import('@/views/BasicImport.vue')
      },
      {
        path: 'nestedImport',
        name: 'NestedImport',
        component: () => import('@/views/NestedImport.vue')
      },
      {
        path: 'imageImportExport',
        name: 'ImageImportExport',
        component: () => import('@/views/ImageImportExport.vue')
      },
      {
        path: 'dictConversion',
        name: 'DictConversion',
        component: () => import('@/views/DictConversion.vue')
      },
      {
        path: 'previewImport',
        name: 'PreviewImport',
        component: () => import('@/views/PreviewImport.vue')
      },
      {
        path: 'asyncImport',
        name: 'AsyncImport',
        component: () => import('@/views/AsyncImport.vue')
      },
      {
        path: 'newFeature',
        name: 'NewFeature',
        component: () => import('@/views/NewFeature.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  if (to.meta.public) return true

  const auth = useAuthStore()
  if (!auth.authenticated && to.name !== 'Login') {
    return { name: 'Login' }
  }
  return true
})

export default router
