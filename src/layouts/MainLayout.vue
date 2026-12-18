<template>
  <div class="main-layout">
    <aside class="sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo-area">
          <div class="logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <transition name="fade">
            <span v-if="!isSidebarCollapsed" class="logo-text">EasyExcel</span>
          </transition>
        </div>
        <button class="toggle-btn" @click="isSidebarCollapsed = !isSidebarCollapsed" :title="isSidebarCollapsed ? '展开侧边栏' : '收起侧边栏'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line v-if="isSidebarCollapsed" x1="3" y1="12" x2="21" y2="12"/>
            <line v-if="isSidebarCollapsed" x1="3" y1="6" x2="21" y2="6"/>
            <line v-if="isSidebarCollapsed" x1="3" y1="18" x2="21" y2="18"/>
            <template v-else>
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </template>
          </svg>
        </button>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">
          <router-link to="/portal" class="nav-item portal-nav-item" title="返回入口页">
            <div class="nav-indicator"></div>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="3" width="7" height="7" rx="1.5"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            </svg>
            <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-label">返回入口页</span></transition>
          </router-link>
        </div>

        <div class="nav-divider"></div>

        <div class="nav-section">
          <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-section-title">导出功能</span></transition>
          <router-link v-for="item in exportLinks" :key="item.to" :to="item.to" class="nav-item" active-class="active">
            <div class="nav-indicator"></div>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path :d="item.icon"/></svg>
            <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-label">{{ item.label }}</span></transition>
          </router-link>
        </div>

        <div class="nav-divider"></div>

        <div class="nav-section">
          <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-section-title">导入功能</span></transition>
          <router-link v-for="item in importLinks" :key="item.to" :to="item.to" class="nav-item" active-class="active">
            <div class="nav-indicator"></div>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path :d="item.icon"/></svg>
            <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-label">{{ item.label }}</span></transition>
          </router-link>
        </div>

        <div class="nav-divider"></div>

        <div class="nav-section">
          <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-section-title">其他功能</span></transition>
          <router-link v-for="item in otherLinks" :key="item.to" :to="item.to" class="nav-item" active-class="active">
            <div class="nav-indicator"></div>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path :d="item.icon"/></svg>
            <transition name="fade"><span v-if="!isSidebarCollapsed" class="nav-label">{{ item.label }}</span></transition>
          </router-link>
        </div>
      </nav>
    </aside>

    <main class="main-content">
      <header class="top-bar" :class="{ scrolled: isScrolled }">
        <div class="top-bar-content">
          <div class="top-bar-left">
            <router-link to="/portal" class="portal-back-btn" title="返回入口页">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5"/>
                <rect x="14" y="3" width="7" height="7" rx="1.5"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5"/>
                <rect x="14" y="14" width="7" height="7" rx="1.5"/>
              </svg>
              <span class="portal-back-label">返回入口</span>
            </router-link>
            <div class="breadcrumb">
              <span class="current-page">{{ currentPageTitle }}</span>
            </div>
          </div>
          <div class="user-area">
            <div class="user-avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <span class="user-name">管理员</span>
            <button @click="handleLogout" class="logout-btn" title="退出登录">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div class="content" ref="contentRef">
        <transition name="page-fade" mode="out-in">
          <router-view></router-view>
        </transition>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const isSidebarCollapsed = ref(false)
const isScrolled = ref(false)
const contentRef = ref(null)

const exportLinks = [
  { to: '/simpleExport', label: '基础导出', icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8 12 3 7 8 M12 3v12' },
  { to: '/advancedExport', label: '高级导出', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z' },
  { to: '/chartExport', label: '图表导出', icon: 'M18 20V10 M12 20V4 M6 20v-6' },
  { to: '/nestedExport', label: '嵌套导出', icon: 'M16 18l6-6-6-6 M8 6l-6 6 6 6' }
]

const importLinks = [
  { to: '/basicImport', label: '基础导入', icon: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3' },
  { to: '/nestedImport', label: '嵌套导入', icon: 'M17 1l4 4-4 4 M3 11V9a4 4 0 0 1 4-4h14 M7 23l-4-4 4-4 M21 13v2a4 4 0 0 1-4 4H3' },
  { to: '/previewImport', label: '预览导入', icon: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
  { to: '/asyncImport', label: '异步导入', icon: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' }
]

const otherLinks = [
  { to: '/imageImportExport', label: '图片导入导出', icon: 'M3 3h18v18H3z M8.5 8.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M21 15l-5-5L5 21' },
  { to: '/dictConversion', label: '字典转换', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' },
  { to: '/newFeature', label: '新功能演示', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z' }
]

const titleMap = {
  'SimpleExport': '基础导出',
  'AdvancedExport': '高级导出',
  'ChartExport': '图表导出',
  'NestedExport': '嵌套导出',
  'BasicImport': '基础导入',
  'NestedImport': '嵌套导入',
  'PreviewImport': '预览导入',
  'AsyncImport': '异步导入',
  'ImageImportExport': '图片导入导出',
  'DictConversion': '字典转换',
  'NewFeature': '新功能演示'
}

const currentPageTitle = computed(() => titleMap[route.name] || 'EasyExcel')

function handleScroll() {
  if (contentRef.value) {
    isScrolled.value = contentRef.value.scrollTop > 10
  }
}

function handleLogout() {
  auth.logout()
  router.push({ name: 'Login' })
}

onMounted(() => {
  nextTick(() => {
    contentRef.value?.addEventListener('scroll', handleScroll)
  })
})

onBeforeUnmount(() => {
  contentRef.value?.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.main-layout { display: flex; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #F2F2F7; }
.sidebar { width: 260px; background: rgba(255, 255, 255, 0.85); backdrop-filter: saturate(180%) blur(20px); -webkit-backdrop-filter: saturate(180%) blur(20px); border-right: 1px solid rgba(0, 0, 0, 0.06); display: flex; flex-direction: column; transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1); position: relative; z-index: 100; flex-shrink: 0; }
.sidebar.collapsed { width: 72px; }
.sidebar-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 16px; border-bottom: 1px solid rgba(0, 0, 0, 0.04); }
.logo-area { display: flex; align-items: center; gap: 12px; overflow: hidden; }
.logo-icon { width: 36px; height: 36px; background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; box-shadow: 0 4px 12px rgba(0, 122, 255, 0.25); }
.logo-icon svg { width: 20px; height: 20px; }
.logo-text { font-size: 18px; font-weight: 700; color: #1C1C1E; letter-spacing: -0.5px; white-space: nowrap; }
.toggle-btn { width: 32px; height: 32px; background: transparent; border: none; color: #8E8E93; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s ease; flex-shrink: 0; }
.toggle-btn:hover { background: rgba(0, 0, 0, 0.06); color: #1C1C1E; }
.toggle-btn svg { width: 18px; height: 18px; }
.sidebar-nav { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 8px; }
.nav-section { margin-bottom: 4px; }
.nav-section-title { display: block; font-size: 11px; font-weight: 600; color: #8E8E93; text-transform: uppercase; letter-spacing: 0.8px; padding: 12px 12px 6px; white-space: nowrap; }
.nav-divider { height: 1px; background: rgba(0, 0, 0, 0.06); margin: 8px 12px; }
.nav-item { display: flex; align-items: center; gap: 12px; padding: 9px 12px; margin: 1px 0; border-radius: 10px; text-decoration: none; color: #3A3A3C; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); font-size: 14px; font-weight: 500; position: relative; overflow: hidden; }
.nav-item:hover { background: rgba(0, 0, 0, 0.05); color: #1C1C1E; }
.nav-item.active { background: rgba(0, 122, 255, 0.08); color: #007AFF; font-weight: 600; }
.nav-indicator { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 3px; height: 0; background: linear-gradient(180deg, #007AFF, #5856D6); border-radius: 0 3px 3px 0; transition: height 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
.nav-item.active .nav-indicator { height: 20px; }
.nav-icon { width: 20px; height: 20px; color: #8E8E93; flex-shrink: 0; transition: all 0.2s ease; }
.nav-item:hover .nav-icon { color: #636366; }
.nav-item.active .nav-icon { color: #007AFF; }
.nav-label { white-space: nowrap; }
.portal-nav-item { color: #007AFF; }
.portal-nav-item .nav-icon { color: #007AFF; }
.portal-nav-item:hover { background: rgba(0, 122, 255, 0.08); color: #007AFF; }
.portal-nav-item:hover .nav-icon { color: #007AFF; }
.main-content { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.top-bar { background: rgba(255, 255, 255, 0.85); backdrop-filter: saturate(180%) blur(20px); -webkit-backdrop-filter: saturate(180%) blur(20px); border-bottom: 1px solid transparent; position: sticky; top: 0; z-index: 50; transition: all 0.3s ease; }
.top-bar.scrolled { border-bottom-color: rgba(0, 0, 0, 0.08); box-shadow: 0 1px 12px rgba(0, 0, 0, 0.06); }
.top-bar-content { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px 28px; }
.top-bar-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.portal-back-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 10px; background: rgba(0, 0, 0, 0.05); color: #3A3A3C; font-size: 13px; font-weight: 600; text-decoration: none; white-space: nowrap; flex-shrink: 0; transition: all 0.2s ease; }
.portal-back-btn svg { width: 15px; height: 15px; color: #8E8E93; transition: color 0.2s ease; }
.portal-back-btn:hover { background: rgba(0, 122, 255, 0.08); color: #007AFF; }
.portal-back-btn:hover svg { color: #007AFF; }
.portal-back-btn:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3); }
.breadcrumb { display: flex; align-items: center; min-width: 0; }
.current-page { font-size: 18px; font-weight: 700; color: #1C1C1E; letter-spacing: -0.4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-area { display: flex; align-items: center; gap: 12px; }
.user-avatar { width: 34px; height: 34px; background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; box-shadow: 0 2px 8px rgba(88, 86, 214, 0.3); }
.user-avatar svg { width: 18px; height: 18px; }
.user-name { font-size: 14px; font-weight: 500; color: #3A3A3C; }
.logout-btn { width: 34px; height: 34px; background: transparent; border: none; color: #8E8E93; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 8px; transition: all 0.2s ease; }
.logout-btn:hover { background: rgba(255, 59, 48, 0.1); color: #FF3B30; transform: scale(1.05); }
.logout-btn svg { width: 18px; height: 18px; }
.content { flex: 1; padding: 28px; overflow-y: auto; background: #F2F2F7; }
.fade-enter-active { transition: opacity 0.2s ease 0.1s; }
.fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.page-fade-enter-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.page-fade-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.page-fade-enter-from { opacity: 0; transform: translateY(8px); }
.page-fade-leave-to { opacity: 0; transform: translateY(-4px); }

@media (max-width: 768px) {
  .sidebar { position: fixed; height: 100vh; transform: translateX(0); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1); }
  .sidebar.collapsed { transform: translateX(-260px); }
  .top-bar-content { padding: 12px 16px; }
  .content { padding: 16px; }
}

@media (max-width: 480px) {
  .top-bar-left { gap: 10px; }
  .portal-back-btn { padding: 8px; }
  .portal-back-label { display: none; }
  .current-page { font-size: 16px; }
}
</style>
