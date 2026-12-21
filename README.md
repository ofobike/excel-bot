# sqlbot — Excel Toolkit 前端（Vue 3 + Vite）

本仓库是 **Excel Toolkit** 的前端项目，配合后端仓库 `E:\AI\excel-toolkit`（Spring Boot 3.5.16 + Spring AI 1.1.2，端口 `8088`）使用。前端在完成企业级目录重构后，将页面按 `views/{excel,agent,login,portal}` 分层，路由按 `router/modules/{agent,excel}.js` 拆分，Agent 相关接口按领域拆分到 `src/api/modules/{chat,structured,rag,assistant,guard}.js`，并保留 `src/api/agent.js` 作为兼容 re-export 入口。

- 技术栈：Vue 3 + Vite 5 + Pinia + Vue Router 4 + Axios
- 开发端口：`8080`（Vite，`/api` 代理到 `http://localhost:8088`）
- 生产部署：`nginx:1.27-alpine`，容器 `sqlbot-web`，宿主机 `9090 -> 80`，`/api/` 反向代理到 `excel-backend:8088`
- 入口页：`/portal`；Agent 模块：`/agent/*`；Excel 工具：根路径下 11 个页面
- 部署细节见 [DEPLOY.md](DEPLOY.md)；后端项目说明见 [../excel-toolkit/README.md](../excel-toolkit/README.md)

## 目录

1. [技术栈](#1-技术栈)
2. [目录结构（重构后）](#2-目录结构重构后)
3. [页面与路由/菜单清单](#3-页面与路由菜单清单)
4. [API 模块拆分（api/modules）](#4-api-模块拆分apimodules)
5. [request.js 请求封装](#5-requestjs-请求封装)
6. [配置与环境变量](#6-配置与环境变量)
7. [本地开发与构建](#7-本地开发与构建)
8. [Docker + nginx 部署](#8-docker--nginx-部署)
9. [页面功能与测试入口](#9-页面功能与测试入口)
10. [关联后端仓库](#10-关联后端仓库)
11. [已知说明与限制](#11-已知说明与限制)

---

## 1. 技术栈

| 分类 | 依赖 | 版本 | 说明 |
| --- | --- | --- | --- |
| 框架 | `vue` | `^3.2.13` | Composition API + `<script setup>` 单文件组件 |
| 构建工具 | `vite` / `@vitejs/plugin-vue` | `^5.0.0` | 开发服务器端口 `8080`，`@` 别名指向 `src` |
| 状态管理 | `pinia` | `^2.1.7` | `stores/auth.js` 管理演示登录态 |
| 路由 | `vue-router` | `^4.6.3` | `createWebHistory`，全局前置守卫做登录跳转 |
| HTTP | `axios` | `^1.13.2` | `utils/request.js` 统一封装拦截器、上传、下载与导出 |
| 样式 | 原生 CSS | - | `App.vue` 全局变量 + `styles/page-shared.css` + 各页面 `scoped` 样式 |
| 容器 | `nginx:1.27-alpine` | - | 托管 `dist/` 静态文件、history 路由回退、`/api/` 反向代理 |

`package.json` 脚本：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

> 旧版 README 中的 `npm run serve`、`npm run lint` 已不存在；当前请使用上表的 `dev` / `build` / `preview`。

---

## 2. 目录结构（重构后）

```text
E:\AI\sqlbot
├── index.html
├── package.json / package-lock.json
├── vite.config.js                 # Vite 配置：@ 别名、端口 8080、/api 代理到 localhost:8088
├── jsconfig.json                  # @/* -> src/* 路径提示
├── .env.production                # 生产构建环境变量：VITE_API_BASE=（空串，走同源 /api）
├── Dockerfile                     # nginx:1.27-alpine，拷贝 dist 与 nginx.conf
├── nginx.conf                     # history 回退 + /api/ 反代到 excel-backend:8088
├── .dockerignore                  # 排除 node_modules / .git / .vscode
├── DEPLOY.md                      # 本地 Docker 部署完整步骤与排障
├── Vue学习路线.md                 # 基于本项目的 Vue 学习笔记
├── README.md
├── public/
├── screenshots/
└── src
    ├── main.js                    # createApp + Pinia + Router
    ├── App.vue                    # <router-view/> 与全局样式变量
    ├── api
    │   ├── agent.js               # 兼容入口：re-export modules（保持原导入路径/导出名不变）
    │   └── modules
    │       ├── shared.js          # 内部共享：ensureSuccess、指标数值归一化
    │       ├── chat.js            # 单轮/多轮对话、历史、SSE URL、用量、指标
    │       ├── structured.js      # 结构化输出 3 个接口
    │       ├── rag.js             # 旧 RAG 与版本化 RAG（上传/问答/列表/删除）
    │       ├── assistant.js       # Nacos 配置、Advisor 组合、手写/Graph 编排
    │       └── guard.js           # 护栏状态
    ├── composables
    │   ├── useAsyncData.js        # data/loading/error/execute/reset + 防竞态
    │   └── useToast.js            # 轻提示状态与定时关闭
    ├── config
    │   └── index.js               # API_BASE、超时、导出/导入/图表/数据查询端点映射
    ├── layouts
    │   ├── AgentLayout.vue        # Agent 左侧分组菜单 + 移动端抽屉
    │   └── MainLayout.vue         # Excel 顶部导航布局
    ├── router
    │   ├── index.js               # 根路由、登录守卫、挂载 layout
    │   └── modules
    │       ├── agent.js           # /agent 子路由（13 个页面）
    │       └── excel.js           # Excel 子路由（11 个页面）
    ├── stores
    │   └── auth.js                # Pinia 登录态（localStorage.isLoggedIn）
    ├── styles
    │   └── page-shared.css        # 页面通用样式
    ├── utils
    │   └── request.js             # Axios 封装（baseURL、X-User-Id、Authorization、上传/下载）
    └── views
        ├── login/Login.vue        # 演示登录页
        ├── portal/Portal.vue      # 统一入口页
        ├── excel/                 # 11 个 Excel 功能页面
        └── agent
            ├── chat/AgentChat.vue
            ├── session/AgentSession.vue
            ├── stream/AgentStream.vue
            ├── structured/AgentStructured.vue
            ├── advisor/AgentAdvisor.vue
            ├── workflow/AgentWorkflow.vue
            ├── workflow/AgentWorkflowGraph.vue
            ├── rag/AgentRag.vue
            ├── rag/AgentRagVersion.vue
            ├── usage/AgentUsage.vue
            ├── guard/AgentGuard.vue
            └── config/AgentConfig.vue、AgentQuery.vue
```

---

## 3. 页面与路由/菜单清单

路由组装：`src/router/index.js` 引入 `router/modules/agent.js` 与 `router/modules/excel.js`。
- `/` 重定向到 `/portal`；`/agent` 重定向到 `/agent/config`。
- 全局守卫：`meta.public` 的路由（仅 `/login`）直接放行；未登录访问其他路由跳转 `Login`。
- Agent 页面挂载在 `layouts/AgentLayout.vue`（左侧分组菜单）；Excel 页面挂载在 `layouts/MainLayout.vue`（侧边/顶部导航：导出功能 / 导入功能 / 其他功能，含返回入口页）。

### 3.1 登录与入口

| 路由 | name | 组件 | 说明 |
| --- | --- | --- | --- |
| `/login` | `Login` | `views/login/Login.vue` | 演示登录页；账号密码写死在组件内（见登录页底部提示），仅写 `localStorage.isLoggedIn`，**非真实鉴权** |
| `/portal` | `Portal` | `views/portal/Portal.vue` | 入口页：Excel 工具（11 项）、Agent（其他）两个入口卡片，右上角退出登录 |

### 3.2 Agent 模块（`/agent/*`，菜单来自 `AgentLayout.vue` 的 `menuGroups`）

| 菜单分组 | 菜单名称 | 路由 | name | 组件路径 | 说明 / 主要接口 |
| --- | --- | --- | --- | --- | --- |
| 对话能力 | Agent 对话 | `/agent/chat` | `AgentChat` | `views/agent/chat/AgentChat.vue` | 单轮问答，`POST /api/chat/ask` |
| 对话能力 | 多轮对话 | `/agent/session` | `AgentSession` | `views/agent/session/AgentSession.vue` | 多轮问答、历史加载与清空；`conversationId` 持久化在 `localStorage.agent_chat_conversation_id` |
| 对话能力 | 流式对话 | `/agent/stream` | `AgentStream` | `views/agent/stream/AgentStream.vue` | 单轮/多轮流式切换（EventSource）；支持历史加载与清空 |
| 对话能力 | 结构化输出 | `/agent/structured` | `AgentStructured` | `views/agent/structured/AgentStructured.vue` | 单个人物 / 多个人物 / 手动 Converter 三种模式 |
| 对话能力 | Advisor 组合 | `/agent/advisors` | `AgentAdvisor` | `views/agent/advisor/AgentAdvisor.vue` | 多轮自动回传 `conversationId`，`POST /api/chat/advisors/ask` |
| 对话能力 | 多步编排 | `/agent/workflow` | `AgentWorkflow` | `views/agent/workflow/AgentWorkflow.vue` | 手写多步骤编排，`POST /api/chat/workflow/ask` |
| 对话能力 | Graph 编排 | `/agent/workflow-graph` | `AgentWorkflowGraph` | `views/agent/workflow/AgentWorkflowGraph.vue` | Spring AI Alibaba Graph 编排，`POST /api/chat/workflow/graph/ask` |
| 知识库 | 知识库问答 | `/agent/rag` | `AgentRag` | `views/agent/rag/AgentRag.vue` | 上传文档、文档列表刷新/删除、提问与来源展示 |
| 知识库 | 版本化知识库 | `/agent/rag-version` | `AgentRagVersion` | `views/agent/rag/AgentRagVersion.vue` | 按版本上传/筛选/提问/删除（`/api/rag/versions/*`） |
| 配置与运维 | Nacos 配置 | `/agent/config` | `AgentConfig` | `views/agent/config/AgentConfig.vue` | 展示 `GET /api/nacos-config/get` 返回的 `demo.app` 配置 |
| 配置与运维 | 数据查询 | `/agent/query` | `AgentQuery` | `views/agent/config/AgentQuery.vue` | 调用 `POST /api/agent/query`；后端未实现时显示 404 友好提示 |
| 配置与运维 | 用量统计 | `/agent/usage` | `AgentUsage` | `views/agent/usage/AgentUsage.vue` | `GET /api/chat/usage` + `GET /api/chat/metrics`，10 秒自动刷新 |
| 配置与运维 | 护栏状态 | `/agent/guard` | `AgentGuard` | `views/agent/guard/AgentGuard.vue` | `GET /api/chat/guard/status` + 缓存/令牌桶测试区，可切换/生成新 uid |
| 其他 | 返回入口页 | `/portal` | `Portal` | `views/portal/Portal.vue` | 返回入口页 |

### 3.3 Excel 模块（`MainLayout.vue` 导航）

| 分组 | 菜单名称 | 路由 | name | 组件路径 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 导出功能 | 基础导出 | `/simpleExport` | `SimpleExport` | `views/excel/SimpleExport.vue` | 基本导出、空数据、注解字段、多 Sheet、列宽行高、条件高亮 |
| 导出功能 | 高级导出 | `/advancedExport` | `AdvancedExport` | `views/excel/AdvancedExport.vue` | 合并单元格、脱敏+字典、进度、大数据、冻结筛选、条件格式、模板、加密等 |
| 导出功能 | 图表导出 | `/chartExport` | `ChartExport` | `views/excel/ChartExport.vue` | 折线、柱状、条形、饼图、面积、散点、多系列、组合图表 |
| 导出功能 | 嵌套导出 | `/nestedExport` | `NestedExport` | `views/excel/NestedExport.vue` | `@NestedProperty`、`@FlattenProperty`、`@FlattenList`、`@ConditionalStyle`、`@DynamicHeaders` |
| 导入功能 | 基础导入 | `/basicImport` | `BasicImport` | `views/excel/BasicImport.vue` | 模板下载、基本/校验/跳过空行/自定义字段/带进度导入 |
| 导入功能 | 嵌套导入 | `/nestedImport` | `NestedImport` | `views/excel/NestedImport.vue` | 嵌套对象与扁平化列表导入 |
| 导入功能 | 预览导入 | `/previewImport` | `PreviewImport` | `views/excel/PreviewImport.vue` | 上传预览、分页查看、错误数据、确认导入（可跳过错误） |
| 导入功能 | 异步导入 | `/asyncImport` | `AsyncImport` | `views/excel/AsyncImport.vue` | 提交异步任务、列表、状态轮询、取消/删除、SSE 实时进度 |
| 其他功能 | 图片导入导出 | `/imageImportExport` | `ImageImportExport` | `views/excel/ImageImportExport.vue` | 图片导出、自动/Drawing/Base64 导入、图片模板 |
| 其他功能 | 字典转换 | `/dictConversion` | `DictConversion` | `views/excel/DictConversion.vue` | 字典导出、模板、导入、配置查看 |
| 其他功能 | 新功能演示 | `/newFeature` | `NewFeature` | `views/excel/NewFeature.vue` | 超链接导出、导入模板（空模板/带示例）、模板导入与跳过错误导入 |

---

## 4. API 模块拆分（api/modules）

`src/api/agent.js` 仅做兼容 re-export：

```js
export * from './modules/chat'
export * from './modules/structured'
export * from './modules/rag'
export * from './modules/assistant'
export * from './modules/guard'
```

原有 `import { askAgent, ... } from '@/api/agent'` 无需改动；各模块细节：

| 模块文件 | 导出函数 | 后端接口 | 说明 |
| --- | --- | --- | --- |
| `modules/shared.js` | `ensureSuccess`、`toMetricNumber`、`toMetricCountMap`、`toRateBucketMap` | - | 内部辅助，不对外导出；校验返回对象与 `success === false`，对指标字段做数值归一化 |
| `modules/chat.js` | `askAgent(question)` | `POST /api/chat/ask` | 单轮问答，返回 `{question, answer}` |
| `modules/chat.js` | `askAgentInSession(question, conversationId?)` | `POST /api/chat/session/ask` | 多轮问答，返回 `{conversationId, question, answer}` |
| `modules/chat.js` | `getChatHistory(conversationId)` | `GET /api/chat/session/history` | 历史消息，role 统一转为小写 `user` / `assistant` |
| `modules/chat.js` | `clearChatHistory(conversationId)` | `DELETE /api/chat/session/history` | 清空会话记忆 |
| `modules/chat.js` | `buildAgentStreamUrl(question)` | `GET /api/chat/stream?question=` | 拼接单轮流式 SSE 地址（供 EventSource 使用） |
| `modules/chat.js` | `buildAgentSessionStreamUrl(question, conversationId?)` | `GET /api/chat/session/stream?...` | 拼接多轮流式 SSE 地址 |
| `modules/chat.js` | `getChatUsage()` | `GET /api/chat/usage` | Token 用量统计（内存累计，重启清零） |
| `modules/chat.js` | `getAiMetrics()` | `GET /api/chat/metrics` | AI/RAG/工具指标 + Token 用量，字段归一化 |
| `modules/structured.js` | `extractPerson(question)` | `POST /api/chat/structured/person` | 抽取单个人物（`ChatClient.entity`） |
| `modules/structured.js` | `extractPersons(question)` | `POST /api/chat/structured/persons` | 抽取多个人物（`ParameterizedTypeReference`） |
| `modules/structured.js` | `extractPersonManual(question)` | `POST /api/chat/structured/person/manual` | 手动 `BeanOutputConverter` 示例 |
| `modules/rag.js` | `uploadRagDocument(file, onProgress?)` | `POST /api/rag/upload`（multipart，字段 `file`） | 上传旧知识库文档，返回 `{title, chunks, skipped}` |
| `modules/rag.js` | `queryRag(question, topK?)` | `POST /api/rag/query` | 旧知识库问答，返回 `{question, answer, sources}` |
| `modules/rag.js` | `getRagDocuments()` | `GET /api/rag/documents` | 旧知识库文档列表 |
| `modules/rag.js` | `deleteRagDocument(title)` | `DELETE /api/rag/documents?title=` | 按 title 删除文档（Milvus 向量 + Redis 注册表） |
| `modules/rag.js` | `uploadVersionedRagDocument(file, version, onProgress?)` | `POST /api/rag/versions/upload`（multipart，字段 `file` + `version`） | 版本化上传，支持 md/markdown/txt/pdf/doc/docx |
| `modules/rag.js` | `queryVersionedRag(question, topK?, version)` | `POST /api/rag/versions/query` | 版本化问答，返回 `{question, version, answer, sources}` |
| `modules/rag.js` | `getVersionedRagDocuments(version?)` | `GET /api/rag/versions/documents` | 版本化文档列表，`version` 可选 |
| `modules/rag.js` | `deleteVersionedRagDocument(title, version)` | `DELETE /api/rag/versions/documents?title=&version=` | 删除指定 title + version |
| `modules/assistant.js` | `getNacosConfig()` | `GET /api/nacos-config/get` | 兼容新旧返回结构，返回 `{appName, version, featureSwitch, dataId, group, message}` |
| `modules/assistant.js` | `askWithAdvisors(question, conversationId?)` | `POST /api/chat/advisors/ask` | Advisor 组合问答 |
| `modules/assistant.js` | `askWorkflow(question)` | `POST /api/chat/workflow/ask` | 手写多步骤编排，返回 `{question, intent, steps, answer}` |
| `modules/assistant.js` | `askWorkflowGraph(question)` | `POST /api/chat/workflow/graph/ask` | Graph 版多步骤编排 |
| `modules/guard.js` | `getAiGuardStatus()` | `GET /api/chat/guard/status` | 护栏状态（uid、缓存、令牌桶、日预算、Redis 状态等） |

`config/index.js` 还集中维护了 Excel 导出/导入/图表端点映射与数据查询端点 `agent.endpoints.query = '/api/agent/query'`；`request.export(endpoint, params, filename)` 通过该映射发起下载。

---

## 5. request.js 请求封装

文件：`src/utils/request.js`，导出单例 `request`（默认导出与命名导出 `export const request`）。

### 5.1 Axios 实例

```js
this.instance = axios.create({
  baseURL: config.API_BASE,   // 见「配置与环境变量」
  timeout: config.timeout,    // 30000ms
  headers: { 'Content-Type': 'application/json' }
})
```

### 5.2 请求拦截器

1. **Authorization**：读取 `localStorage.getItem('authToken')`，存在时添加请求头 `Authorization: Bearer <token>`（当前演示登录不会写入该 token，预留真实鉴权扩展）。
2. **X-User-Id（护栏 uid 上下文）**：通过 `ensureAgentUid()` 读取或生成前端 uid（格式 `u` + 时间戳 36 进制 + 随机串），保存到 `localStorage.agent_uid`；`localStorage` 不可用时退化为内存兜底 uid。若调用方已显式设置 `X-User-Id` 则不覆盖。后端 `UserContextFilter` 据此按 uid 隔离回答缓存、令牌桶和日预算账本。
3. 开发日志：打印请求方法与路径。

### 5.3 响应拦截器与业务错误

- 成功响应：`response.config.responseType === 'blob'` 时返回完整 `response`（下载需要读取 headers 中的 `Content-Disposition`）；其他情况直接返回 `response.data`（即后端 `ApiResponse`）。
- 失败响应：调用 `handleError(error)`，按 `error.response.status`（401/403/404/500 等）打印分类错误，区分网络错误（`error.request`）与配置错误，然后 `Promise.reject(error)`。
- 业务层 `success === false` 的判断由各 API 模块的 `ensureSuccess` 完成，失败时 `throw new Error(res.message)`，页面通过 `useAsyncData` 的 `error` 展示中文提示。

### 5.4 常用方法

| 方法 | 说明 |
| --- | --- |
| `get(url, params, headers)` | 查询字符串通过 `params` 传递 |
| `post(url, data, headers)` / `put` / `patch` | 请求体 JSON |
| `delete(url, params, headers)` | **DELETE 也通过 `params` 传查询参数**（如删除文档的 `title`、`version`），已修复此前 DELETE 参数丢失问题 |
| `upload(url, formData, onProgress?)` | `multipart/form-data` 上传，带 `onUploadProgress` 百分比回调 |
| `download(url, params, filename?)` | `responseType: 'blob'` 流式下载，解析 `Content-Disposition`（优先 RFC 5987，其次标准 `filename`），处理 JSON 错误返回与空文件 |
| `export(endpoint, params, filename?)` | 按 `config.export.endpoints` 映射调用 `download` |
| `cancelToken()` | 返回 `axios.CancelToken.source()` |

### 5.5 组合式封装

- `composables/useAsyncData.js`：统一管理 `data/loading/error/execute/reset`，内置 `requestId` 防竞态（旧请求晚返回不会覆盖新结果），`normalizeError` 把 HTTP/超时/网络错误转为中文文案。
- `composables/useToast.js`：`showNotification(type, title, message, duration)` 控制轻提示。

---

## 6. 配置与环境变量

### 6.1 `src/config/index.js`

```js
export default {
  // 用 ?? 而不是 ||：空字符串是合法值（生产同源 /api）
  API_BASE: import.meta.env.VITE_API_BASE ?? 'http://localhost:8088',
  export: { endpoints: { /* /api/export/basic/*、/api/export/advanced/*、/api/export/nested/* */ } },
  import: { endpoints: { /* /api/import/*、/api/import/nested/* */ } },
  chart: { endpoints: { /* /api/chart/* */ } },
  agent: { endpoints: { query: '/api/agent/query' } },
  timeout: 30000,
  download: { filenamePrefix: '导出数据', fileType: '.xlsx' }
}
```

### 6.2 环境变量

| 变量 | 文件 / 场景 | 值 | 说明 |
| --- | --- | --- | --- |
| `VITE_API_BASE` | `.env.production`（`npm run build` 自动读取） | 空字符串 | 请求走同源 `/api/...`，由 nginx 反代到 `excel-backend:8088` |
| `VITE_API_BASE` | 本地开发未配置 | 未设置 | `config.API_BASE` 回退为 `http://localhost:8088`，直连本机后端 |
| `VITE_API_BASE` | 自定义（如 `.env.development`） | `http://localhost:8088` | 可显式指定后端地址；**Vite 环境变量在构建/启动时注入，修改后需重启 dev 或重新 build** |

- 仓库根目录当前只有 `.env.production`（`VITE_API_BASE=` 为空）。如需本地覆盖，可自行新建 `.env.development.local`（不要提交敏感信息）。
- `vite.config.js` 开发服务器：`port: 8080`，`server.proxy['/api']` 指向 `http://localhost:8088`（`changeOrigin: true`）；即使 `API_BASE` 为默认的 `http://localhost:8088`，通过代理或直连均可访问后端。

### 6.3 本地存储键

| 键 | 说明 |
| --- | --- |
| `isLoggedIn` | 演示登录态（`'true'` 表示已登录），`stores/auth.js` 读写 |
| `authToken` | 预留的鉴权 token，`request.js` 请求拦截器读取后加 `Authorization: Bearer` |
| `agent_uid` | 前端用户标识，`request.js` 生成并作为 `X-User-Id` 发送；护栏页可「切换/生成新 uid」 |
| `agent_chat_conversation_id` | 多轮对话页与流式对话页共享的会话 ID |

---

## 7. 本地开发与构建

环境要求：Node.js 18+（建议）、npm；本机后端 `excel-backend` 运行在 `http://localhost:8088`。

```bash
cd E:\AI\sqlbot
npm install
npm run dev        # 开发服务器 http://localhost:8080
npm run build      # 生产构建，产物输出到 dist/
npm run preview    # 本地预览 dist
```

- 首次打开会跳转 `/login`，使用登录页提示的演示账号登录后进入 `/portal`。
- 后端依赖 Nacos / Redis / Milvus，联调前请先启动后端及其依赖；后端启动与配置见 [../excel-toolkit/README.md](../excel-toolkit/README.md)。
- 旧版 README 的 `npm run serve`、`npm run lint` 不适用于当前 Vite 工程。

---

## 8. Docker + nginx 部署

`Dockerfile` 基于 `nginx:1.27-alpine`，**不在镜像内构建前端**，而是直接拷贝宿主机已生成的 `dist/` 与 `nginx.conf`：

```dockerfile
FROM nginx:1.27-alpine
COPY dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

### 8.1 部署步骤（PowerShell）

```powershell
cd E:\AI\sqlbot
npm run build
docker build -t sqlbot-web:1.0 .
docker rm -f sqlbot-web
docker run -d --name sqlbot-web --network excel-net -p 9090:80 --restart unless-stopped sqlbot-web:1.0
docker ps --filter "name=sqlbot-web"
```

- 镜像名 `sqlbot-web:1.0`，容器名 `sqlbot-web`，宿主机 `9090` 映射容器 `80`；访问 `http://localhost:9090/portal`。
- 容器需接入 `excel-net` 网络，才能通过容器名访问 `excel-backend:8088`。
- 本仓库**没有** `docker-compose.yml`，请使用上述 `docker` 命令；`docker restart` 不会加载新镜像，更新时必须重新 `build` 并 `rm`/`run`。
- 必须先 `npm run build` 再 `docker build`；`.env.production` 中 `VITE_API_BASE=` 为空，构建产物请求同源 `/api`。

### 8.2 nginx 配置要点（`nginx.conf`）

```nginx
location / {
    try_files $uri $uri/ /index.html;      # Vue Router history 模式刷新子路由不 404
}

location /api/ {
    proxy_pass http://excel-backend:8088;  # 同网络容器名解析
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_buffering off;                   # SSE 流式/进度推送不被缓冲
    proxy_read_timeout 300s;
}
```

### 8.3 验证与排障

1. 浏览器打开 `http://localhost:9090/portal`，登录后进入各页面；任意子路由按 F5 刷新不应 404。
2. F12 → Network 确认接口请求发往 `http://localhost:9090/api/...`（同源），由 nginx 转发到 `excel-backend:8088`。
3. 页面能打开但接口 502/404：依次检查 `docker ps -a --filter "name=excel-backend"`、`docker network inspect excel-net`、`docker exec sqlbot-web nginx -t`、`docker logs --tail 100 sqlbot-web`。
4. 更完整的步骤、常见问题与端口占用排查见 [DEPLOY.md](DEPLOY.md)。

---

## 9. 页面功能与测试入口

### 9.1 Agent 页面

| 路由 | 页面功能 | 测试要点 |
| --- | --- | --- |
| `/agent/chat` | 单轮问答，展示问题与回答 | 输入问题回车/点击发送，确认 `POST /api/chat/ask` 返回答案；该接口受护栏缓存/限流/日预算影响 |
| `/agent/session` | 多轮问答，加载/清空历史，刷新后保留 `conversationId` | 连续追问确认上下文生效；刷新页面自动加载历史；清空后历史消失；`localStorage` 键 `agent_chat_conversation_id` |
| `/agent/stream` | 单轮/多轮流式对话，逐字展示，显示会话 ID | 切换「单轮流式 / 多轮流式」；观察 `meta → delta → done`，异常时 `error`；多轮结束后会话 ID 写入本地存储；可清空历史 |
| `/agent/structured` | 结构化信息抽取（单个人物 / 多个人物 / 手动 Converter） | 使用示例文本或自填文本，检查返回的 JSON 字段（姓名、年龄、爱好等） |
| `/agent/advisors` | Advisor 组合测试（安全 + 日志 + 追踪 + 记忆 + RAG） | 第一轮发起后回传 `conversationId`，第二轮自动带上以验证多轮记忆 |
| `/agent/workflow` | 手写多步骤编排：展示识别意图、执行步骤、最终回答 | 使用示例或输入同时包含时间 + Nacos 配置的问题，观察 `TIME,CONFIG` 多意图与步骤列表 |
| `/agent/workflow-graph` | Graph 编排：展示 Graph 节点执行步骤与回答 | 同上，对比手写版与 Graph 版返回的 `steps` |
| `/agent/rag` | 知识库问答：上传文档（md/markdown/txt/pdf/doc/docx）→ 文档列表（刷新/删除）→ 提问（topK 1–20）→ 回答与引用来源 | 上传后列表出现文档及切片数；同内容重复上传提示跳过；知识库外问题应无来源并返回兜底话术；删除后列表刷新且旧回答清理 |
| `/agent/rag-version` | 版本化知识库：按版本号上传、按版本筛选文档列表、按版本提问、按 title+version 删除 | 同一文档上传 `v1`/`v2` 后分别提问，确认只召回对应版本；非法版本号被拒绝；删除一个版本不影响其他版本与旧知识库；支持 PDF/Word（≤20MB） |
| `/agent/config` | 展示 Nacos `demo.app` 动态配置 | 在 Nacos 修改 `demo.app.version` / `feature-switch` 并发布，刷新页面观察动态更新 |
| `/agent/query` | 自然语言数据查询（`POST /api/agent/query`） | 后端当前未实现该接口，页面会提示 404 及调整 `config/index.js` 的说明 |
| `/agent/usage` | AI 可观测与 Token 用量：AI 调用概览、RAG 指标、场景调用分布、工具调用分布、Token 用量 | 点击刷新或等待 10 秒自动刷新；指标为后端内存累计，后端重启后清零 |
| `/agent/guard` | AI 成本与稳定性护栏：状态卡片（uid、Redis 状态、缓存/限流/预算配置、剩余令牌、今日预算已用/剩余、缓存 key 数及示例）、配置表、单轮问答缓存测试、令牌桶测试（绕过缓存） | ① 同问题连续发送两次对比 miss/hit；② 令牌桶测试自动追加 `#时间戳` 消耗令牌直至返回「请求过于频繁，请稍后再试」（注意按 IP 的 20 次/分钟内存限流）；③ 在 Nacos 调小 `app.ai.guard.daily-budget-tokens`（如 500/1000）测试预算耗尽文案；④ 点击「切换/生成新 uid」验证不同 uid 的缓存/令牌桶/预算隔离；⑤ 重启后端后刷新页面验证缓存 key 数、令牌桶剩余、当日预算已用仍保留（Redis 持久化），而 `/agent/usage` 指标清零 |

### 9.2 Excel 页面

| 路由 | 页面 | 主要验证 |
| --- | --- | --- |
| `/simpleExport` | 基础导出 | 点击各卡片下载 xlsx，检查文件可打开、格式与标题正确 |
| `/advancedExport` | 高级导出 | 合并单元格、脱敏、进度、大数据、冻结/筛选、条件格式、模板、加密等导出 |
| `/chartExport` | 图表导出 | 各图表类型与多图表导出 |
| `/nestedExport` | 嵌套导出 | 嵌套属性、扁平化、扁平化列表、条件样式、动态表头 |
| `/basicImport` | 基础导入 | 下载模板后上传，验证基本/校验/跳过空行/自定义字段/带进度导入结果 |
| `/nestedImport` | 嵌套导入 | 下载模板并上传，验证嵌套与扁平化列表解析 |
| `/imageImportExport` | 图片导入导出 | 图片导出与自动/Drawing/Base64 导入 |
| `/dictConversion` | 字典转换 | 字典导出/模板/导入/配置查看 |
| `/previewImport` | 预览导入 | 上传文件→分页预览→查看错误→确认导入/取消 |
| `/asyncImport` | 异步导入 | 提交任务、列表状态、SSE 实时进度、取消/删除/清理已完成 |
| `/newFeature` | 新功能演示 | 超链接导出、空/带示例模板下载、模板导入与跳过错误导入 |

> 登录页：`/login`，演示账号与密码写死在 `Login.vue`，页面底部有提示；仅用于本地演示，**不是真实鉴权**。

---

## 10. 关联后端仓库

| 项目 | 路径 | 说明 |
| --- | --- | --- |
| 后端仓库 | `E:\AI\excel-toolkit` | Spring Boot 3.5.16 + Spring AI 1.1.2 + Milvus + Redis + Nacos；端口 `8088` |
| 后端总 README | `../excel-toolkit/README.md` | 项目总览、技术栈、核心能力、后端目录结构、接口清单、Redis Key、Nacos 配置、部署与评测 |
| 后端学习文档 | `../excel-toolkit/LEARNING.md` | 各阶段实现与验证记录、RAG 评测基线 |
| 后端 Docker 文档 | `../excel-toolkit/DEPLOY.md` | 后端镜像构建、容器运行、JVM 诊断与回滚 |

联调关系：

- 开发环境：`npm run dev`（8080）通过 `API_BASE` 默认值 `http://localhost:8088` 或 Vite `/api` 代理访问后端。
- 生产容器：浏览器 → `sqlbot-web:9090`（nginx）→ `/api/` 反代 `http://excel-backend:8088`；前后端容器同在 `excel-net` 网络。
- 所有 Agent 接口的 `X-User-Id` 由前端 `request.js` 自动携带，对应后端 `UserContextFilter` 与护栏按 uid 隔离的缓存/令牌桶/预算账本。

---

## 11. 已知说明与限制

- **演示登录非真实鉴权**：登录校验与账号密码均在前端 `Login.vue` 中写死，登录态只存 `localStorage.isLoggedIn`；后端接口未接入鉴权，`request.js` 虽预留 `Authorization: Bearer` 读取逻辑但当前无 token 来源。
- **数据查询页后端未实现**：`POST /api/agent/query` 目前没有后端控制器，页面会给出 404 提示与配置修改指引。
- **SSE 鉴权头**：流式页面使用浏览器原生 `EventSource`，只能发 GET 且不能自定义请求头，因此流式请求不会携带 `X-User-Id` 与 `Authorization`（后端按 `anonymous` 处理；流式接口本身也不经过护栏 AOP 与预算记账）。
- **指标为后端内存统计**：用量统计页数据在后端重启后清零；缓存/令牌桶/预算/会话记忆/知识库注册表存 Redis，重启后可保留（受 TTL 约束）。
- **接口端点历史差异**：`src/config/index.js` 中个别 Excel 端点（如 `/api/export/basic/annotated`）与后端实际路径（`/only-annotated`）不一致，以页面实际调用与后端接口为准。
- **构建顺序**：Docker 镜像不会自动执行 `npm install` / `npm run build`，修改前端代码后必须重新 `npm run build`、`docker build` 并重建容器；修改 `.env.production` 后同样需要重新构建。
- **无 lint/test 脚本**：`package.json` 当前仅提供 `dev` / `build` / `preview`，页面验证以本地联调与各测试入口的手工验证为主。
