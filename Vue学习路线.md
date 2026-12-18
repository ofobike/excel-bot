# Vue 学习路线（基于 EasyExcel 项目）

## 项目能学到的

### 1. 模板语法基础
学习位置：任意 `.vue` 文件的 `<template>` 部分

```
v-if / v-show     → 条件渲染        → PreviewImport.vue (sessionId 判断)
v-for             → 列表渲染        → NewFeature.vue (hyperlinkCards 循环)
v-model           → 双向绑定        → 所有页面的表单输入
v-bind / :        → 属性绑定        → 所有页面的 :disabled, :class
v-on / @          → 事件绑定        → 所有页面的 @click, @change
```

### 2. 组件结构 (SFC 单文件组件)
学习位置：所有 `src/views/*.vue`

```
<template>  → HTML 模板
<script>    → 逻辑 (data, methods, computed, 生命周期)
<style scoped> → 样式 (scoped 隔离)
```

### 3. Vue Router 路由
学习位置：`src/router/index.js` + `src/layouts/MainLayout.vue`

```
路由定义           → router/index.js 的 routes 数组
嵌套路由           → MainLayout 作为父组件，views 作为子路由
导航守卫           → beforeEach 做登录校验
active-class       → 侧边栏高亮当前路由
router-link        → 声明式导航
```

### 4. 事件处理与表单
学习位置：所有页面

```
@click             → 按钮点击
@change            → 文件选择
v-model.number     → 数字输入绑定
FormData           → 文件上传 (PreviewImport.vue, AsyncImport.vue)
```

### 5. 生命周期
学习位置：AsyncImport.vue, PreviewImport.vue

```
mounted()          → 页面加载时获取数据 (refreshTasks)
beforeUnmount()    → 清理定时器、关闭 SSE 连接
```

### 6. CSS Scoped 样式隔离
学习位置：所有页面

```
<style scoped>     → 样式只作用于当前组件
CSS 变量           → var(--color-primary), var(--color-text)
响应式布局         → @media (max-width: 768px)
```

### 7. API 调用
学习位置：`src/utils/request.js` + 所有页面

```
request.get()      → GET 请求
request.post()     → POST 请求
request.upload()   → 文件上传 (FormData)
request.download() → 文件下载 (blob)
request.delete()   → DELETE 请求
```

---

## 项目没有覆盖的知识点（需要额外学习）

### 阶段一：组件化重构（练手）

目标：把重复代码抽成公共组件

| 待抽取组件 | 重复出现位置 | 学习重点 |
|-----------|-------------|---------|
| Toast 通知 | 所有 10 个页面 | props 传参、事件 emit |
| 文件选择器 | 6 个页面 | v-model 自定义组件 |
| 结果卡片 | 7 个页面 | 插槽 slot |
| 导出卡片 | 8 个页面 | props + slot 组合 |

练习步骤：
1. 新建 `src/components/AppToast.vue`
2. 用 `props` 接收 type, title, message
3. 用 `emit` 通知父组件关闭
4. 在页面中 `<AppToast :show="showToast" @close="showToast = false" />`
5. 对比代码量减少了多少

### 阶段二：Composition API（核心）

目标：用 `<script setup>` 重写一个页面

对比写法差异：

```javascript
// Options API (当前项目用的)
export default {
  data() { return { count: 0 } },
  methods: { increment() { this.count++ } },
  computed: { double() { return this.count * 2 } }
}

// Composition API (需要学的)
<script setup>
import { ref, computed } from 'vue'
const count = ref(0)
const double = computed(() => count.value * 2)
function increment() { count.value++ }
</script>
```

练习步骤：
1. 选一个简单页面（如 DictConversion.vue）
2. 用 `<script setup>` 重写
3. 把 `data()` 改成 `ref()` / `reactive()`
4. 把 `methods` 改成普通函数
5. 把 `computed` 改成 `computed()` 函数

### 阶段三：状态管理 Pinia（进阶）

目标：用 Pinia 管理登录状态，替换 localStorage

当前问题：
```javascript
// router/index.js 现在的写法
const isAuthenticated = localStorage.getItem('isLoggedIn') === 'true'
```

需要改成：
```javascript
// src/stores/user.js
import { defineStore } from 'pinia'
export const useUserStore = defineStore('user', {
  state: () => ({ isLoggedIn: false, username: '' }),
  actions: {
    login(username) { this.isLoggedIn = true; this.username = username },
    logout() { this.isLoggedIn = false; this.username = '' }
  }
})
```

练习步骤：
1. `npm install pinia`
2. `main.js` 中 `app.use(createPinia())`
3. 创建 `src/stores/user.js`
4. Login.vue 中调用 store.login()
5. MainLayout.vue 中读取 store.isLoggedIn
6. router/index.js 中用 store 替换 localStorage

### 阶段四：TypeScript（高阶）

目标：给项目加类型检查

```javascript
// 改 .vue 文件中的 <script> 为 <script setup lang="ts">
// 改 request.js 为 request.ts，加接口定义
```

---

## 建议学习顺序

```
第1周：通读项目，理解每个页面的结构和 API 调用方式
       ↓
第2周：做组件化重构，练习 props/emit/slot
       ↓
第3周：用 Composition API 重写 2-3 个页面
       ↓
第4周：加 Pinia 做状态管理，理解 store 概念
       ↓
第5周：尝试加一个新功能页面（从路由到页面到 API 完整流程）
       ↓
第6周：了解 TypeScript + Vue 的组合方式
```

---

## 关键文件索引

```
src/
├── main.js                 → 入口文件，挂载 app
├── App.vue                 → 根组件，全局样式
├── router/index.js         → 路由配置
├── utils/request.js        → HTTP 请求封装
├── config/index.js         → API 地址配置
├── layouts/MainLayout.vue  → 布局（侧边栏 + 顶部栏）
├── views/
│   ├── Login.vue           → 登录页
│   ├── SimpleExport.vue    → 基础导出（入门参考）
│   ├── AdvancedExport.vue  → 高级导出
│   ├── ChartExport.vue     → 图表导出
│   ├── NestedExport.vue    → 嵌套导出
│   ├── BasicImport.vue     → 基础导入
│   ├── NestedImport.vue    → 嵌套导入
│   ├── PreviewImport.vue   → 预览导入（分页 + SSE）
│   ├── AsyncImport.vue     → 异步导入（任务管理）
│   ├── ImageImportExport.vue → 图片导入导出
│   ├── DictConversion.vue  → 字典转换
│   └── NewFeature.vue      → 新功能（超链接 + 模板）
└── components/             → 公共组件（待创建）
```
