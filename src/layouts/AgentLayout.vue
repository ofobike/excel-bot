<template>
  <div class="agent-shell" :class="{ 'is-collapsed': isCollapsed, 'is-mobile-open': isMobileOpen }">
    <aside class="agent-sidebar" aria-label="Agent 模块导航">
      <div class="sidebar-header">
        <router-link to="/agent/config" class="brand" title="EasyExcel · Agent">
          <div class="brand-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-name">EasyExcel</span>
            <span class="brand-sub">Agent</span>
          </div>
        </router-link>
        <button type="button" class="collapse-btn" :title="isCollapsed ? '展开侧边栏' : '收起侧边栏'"
          :aria-label="isCollapsed ? '展开侧边栏' : '收起侧边栏'" :aria-expanded="!isCollapsed"
          @click="isCollapsed = !isCollapsed">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round">
            <template v-if="isCollapsed">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </template>
            <template v-else>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </template>
          </svg>
        </button>
      </div>

      <nav class="sidebar-nav">
        <div class="nav-section">
          <span class="nav-section-title">Agent 功能</span>
          <router-link to="/agent/config" class="nav-item" active-class="active" title="Nacos 配置" aria-label="Nacos 配置">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            <span class="nav-label">Nacos 配置</span>
          </router-link>
          <router-link to="/agent/query" class="nav-item" active-class="active" title="数据查询" aria-label="数据查询">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            <span class="nav-label">数据查询</span>
          </router-link>

          <router-link to="/agent/chat" class="nav-item" active-class="active" title="Agent 对话" aria-label="Agent 对话">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span class="nav-label">Agent 对话</span>
          </router-link>
          <router-link to="/agent/session" class="nav-item" active-class="active" title="多轮对话" aria-label="多轮对话">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <path
                d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
            </svg>
            <span class="nav-label">多轮对话</span>
          </router-link>
          <router-link to="/agent/stream" class="nav-item" active-class="active" title="流式对话" aria-label="流式对话">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span class="nav-label">流式对话</span>
          </router-link>
          <router-link to="/agent/structured" class="nav-item" active-class="active" title="结构化输出" aria-label="结构化输出">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            <span class="nav-label">结构化输出</span>
          </router-link>
          <router-link to="/agent/usage" class="nav-item" active-class="active" title="用量统计" aria-label="用量统计">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3v18h18" />
              <path d="M7 15l4-4 3 3 5-6" />
            </svg>
            <span class="nav-label">用量统计</span>
          </router-link>
        </div>

        <div class="nav-divider"></div>

        <div class="nav-section">
          <span class="nav-section-title">其他</span>
          <router-link to="/portal" class="nav-item portal-item" title="返回入口页" aria-label="返回入口页">
            <span class="nav-indicator"></span>
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
              stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span class="nav-label">返回入口页</span>
          </router-link>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-note" title="Agent 模块">
          <span class="note-dot"></span>
          <span class="nav-label">Agent 模块</span>
        </div>
      </div>
    </aside>

    <div class="sidebar-backdrop" aria-hidden="true" @click="isMobileOpen = false"></div>

    <div class="agent-body">
      <header class="agent-topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" :aria-expanded="isMobileOpen" aria-label="打开导航菜单"
            @click="isMobileOpen = !isMobileOpen">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div class="topbar-heading">
            <span class="topbar-eyebrow">Agent</span>
            <h1 class="topbar-title">{{ currentTitle }}</h1>
          </div>
        </div>

        <div class="topbar-right">
          <router-link to="/portal" class="back-link" title="返回入口页">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
              stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span class="back-label">返回入口页</span>
          </router-link>
          <div class="user-area">
            <div class="user-avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <span class="user-name">管理员</span>
            <button type="button" class="logout-btn" title="退出登录" aria-label="退出登录" @click="handleLogout">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
                stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main class="agent-content">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const isCollapsed = ref(false)
const isMobileOpen = ref(false)

const titleMap = {
  AgentConfig: 'Nacos 配置',
  AgentQuery: '数据查询',
  AgentChat: 'Agent 对话',
  AgentSession: '多轮对话',
  AgentStream: '流式对话',
  AgentStructured: '结构化输出',
  AgentUsage: '用量统计'
}

const currentTitle = computed(() => route.meta?.title || titleMap[route.name] || 'Agent')

watch(
  () => route.fullPath,
  () => {
    isMobileOpen.value = false
  }
)

function handleKeydown(event) {
  if (event.key === 'Escape') isMobileOpen.value = false
}

function handleLogout() {
  auth.logout()
  router.push({ name: 'Login' })
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.agent-shell {
  position: relative;
  display: flex;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif;
  color: #1C1C1E;
  background: #f2f3f7;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ===== Sidebar ===== */
.agent-sidebar {
  position: relative;
  z-index: 100;
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border-right: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 1px 0 0 rgba(255, 255, 255, 0.6) inset;
  transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 20px 14px 18px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  flex-shrink: 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  text-decoration: none;
  border-radius: 12px;
}

.brand:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px rgba(88, 86, 214, 0.28);
}

.brand-icon {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  box-shadow: 0 4px 12px rgba(88, 86, 214, 0.3);
}

.brand-icon svg {
  width: 21px;
  height: 21px;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
}

.brand-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.5px;
  color: #1C1C1E;
  white-space: nowrap;
}

.brand-sub {
  margin-top: 2px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.4px;
  color: #8E8E93;
  white-space: nowrap;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #8E8E93;
  cursor: pointer;
  transition: all 0.2s ease;
}

.collapse-btn:hover {
  background: rgba(0, 0, 0, 0.055);
  color: #1C1C1E;
}

.collapse-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px rgba(88, 86, 214, 0.25);
}

.collapse-btn svg {
  width: 18px;
  height: 18px;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 10px 8px;
}

.nav-section {
  margin-bottom: 4px;
}

.nav-section-title {
  display: block;
  padding: 12px 12px 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  color: #8E8E93;
  white-space: nowrap;
}

.nav-divider {
  height: 1px;
  margin: 8px 12px;
  background: rgba(0, 0, 0, 0.06);
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 2px 0;
  padding: 10px 12px;
  border-radius: 11px;
  color: #3A3A3C;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  overflow: hidden;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-item:hover {
  background: rgba(0, 0, 0, 0.045);
  color: #1C1C1E;
}

.nav-item:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(88, 86, 214, 0.28);
}

.nav-item.active {
  background: rgba(88, 86, 214, 0.1);
  color: #4A47B8;
  font-weight: 600;
}

.nav-indicator {
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 0;
  transform: translateY(-50%);
  border-radius: 0 3px 3px 0;
  background: linear-gradient(180deg, #5856D6, #AF52DE);
  transition: height 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-item.active .nav-indicator {
  height: 20px;
}

.nav-icon {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  color: #8E8E93;
  transition: color 0.2s ease;
}

.nav-item:hover .nav-icon {
  color: #636366;
}

.nav-item.active .nav-icon {
  color: #5856D6;
}

.nav-label {
  white-space: nowrap;
}

.portal-item {
  color: #007AFF;
}

.portal-item .nav-icon {
  color: #007AFF;
}

.portal-item:hover {
  background: rgba(0, 122, 255, 0.08);
  color: #007AFF;
}

.portal-item:hover .nav-icon {
  color: #007AFF;
}

.sidebar-footer {
  flex-shrink: 0;
  padding: 12px 16px 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.sidebar-note {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 500;
  color: #8E8E93;
  white-space: nowrap;
}

.note-dot {
  width: 7px;
  height: 7px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #34C759;
  box-shadow: 0 0 0 3px rgba(52, 199, 89, 0.16);
}

/* 折叠态（桌面端） */
.is-collapsed .agent-sidebar {
  width: 76px;
}

.is-collapsed .sidebar-header {
  flex-direction: column;
  gap: 10px;
  padding: 18px 8px 14px;
}

.is-collapsed .brand {
  justify-content: center;
}

.is-collapsed .brand-text,
.is-collapsed .nav-label,
.is-collapsed .nav-section-title {
  display: none;
}

.is-collapsed .sidebar-nav {
  padding: 10px 8px;
}

.is-collapsed .nav-item {
  justify-content: center;
  gap: 0;
  padding: 11px 0;
}

.is-collapsed .nav-divider {
  margin: 8px 10px;
}

.is-collapsed .sidebar-footer {
  padding: 12px 0 16px;
}

.is-collapsed .sidebar-note {
  justify-content: center;
}

/* ===== Body ===== */
.agent-body {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(ellipse at 12% 8%, rgba(120, 119, 198, 0.18), transparent 46%),
    radial-gradient(ellipse at 92% 4%, rgba(255, 119, 198, 0.11), transparent 42%),
    radial-gradient(ellipse at 55% 100%, rgba(88, 86, 214, 0.12), transparent 52%),
    linear-gradient(160deg, #f8f9fc 0%, #eef1f6 55%, #e9edf3 100%);
}

.agent-body::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.55;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.035' fill-rule='evenodd'/%3E%3C/svg%3E");
}

/* ===== Top bar ===== */
.agent-topbar {
  position: relative;
  z-index: 50;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 28px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.topbar-heading {
  min-width: 0;
}

.topbar-eyebrow {
  display: block;
  margin-bottom: 1px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #8E8E93;
}

.topbar-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
  line-height: 1.25;
  color: #1C1C1E;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mobile-menu-btn {
  display: none;
  width: 36px;
  height: 36px;
  padding: 0;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.72);
  color: #3A3A3C;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mobile-menu-btn:hover {
  background: #fff;
  color: #5856D6;
}

.mobile-menu-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px rgba(88, 86, 214, 0.25);
}

.mobile-menu-btn svg {
  width: 18px;
  height: 18px;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  color: #3A3A3C;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}

.back-link svg {
  width: 15px;
  height: 15px;
  color: #8E8E93;
  transition: color 0.22s ease;
}

.back-link:hover {
  background: #fff;
  color: #007AFF;
  border-color: rgba(0, 122, 255, 0.22);
  transform: translateY(-1px);
}

.back-link:hover svg {
  color: #007AFF;
}

.back-link:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.28);
}

.user-area {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 2px 8px rgba(88, 86, 214, 0.3);
}

.user-avatar svg {
  width: 17px;
  height: 17px;
}

.user-name {
  font-size: 13px;
  font-weight: 500;
  color: #3A3A3C;
  white-space: nowrap;
}

.logout-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #8E8E93;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: rgba(255, 59, 48, 0.1);
  color: #FF3B30;
}

.logout-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px rgba(255, 59, 48, 0.25);
}

.logout-btn svg {
  width: 18px;
  height: 18px;
}

/* ===== Content ===== */
.agent-content {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 28px 32px 44px;
}

.page-fade-enter-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.page-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.sidebar-backdrop {
  display: none;
}

@media (prefers-reduced-motion: reduce) {

  .agent-sidebar,
  .nav-indicator,
  .nav-item,
  .back-link {
    transition: none;
  }

  .page-fade-enter-active,
  .page-fade-leave-active {
    transition: none;
  }
}

/* ===== Responsive ===== */
@media (max-width: 900px) {
  .agent-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    height: 100vh;
    height: 100dvh;
    width: 272px;
    transform: translateX(-100%);
    box-shadow: 8px 0 32px rgba(0, 0, 0, 0.14);
  }

  .is-mobile-open .agent-sidebar {
    transform: translateX(0);
  }

  /* 移动端抽屉始终展示完整菜单，忽略桌面折叠态 */
  .is-collapsed .agent-sidebar {
    width: 272px;
  }

  .is-collapsed .sidebar-header {
    flex-direction: row;
    gap: 8px;
    padding: 20px 14px 18px 16px;
  }

  .is-collapsed .brand {
    justify-content: flex-start;
  }

  .is-collapsed .brand-text {
    display: flex;
  }

  .is-collapsed .nav-label {
    display: inline;
  }

  .is-collapsed .nav-section-title {
    display: block;
  }

  .is-collapsed .nav-item {
    justify-content: flex-start;
    gap: 12px;
    padding: 10px 12px;
  }

  .is-collapsed .sidebar-footer {
    padding: 12px 16px 16px;
  }

  .is-collapsed .sidebar-note {
    justify-content: flex-start;
  }

  .collapse-btn {
    display: none;
  }

  .mobile-menu-btn {
    display: inline-flex;
  }

  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 90;
    background: rgba(20, 20, 30, 0.3);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease;
  }

  .is-mobile-open .sidebar-backdrop {
    opacity: 1;
    pointer-events: auto;
  }

  .agent-topbar {
    padding: 12px 16px;
  }

  .agent-content {
    padding: 18px 16px 36px;
  }

  .topbar-title {
    font-size: 18px;
  }
}

@media (max-width: 640px) {
  .back-link {
    padding: 8px;
  }

  .back-label {
    display: none;
  }

  .user-name {
    display: none;
  }
}

@media (max-width: 400px) {
  .topbar-right {
    gap: 6px;
  }

  .user-area {
    gap: 4px;
  }

  .agent-topbar {
    gap: 8px;
  }
}
</style>
