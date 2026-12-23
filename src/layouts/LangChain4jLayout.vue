<template>
  <div class="l4j-layout">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-badge">L4J</span>
        <div>
          <div class="brand-title">LangChain4j</div>
          <div class="brand-sub">Java AI 工作台</div>
        </div>
      </div>

      <nav class="menu">
        <router-link to="/langchain4j/chat" class="menu-item" active-class="active">
          对话测试
        </router-link>
        <router-link to="/langchain4j/session" class="menu-item" active-class="active">
          多轮对话
        </router-link>
        <router-link to="/langchain4j/stream" class="menu-item" active-class="active">
          流式对话
        </router-link>
        <router-link to="/langchain4j/tools" class="menu-item" active-class="active">
          工具调用
        </router-link>
        <router-link to="/langchain4j/structured" class="menu-item" active-class="active">
          结构化输出
        </router-link>
        <router-link to="/langchain4j/advisors" class="menu-item" active-class="active">
          Advisor 组合
        </router-link>
      </nav>
    </aside>

    <div class="main-wrap">
      <header class="topbar">
        <span class="page-title">LangChain4j 模块</span>
        <router-link to="/portal" class="back-btn">返回入口页</router-link>
      </header>

      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>
<style scoped>
.l4j-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f5f7;
}

.sidebar {
  width: 220px;
  background: #fff;
  border-right: 1px solid #e5e5ea;
  padding: 20px 14px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  padding: 0 6px;
}

.brand-badge {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #5856d6;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
}

.brand-title {
  font-weight: 600;
  font-size: 15px;
  color: #1c1c1e;
}

.brand-sub {
  font-size: 12px;
  color: #8e8e93;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.menu-item {
  padding: 10px 12px;
  border-radius: 10px;
  text-decoration: none;
  color: #3a3a3c;
  font-size: 14px;
}

.menu-item:hover {
  background: #f2f2f7;
}

.menu-item.active {
  background: #eeeeff;
  color: #5856d6;
  font-weight: 600;
}

.main-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.topbar {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e5e5ea;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-title {
  font-weight: 600;
  color: #1c1c1e;
}

.back-btn {
  padding: 6px 14px;
  border-radius: 8px;
  background: #f2f2f7;
  color: #3a3a3c;
  text-decoration: none;
  font-size: 13px;
}

.content {
  flex: 1;
  padding: 24px;
}
</style>
