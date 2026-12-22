<template>
  <div class="portal-page">
    <div class="background" aria-hidden="true">
      <div class="gradient"></div>
      <div class="mesh"></div>
    </div>

    <header class="portal-header">
      <div class="brand">
        <div class="brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>
        <div class="brand-text">
          <span class="brand-name">EasyExcel</span>
          <span class="brand-sub">Excel 管理平台</span>
        </div>
      </div>

      <div class="user-area">
        <div class="user-chip">
          <div class="user-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <span class="user-name">管理员</span>
        </div>
        <button class="logout-btn" @click="handleLogout" title="退出登录" aria-label="退出登录">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </header>

    <main class="portal-main">
      <div class="hero">
        <span class="hero-eyebrow">
          <span class="eyebrow-dot"></span>
          工作台
        </span>
        <h1>选择一个入口开始</h1>
        <p class="hero-desc">请选择要使用的功能模块，进入后随时可以返回此页面切换。</p>
      </div>

      <section class="entry-grid" aria-label="功能入口">
        <router-link to="/simpleExport" class="entry-card excel-card">
          <div class="card-top">
            <div class="entry-icon excel-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2.5"/>
                <line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
              </svg>
            </div>
            <span class="entry-status ready">
              <span class="status-dot"></span>
              已上线 · 11 项功能
            </span>
          </div>

          <h2 class="entry-title">Excel 工具</h2>
          <p class="entry-desc">
            导入、导出、图表、嵌套、预览、字典转换等 11 项 Excel 处理能力，一站式完成表格工作。
          </p>

          <div class="feature-tags">
            <span>数据导出</span>
            <span>数据导入</span>
            <span>更多功能</span>
          </div>

          <div class="entry-action excel-action">
            <span>进入 Excel</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </div>
        </router-link>

        <router-link to="/agent" class="entry-card agent-card">
          <div class="card-top">
            <div class="entry-icon agent-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
                <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>
              </svg>
            </div>
            <span class="entry-status soon">
              <span class="status-dot"></span>
              开发中
            </span>
          </div>

          <h2 class="entry-title">Agent（其他）</h2>
          <p class="entry-desc">
            智能体与自动化能力入口，用更自然的方式驱动表格任务，更多能力正在紧张开发中。
          </p>

          <div class="feature-tags">
            <span>智能助手</span>
            <span>自动化能力</span>
            <span>敬请期待</span>
          </div>

          <div class="entry-action agent-action">
            <span>查看 Agent</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </div>
        </router-link>

        <router-link to="/langchain4j" class="entry-card agent-card">
          <div class="card-top">
               <div class="entry-icon agent-icon">
                  <span>LangChain4J</span>
               </div>
               <div class="entry-status soon">
                  <span class="status-dot"></span>
                  开发中
               </div>
          </div>
          <h2 class = "entry-title">LangChain4J</h2>
          <p class="entry-desc">
            基于 LangChain4J 的智能体能力，构建的对话与工具的调用能力入口
          </p>
          <div class="feature-tags">
            <span>Java AI</span>
            <span>多轮记忆</span>
            <span>带联调</span>
          </div>
          <div class="entry-action agent-action">
            <span>进入LangChain4j</span>
            <span>-></span>
          </div>

        </router-link>
        <!-- 卡片 4：预留模块 -->
        <router-link to="/ai-lab" class="entry-card excel-card">
          <div class="card-top">
            <div class="entry-icon excel-icon">
              <span>LAB</span>
            </div>
            <span class="entry-status dev">
              <span class="status-dot"></span>
              规划中
            </span>
          </div>

          <h2 class="entry-title">AI 实验室</h2>
          <p class="entry-desc">
            预留的新功能模块入口，后续可按需扩展独立业务页面。
          </p>

          <div class="feature-tags">
            <span>自定义</span>
            <span>可扩展</span>
          </div>

          <div class="card-action excel-action">
            <span>进入实验室</span>
            <span>→</span>
          </div>
        </router-link>
      </section>
    </main>

    <footer class="portal-footer">EasyExcel · 请选择功能入口继续</footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function handleLogout() {
  auth.logout()
  router.push({ name: 'Login' })
}
</script>

<style scoped>
.portal-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

.background { position: fixed; inset: 0; z-index: 0; }
.gradient {
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse at 15% 20%, rgba(120, 119, 198, 0.22), transparent 52%),
    radial-gradient(ellipse at 85% 15%, rgba(255, 119, 198, 0.14), transparent 48%),
    radial-gradient(ellipse at 50% 95%, rgba(76, 201, 240, 0.16), transparent 52%),
    linear-gradient(160deg, #f8f9fc 0%, #eef1f6 55%, #e9edf3 100%);
}
.mesh {
  position: absolute; inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E");
  opacity: 0.6;
}

/* ===== Header ===== */
.portal-header {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 24px 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.brand-icon {
  width: 40px; height: 40px;
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: white; flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.25);
}
.brand-icon svg { width: 22px; height: 22px; }
.brand-text { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
.brand-name { font-size: 18px; font-weight: 700; color: #1C1C1E; letter-spacing: -0.5px; }
.brand-sub { font-size: 12px; color: #8E8E93; margin-top: 2px; white-space: nowrap; }

.user-area { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.user-chip {
  display: flex; align-items: center; gap: 9px;
  padding: 5px 14px 5px 5px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 999px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}
.user-avatar {
  width: 30px; height: 30px;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white;
  box-shadow: 0 2px 8px rgba(88, 86, 214, 0.3);
}
.user-avatar svg { width: 16px; height: 16px; }
.user-name { font-size: 13px; font-weight: 500; color: #3A3A3C; white-space: nowrap; }
.logout-btn {
  width: 38px; height: 38px;
  padding: 0;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(0, 0, 0, 0.05);
  color: #8E8E93;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}
.logout-btn:hover { background: rgba(255, 59, 48, 0.1); color: #FF3B30; transform: scale(1.05); }
.logout-btn svg { width: 18px; height: 18px; }

/* ===== Main ===== */
.portal-main {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 36px 8px 48px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.hero { text-align: center; margin-bottom: 40px; animation: riseIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) both; }
.hero-eyebrow {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 5px 14px;
  margin-bottom: 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  font-size: 12px; font-weight: 600; color: #636366;
  letter-spacing: 0.4px;
}
.eyebrow-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: #34C759;
  box-shadow: 0 0 0 3px rgba(52, 199, 89, 0.16);
}
.hero h1 {
  margin: 0 0 12px;
  font-size: 40px;
  font-weight: 700;
  letter-spacing: -1.2px;
  color: #1C1C1E;
  line-height: 1.15;
}
.hero-desc {
  margin: 0 auto;
  max-width: 480px;
  font-size: 16px;
  color: #6E6E73;
  line-height: 1.6;
  text-wrap: balance;
}

/* ===== Entry Cards ===== */
.entry-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}
.entry-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 30px 30px 28px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02), 0 14px 32px rgba(0, 0, 0, 0.06);
  text-decoration: none;
  color: inherit;
  overflow: hidden;
  isolation: isolate;
  transition: transform 0.32s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.32s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.32s ease;
  animation: riseIn 0.55s cubic-bezier(0.4, 0, 0.2, 1) both;
}
.entry-card:nth-child(2) { animation-delay: 0.08s; }
.entry-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  opacity: 0;
  transition: opacity 0.35s ease;
}
.excel-card::before { background: radial-gradient(120% 90% at 0% 0%, rgba(52, 199, 89, 0.12), transparent 58%); }
.agent-card::before { background: radial-gradient(120% 90% at 0% 0%, rgba(88, 86, 214, 0.14), transparent 58%); }
.entry-card:hover { transform: translateY(-6px); box-shadow: 0 10px 22px rgba(0, 0, 0, 0.06), 0 24px 48px rgba(0, 0, 0, 0.1); }
.excel-card:hover { border-color: rgba(52, 199, 89, 0.32); }
.agent-card:hover { border-color: rgba(88, 86, 214, 0.32); }
.entry-card::after {
  content: '';
  position: absolute; inset: 0;
  border-radius: inherit;
  z-index: -1;
}
.entry-card:hover::before { opacity: 1; }
.entry-card:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3), 0 24px 48px rgba(0, 0, 0, 0.1); }
.entry-card:active { transform: translateY(-3px) scale(0.995); }

.card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 22px; }
.entry-icon {
  width: 60px; height: 60px;
  border-radius: 18px;
  display: flex; align-items: center; justify-content: center;
  color: white;
  flex-shrink: 0;
  transition: transform 0.32s cubic-bezier(0.4, 0, 0.2, 1);
}
.entry-card:hover .entry-icon { transform: scale(1.06) rotate(-2deg); }
.entry-icon svg { width: 30px; height: 30px; }
.excel-icon { background: linear-gradient(135deg, #34C759 0%, #30B0C7 100%); box-shadow: 0 8px 18px rgba(52, 199, 89, 0.3); }
.agent-icon { background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%); box-shadow: 0 8px 18px rgba(88, 86, 214, 0.32); }

.entry-status {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px; font-weight: 600;
  letter-spacing: 0.2px;
  white-space: nowrap;
  margin-top: 4px;
}
.entry-status.ready { background: rgba(52, 199, 89, 0.12); color: #248A3D; }
.entry-status.soon { background: rgba(255, 159, 10, 0.14); color: #B25E00; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.entry-status.ready .status-dot { animation: pulse 2s ease-in-out infinite; }

.entry-title {
  margin: 0 0 10px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.6px;
  color: #1C1C1E;
}
.entry-desc {
  margin: 0 0 18px;
  font-size: 15px;
  line-height: 1.65;
  color: #6E6E73;
}
.feature-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 26px; }
.feature-tags span {
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.04);
  font-size: 12px;
  font-weight: 500;
  color: #636366;
}

.entry-action {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 18px;
  border-radius: 14px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.2px;
  transition: box-shadow 0.3s ease, filter 0.3s ease;
}
.entry-action svg { width: 18px; height: 18px; transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.entry-card:hover .entry-action svg { transform: translateX(4px); }
.excel-action { background: linear-gradient(135deg, #34C759 0%, #30B0C7 100%); box-shadow: 0 6px 16px rgba(52, 199, 89, 0.26); }
.agent-action { background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%); box-shadow: 0 6px 16px rgba(88, 86, 214, 0.28); }
.entry-card:hover .entry-action { filter: brightness(1.03); }
.entry-card:hover .excel-action { box-shadow: 0 10px 22px rgba(52, 199, 89, 0.34); }
.entry-card:hover .agent-action { box-shadow: 0 10px 22px rgba(88, 86, 214, 0.36); }

.portal-footer {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 8px 0 26px;
  font-size: 12px;
  color: #8E8E93;
  letter-spacing: 0.2px;
}

@keyframes riseIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.82); }
}

@media (prefers-reduced-motion: reduce) {
  .entry-card, .hero { animation: none; }
  .entry-status.ready .status-dot { animation: none; }
  .entry-card, .entry-icon, .entry-action svg { transition: none; }
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .portal-page { padding: 0 16px; }
  .portal-header { padding: 16px 0; }
  .brand-icon { width: 36px; height: 36px; border-radius: 10px; }
  .brand-icon svg { width: 20px; height: 20px; }
  .brand-name { font-size: 17px; }
  .portal-main { padding: 24px 0 36px; justify-content: flex-start; }
  .hero { margin-bottom: 28px; }
  .hero h1 { font-size: 30px; letter-spacing: -0.8px; }
  .hero-desc { font-size: 14px; }
  .entry-grid { grid-template-columns: 1fr; gap: 16px; max-width: 520px; }
  .entry-card { padding: 24px 22px 22px; border-radius: 20px; }
  .entry-icon { width: 52px; height: 52px; border-radius: 15px; }
  .entry-icon svg { width: 26px; height: 26px; }
  .card-top { margin-bottom: 18px; }
  .entry-title { font-size: 23px; }
  .entry-desc { font-size: 14px; margin-bottom: 16px; }
  .feature-tags { margin-bottom: 22px; }
  .portal-footer { padding-bottom: 20px; }
}

@media (max-width: 480px) {
  .brand-sub { display: none; }
  .user-chip { padding: 4px 10px 4px 4px; }
  .user-avatar { width: 28px; height: 28px; }
  .user-name { font-size: 12px; }
  .hero h1 { font-size: 27px; }
  .entry-card { padding: 22px 20px 20px; }
  .entry-status { font-size: 11px; padding: 4px 9px; }
}

@media (max-width: 350px) {
  .user-name { display: none; }
}
</style>
