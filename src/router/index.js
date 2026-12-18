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
    name: 'Agent',
    component: () => import('@/views/AgentPlaceholder.vue')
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
