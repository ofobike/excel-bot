import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import agentRoutes from './modules/agent'
import excelRoutes from './modules/excel'

const routes = [
  {
    path: '/',
    redirect: '/portal'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/portal',
    name: 'Portal',
    component: () => import('@/views/portal/Portal.vue')
  },
  {
    path: '/agent',
    component: () => import('@/layouts/AgentLayout.vue'),
    redirect: '/agent/config',
    children: agentRoutes
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: excelRoutes
  },
  {
    path: '/langchain4j',
    component: () => import('@/layouts/LangChain4jLayout.vue'),
    redirect: '/langchain4j/chat',
    children: [
      {
        path: 'chat',
        name: 'LangChainChat',
        component: () => import('@/views/langchain4j/LangChainChat.vue')
      },
      {
        path: 'session',
        name: 'LangChainSession',
        component: () => import('@/views/langchain4j/LangChainSession.vue')
      },
      {
        path: 'stream',
        name: 'LangChainStream',
        component: () => import('@/views/langchain4j/LangChainStream.vue')
      },
      {
        path: 'tools',
        name: 'LangChainTools',
        component: () => import('@/views/langchain4j/LangChainTools.vue')
      },
      {
        path: 'structured',
        name: 'LangChainStructured',
        component: () => import('@/views/langchain4j/LangChainStructured.vue')
      },
      {
        path: 'advisors',
        name: 'LangChainAdvisor',
        component: () => import('@/views/langchain4j/LangChainAdvisor.vue')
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
