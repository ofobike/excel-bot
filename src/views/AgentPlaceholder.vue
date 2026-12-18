<template>
  <div class="agent-page">
    <div class="background" aria-hidden="true">
      <div class="gradient"></div>
      <div class="mesh"></div>
    </div>

    <header class="agent-header">
      <router-link to="/portal" class="brand" title="返回入口页">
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
          <span class="brand-sub">Agent</span>
        </div>
      </router-link>

      <router-link to="/portal" class="back-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5"/>
        </svg>
        <span>返回入口页</span>
      </router-link>
    </header>

    <main class="agent-main">
      <section class="agent-card">
        <div class="glow glow-one"></div>
        <div class="glow glow-two"></div>

        <div class="agent-icon-wrap">
          <div class="agent-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>
              <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>
              <path d="M5 15l.7 1.6L7.3 17.3l-1.6.7L5 19.6l-.7-1.6L2.7 17.3l1.6-.7L5 15z"/>
            </svg>
          </div>
          <span class="soon-badge">
            <span class="soon-dot"></span>
            开发中
          </span>
        </div>

        <p class="eyebrow">Agent · 其他</p>
        <h1>Agent 功能开发中</h1>
        <p class="subtitle">敬请期待</p>
        <p class="desc">
          智能 Agent 能力正在紧张开发中，上线后将在这里与大家见面。你可以先返回入口页，体验现有的 Excel 工具。
        </p>

        <div class="progress-bar" aria-hidden="true">
          <span class="progress-fill"></span>
        </div>
        <p class="progress-text">功能打磨中，即将上线</p>

        <div class="actions">
          <router-link to="/portal" class="action-btn primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            </svg>
            <span>返回入口页</span>
          </router-link>
          <router-link to="/simpleExport" class="action-btn secondary">
            <span>前往 Excel 工具</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </router-link>
        </div>
      </section>
    </main>

    <footer class="agent-footer">EasyExcel · Agent 功能建设中</footer>
  </div>
</template>

<script setup>
</script>

<style scoped>
.agent-page {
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
    radial-gradient(ellipse at 15% 20%, rgba(120, 119, 198, 0.24), transparent 52%),
    radial-gradient(ellipse at 85% 15%, rgba(255, 119, 198, 0.14), transparent 48%),
    radial-gradient(ellipse at 50% 95%, rgba(88, 86, 214, 0.14), transparent 52%),
    linear-gradient(160deg, #f8f9fc 0%, #eef1f6 55%, #e9edf3 100%);
}
.mesh {
  position: absolute; inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E");
  opacity: 0.6;
}

/* ===== Header ===== */
.agent-header {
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
.brand { display: flex; align-items: center; gap: 12px; min-width: 0; text-decoration: none; }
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

.back-link {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  color: #3A3A3C;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
}
.back-link svg { width: 16px; height: 16px; color: #8E8E93; transition: color 0.22s ease; }
.back-link:hover { background: rgba(255, 255, 255, 0.95); color: #007AFF; border-color: rgba(0, 122, 255, 0.22); transform: translateY(-1px); }
.back-link:hover svg { color: #007AFF; }
.back-link:focus-visible, .brand:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3); border-radius: 999px; }

/* ===== Main ===== */
.agent-main {
  position: relative;
  z-index: 1;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 0 48px;
}
.agent-card {
  position: relative;
  width: 100%;
  max-width: 580px;
  padding: 44px 44px 38px;
  text-align: center;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02), 0 18px 44px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  isolation: isolate;
  animation: riseIn 0.55s cubic-bezier(0.4, 0, 0.2, 1) both;
}
.glow { position: absolute; border-radius: 50%; filter: blur(46px); z-index: -1; pointer-events: none; }
.glow-one { width: 240px; height: 240px; top: -120px; left: -70px; background: rgba(88, 86, 214, 0.22); }
.glow-two { width: 220px; height: 220px; bottom: -130px; right: -70px; background: rgba(175, 82, 222, 0.18); }

.agent-icon-wrap { display: flex; flex-direction: column; align-items: center; gap: 14px; margin-bottom: 22px; }
.agent-icon {
  width: 82px; height: 82px;
  border-radius: 24px;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 12px 28px rgba(88, 86, 214, 0.34);
  display: flex; align-items: center; justify-content: center;
  color: white;
  animation: floaty 4s ease-in-out infinite;
}
.agent-icon svg { width: 42px; height: 42px; }
.soon-badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 13px;
  border-radius: 999px;
  background: rgba(255, 159, 10, 0.14);
  color: #B25E00;
  font-size: 12px; font-weight: 600;
  letter-spacing: 0.3px;
}
.soon-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: pulse 1.8s ease-in-out infinite; }

.eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  color: #8E8E93;
  letter-spacing: 1px;
  text-transform: uppercase;
}
.agent-card h1 {
  margin: 0 0 6px;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.8px;
  color: #1C1C1E;
  line-height: 1.2;
}
.subtitle {
  margin: 0 0 16px;
  font-size: 17px;
  font-weight: 500;
  color: #6E6E73;
}
.desc {
  margin: 0 auto 26px;
  max-width: 420px;
  font-size: 15px;
  line-height: 1.7;
  color: #6E6E73;
  text-wrap: balance;
}

.progress-bar {
  width: 100%;
  max-width: 280px;
  height: 6px;
  margin: 0 auto 10px;
  border-radius: 999px;
  background: rgba(88, 86, 214, 0.1);
  overflow: hidden;
}
.progress-fill {
  display: block;
  width: 42%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #5856D6 0%, #AF52DE 100%);
  animation: progress 2.6s ease-in-out infinite alternate;
}
.progress-text { margin: 0 0 28px; font-size: 12px; color: #8E8E93; }

.actions { display: flex; flex-direction: column; gap: 10px; max-width: 320px; margin: 0 auto; }
.action-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%;
  padding: 14px 20px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.2px;
  text-decoration: none;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.action-btn svg { width: 18px; height: 18px; }
.action-btn:focus-visible { outline: none; box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.3); }
.action-btn:active { transform: scale(0.98); }
.action-btn.primary {
  color: white;
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  box-shadow: 0 6px 16px rgba(88, 86, 214, 0.28);
}
.action-btn.primary:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(88, 86, 214, 0.36); filter: brightness(1.03); }
.action-btn.primary svg { transition: transform 0.25s ease; }
.action-btn.primary:hover svg { transform: rotate(-8deg) scale(1.05); }
.action-btn.secondary {
  color: #3A3A3C;
  background: rgba(0, 0, 0, 0.045);
}
.action-btn.secondary:hover { background: rgba(0, 0, 0, 0.075); color: #1C1C1E; }
.action-btn.secondary svg { transition: transform 0.25s ease; }
.action-btn.secondary:hover svg { transform: translateX(3px); }

.agent-footer {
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
@keyframes floaty {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
@keyframes progress {
  from { transform: translateX(-12%); }
  to { transform: translateX(150%); }
}

@media (prefers-reduced-motion: reduce) {
  .agent-card, .agent-icon, .soon-dot, .progress-fill { animation: none; }
  .action-btn, .back-link { transition: none; }
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .agent-page { padding: 0 16px; }
  .agent-header { padding: 16px 0; }
  .brand-icon { width: 36px; height: 36px; border-radius: 10px; }
  .brand-icon svg { width: 20px; height: 20px; }
  .brand-name { font-size: 17px; }
  .agent-main { padding: 16px 0 36px; }
  .agent-card { padding: 34px 24px 28px; border-radius: 24px; }
  .agent-icon { width: 70px; height: 70px; border-radius: 21px; }
  .agent-icon svg { width: 36px; height: 36px; }
  .agent-card h1 { font-size: 26px; }
  .subtitle { font-size: 15px; }
  .desc { font-size: 14px; margin-bottom: 22px; }
  .progress-text { margin-bottom: 24px; }
  .agent-footer { padding-bottom: 20px; }
}

@media (max-width: 480px) {
  .brand-sub { display: none; }
  .back-link { padding: 8px 13px; font-size: 12px; }
  .agent-card { padding: 30px 18px 24px; }
  .agent-card h1 { font-size: 23px; }
  .actions { max-width: none; }
}
</style>
