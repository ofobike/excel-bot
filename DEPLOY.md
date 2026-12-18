# sqlbot 前端本地 Docker 部署说明

本文档记录如何把本项目（Vue 3 + Vite 前端）重新构建，并更新到本机 Docker 的 nginx 容器 `sqlbot-web`。
按“环境事实 → 完整命令流程 → 原理解释 → 常见问题 → 关于 docker-compose”的顺序阅读即可直接照做。

---

## 1. 环境事实

| 项目 | 值 |
| --- | --- |
| 前端容器名 | `sqlbot-web` |
| 前端镜像 | `sqlbot-web:1.0`（基础镜像 `nginx:1.27-alpine`） |
| 宿主机端口 → 容器端口 | `9090` → `80` |
| Docker 网络 | `excel-net` |
| 后端容器名 | `excel-backend`（镜像 `excel-toolkit:1.0`，容器内端口 `8088`） |
| Nacos 容器名 | `nacos` |
| 访问地址 | <http://localhost:9090/portal> |
| 登录账号 | `admin` / `password` |
| 项目根目录 | `E:\AI\sqlbot` |

补充说明：

- 前端是纯静态站点，由 `sqlbot-web` 容器里的 nginx 托管 `dist` 目录，并负责把 `/api/` 反向代理到后端容器 `excel-backend:8088`。
- 后端与前端都在同一个 Docker 网络 `excel-net` 中，nginx 通过容器名 `excel-backend` 解析后端地址。
- **本仓库根目录没有 `docker-compose.yml`**，因此不能用 `docker compose up` / `docker-compose up`，全部使用 `docker` 命令操作（详见第 5 节）。

---

## 2. 完整命令流程

> 以下命令均在 **PowerShell** 中执行；如果使用 cmd，第一步请改为 `cd /d E:\AI\sqlbot`，其余 `docker` 命令相同。

### 第 1 步：进入项目根目录

```powershell
cd E:\AI\sqlbot
```

**含义**：切换到前端项目根目录。后面的 `npm run build`、`docker build` 依赖当前目录下的 `package.json`、`Dockerfile`、`dist`，所以必须先进入这里。

确认所在目录正确（应能看到 `Dockerfile`、`nginx.conf`、`package.json`）：

```powershell
Get-ChildItem Dockerfile, nginx.conf, package.json
```

### 第 2 步：安装依赖（可跳过）

```powershell
npm install
```

**含义**：按 `package.json` / `package-lock.json` 安装项目依赖到 `node_modules`。

**什么时候可以跳过**：

- 本机已经执行过 `npm install`，`node_modules` 目录存在；
- 并且没有改动过 `package.json` / `package-lock.json`。

如果不确定，或者第一次拉取代码、改了依赖，就执行一次。`node_modules` 不会被复制进镜像（`.dockerignore` 已排除），它只用于第 3 步的构建。

### 第 3 步：构建前端静态文件

```powershell
npm run build
```

**含义**：执行 Vite 生产构建（`vite build`），把 `src` 编译打包到根目录的 `dist/`。
构建时 Vite 会自动读取 `.env.production`，其中 `VITE_API_BASE=` 为空，因此打包出的前端请求走同源 `/api`（原理见第 3 节）。

看到类似 `built in x.xxs` 且没有报错即成功。**每次改了前端代码，都要重新执行这一步。**

### 第 4 步：检查 dist 产物

```powershell
Get-ChildItem dist
Get-ChildItem dist\assets
```

**含义**：确认 `dist` 已生成且是最新产物。正常情况下应能看到：

- `dist\index.html`
- `dist\assets\` 目录，里面有带哈希的 `.js`、`.css` 等文件（每次重新构建文件名哈希会变化）。

也可以通过修改时间判断是否刚构建过：

```powershell
(Get-Item dist\index.html).LastWriteTime
```

如果 `dist` 不存在、为空或时间不对，不要继续 `docker build`，先回到第 3 步重新构建。

### 第 5 步：构建前端镜像

```powershell
docker build -t sqlbot-web:1.0 .
```

**含义**：以当前目录（命令末尾的 `.`）为构建上下文，按 `Dockerfile` 构建镜像并打标签 `sqlbot-web:1.0`。
`Dockerfile` 会执行 `COPY dist /usr/share/nginx/html`，把**宿主机上已构建好的** `dist` 直接复制进镜像，并复制 `nginx.conf` 作为站点配置。因此必须在 `npm run build` 之后再执行本步。
重复执行会用新内容覆盖同名标签 `sqlbot-web:1.0`。

### 第 6 步：查看旧容器

```powershell
docker ps -a --filter "name=sqlbot-web"
```

**含义**：列出名字包含 `sqlbot-web` 的容器（包括已停止的），确认当前是否有旧容器、它使用的镜像和端口映射。
如果提示找不到 Docker 守护进程，请先确认 Docker Desktop 已启动。

### 第 7 步：删除旧容器

```powershell
docker rm -f sqlbot-web
```

**含义**：强制停止并删除名为 `sqlbot-web` 的旧容器，腾出容器名和 `9090` 端口。
**注意**：只删容器，不删镜像。第 5 步已经用新镜像覆盖了 `sqlbot-web:1.0`，但旧容器仍在运行旧镜像，必须删除并重建容器才会生效（`docker restart sqlbot-web` 不会加载新镜像）。
如果第 6 步确认本来就没有旧容器，可跳过本步；若提示 `No such container` 也说明无需删除。

### 第 8 步：启动新容器

```powershell
docker run -d --name sqlbot-web --network excel-net -p 9090:80 --restart unless-stopped sqlbot-web:1.0
```

**含义**：用新镜像创建并后台启动容器，各参数含义：

| 参数 | 含义 |
| --- | --- |
| `-d` | 后台（detached）运行 |
| `--name sqlbot-web` | 容器命名为 `sqlbot-web` |
| `--network excel-net` | 接入 `excel-net` 网络，才能通过容器名访问 `excel-backend:8088` |
| `-p 9090:80` | 宿主机 `9090` 端口映射到容器 nginx 的 `80` 端口 |
| `--restart unless-stopped` | 除非手动停止，否则容器退出或 Docker 重启后自动拉起 |
| `sqlbot-web:1.0` | 使用的镜像 |

命令成功后会输出一串容器 ID。

### 第 9 步：查看容器状态

```powershell
docker ps --filter "name=sqlbot-web"
```

**含义**：确认 `sqlbot-web` 处于 `Up` 状态，且端口映射显示 `0.0.0.0:9090->80/tcp`。若状态是 `Restarting` 或看不到容器，用第 10 步看日志排查。

可选：确认容器确实在 `excel-net` 网络中：

```powershell
docker inspect -f "{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}" sqlbot-web
```

预期输出包含 `excel-net`。

### 第 10 步：查看日志

```powershell
docker logs --tail 100 sqlbot-web
```

**含义**：查看容器最近 100 行日志，确认 nginx 正常启动、没有配置报错。

```powershell
docker logs -f sqlbot-web
```

**含义**：实时跟踪日志（排查 `/api` 代理问题时很有用）。按 `Ctrl + C` 退出跟踪，**不会**停止容器。

如果 nginx 启动异常，可进入容器校验配置：

```powershell
docker exec sqlbot-web nginx -t
```

### 第 11 步：浏览器验证

1. 打开 <http://localhost:9090/portal>，应能看到入口页；使用账号 `admin`、密码 `password` 登录。
2. 按 `Ctrl + F5` 强制刷新，确认加载的是新版本页面（或新加的路由）。
3. 打开浏览器开发者工具（F12）→ Network：接口请求应发往 `http://localhost:9090/api/...`（同源），由 nginx 反代到后端，而不是直连 `localhost:8088`。
4. 在任意子路由页面按 F5 刷新，不应出现 404（由 nginx 的 `try_files` 兜底到 `index.html`）。
5. 如页面功能涉及后端，确认后端容器 `excel-backend` 正常运行；需要时查看日志：`docker logs --tail 100 excel-backend`。

### 常用命令速查（从第 3 步开始的完整更新流程）

```powershell
cd E:\AI\sqlbot
npm run build
Get-ChildItem dist
docker build -t sqlbot-web:1.0 .
docker rm -f sqlbot-web
docker run -d --name sqlbot-web --network excel-net -p 9090:80 --restart unless-stopped sqlbot-web:1.0
docker ps --filter "name=sqlbot-web"
docker logs --tail 100 sqlbot-web
```

> 逐条执行时请对照上面的步骤说明；如果 `docker rm -f` 提示容器不存在，直接继续 `docker run` 即可。

---

## 3. 原理解释

### 3.1 为什么必须先 `npm run build` 再 `docker build`

`Dockerfile` 内容如下（核心两行）：

```dockerfile
FROM nginx:1.27-alpine
COPY dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

镜像构建过程**不会**在容器里执行 `npm install` 或 `npm run build`，而是直接把宿主机当前目录下的 `dist/` 复制进镜像的 nginx 站点目录 `/usr/share/nginx/html`。
所以：

- `dist` 是构建镜像的“原材料”，顺序必须是：`npm run build` → 确认 `dist` 更新 → `docker build`；
- 只改源码不重新构建，`docker build` 复制进去的还是旧 `dist`；
- 只 `npm run build` 不重新 `docker build` / 不重建容器，线上（容器内）访问到的也还是旧文件；
- `.dockerignore` 排除了 `node_modules`、`.git`、`.vscode`，构建上下文很小，镜像里只有静态文件和 nginx 配置。

### 3.2 为什么 `.env.production` 里 `VITE_API_BASE` 要留空

`.env.production` 内容：

```dotenv
VITE_API_BASE=
```

- Vite 的 `VITE_*` 变量是在**构建时**注入到前端代码里的，修改后必须重新 `npm run build` 才会生效。
- `VITE_API_BASE` 为空时，前端 axios 的请求基地址为空，接口请求走**同源** `/api/...`，也就是请求 `http://localhost:9090/api/...`，由 nginx 转发给后端。
- 如果把它改成 `http://localhost:8088`，请求会从浏览器直连 `localhost:8088`，那是本机开发（`npm run dev`）时用的方式；在 Docker 部署下会带来跨域、端口不一致等问题，因此生产构建保持留空。

### 3.3 nginx 如何把接口转发到后端

`nginx.conf` 中：

```nginx
location /api/ {
    proxy_pass http://excel-backend:8088;
    ...
    proxy_buffering off;          # SSE 进度推送不被 nginx 缓冲
    proxy_read_timeout 300s;
}
```

- 浏览器请求 `http://localhost:9090/api/xxx` → 进入 nginx 的 `/api/` location → 反代到 `http://excel-backend:8088/api/xxx`。
- 这里写的是**后端容器名 + 容器内端口**，不是宿主机 IP/端口。Docker 内置 DNS 只在同一自定义网络内解析容器名，因此 `sqlbot-web` 必须和 `excel-backend` 同处 `excel-net` 网络（`docker run --network excel-net`）。
- 后端容器内部的端口是 `8088`；宿主机是否映射后端端口不影响这里的代理。
- 关闭 `proxy_buffering`、放宽 `proxy_read_timeout` 是为了支持后端向前的 SSE 流式进度推送。

### 3.4 为什么刷新子路由不 404

`nginx.conf` 中：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

前端使用 Vue Router 的 history 模式，像 `/portal`、`/portal/xxx` 这类路径在服务器上并没有对应的物理文件。`try_files` 会依次尝试：

1. `$uri`：是否存在同名静态文件；
2. `$uri/`：是否存在同名目录；
3. 都不存在则回退到 `/index.html`，由前端路由接管。

这样直接访问或刷新任意子路由都不会出现 nginx 404。

---

## 4. 常见问题

### 4.1 改了代码 / 新页面未生效

按以下顺序逐项排查：

1. **浏览器缓存**：按 `Ctrl + F5` 强制刷新，或在开发者工具 Network 勾选 “Disable cache”；可对比 `dist\index.html` 中引用的 `assets/index-xxxx.js` 哈希与容器内文件是否一致。
2. **忘记重新构建前端**：确认执行过 `npm run build`，且 `dist\index.html` 的修改时间是最新的（`(Get-Item dist\index.html).LastWriteTime`）。
3. **忘记重建镜像**：只 `npm run build` 不够，需要 `docker build -t sqlbot-web:1.0 .`。
4. **只重启了旧容器**：`docker restart sqlbot-web` 不会换镜像；必须先 `docker rm -f sqlbot-web`，再执行第 8 步的 `docker run`。
5. **端口被别的容器占用导致新容器没起来**：用 `docker ps -a` 确认 `sqlbot-web` 是否在运行、是否是刚创建的那个容器，必要时看 `docker logs sqlbot-web`。
6. **确认容器里的文件**：

   ```powershell
   docker exec sqlbot-web ls -l /usr/share/nginx/html
   docker exec sqlbot-web ls -l /usr/share/nginx/html/assets
   ```

   对比文件名/时间是否和宿主机 `dist` 一致。若不一致，说明镜像没重建或容器没重建。

### 4.2 端口 9090 被占用

`docker run` 报错类似 `Bind for 0.0.0.0:9090 failed: port is already allocated` 或 `Ports are not available`。

排查占用：

```powershell
Get-NetTCPConnection -LocalPort 9090 -ErrorAction SilentlyContinue
# 或
netstat -ano | findstr :9090
docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

处理方式：

- 释放占用 9090 的进程/旧容器（常见是旧的 `sqlbot-web` 没删干净，执行 `docker rm -f sqlbot-web` 即可）；
- 或临时改用其他宿主机端口，例如 `-p 9091:80`，然后访问 `http://localhost:9091/portal`（注意此时要同步修改访问地址）。

### 4.3 容器名冲突

`docker run` 报错 `The container name "/sqlbot-web" is already in use`。

原因：已存在同名容器（可能是停止状态，`docker ps` 看不到但 `docker ps -a` 能看到）。处理：

```powershell
docker rm -f sqlbot-web
```

然后重新执行 `docker run`。除非有明确需要，不要随意改容器名，因为文档、习惯命令和运维脚本都按 `sqlbot-web` 操作。

### 4.4 页面能打开，但接口报 502 / 404 / 请求失败（后端代理排查）

从外到内逐步检查：

1. **确认后端容器存在且运行**：

   ```powershell
   docker ps -a --filter "name=excel-backend"
   ```

   若未运行，先启动后端容器 `excel-backend`。

2. **确认前后端在同一网络**：

   ```powershell
   docker network inspect excel-net --format "{{range .Containers}}{{.Name}} {{end}}"
   ```

   输出中应同时包含 `sqlbot-web` 和 `excel-backend`。缺少 `sqlbot-web` 说明启动时漏了 `--network excel-net`，需 `docker rm -f sqlbot-web` 后按第 8 步重新启动。

3. **从 nginx 容器内测试能否连到后端容器名和端口**：

   ```powershell
   docker exec sqlbot-web wget -qO- http://excel-backend:8088/ 2>&1
   # 如果 nginx 镜像里没有 curl，可用 wget；也可以看具体接口
   ```

   若报 `bad address 'excel-backend'` 或连接失败，说明不在同一网络，或后端容器名/端口不是 `excel-backend:8088`。

4. **看 nginx 日志里的具体报错**：

   ```powershell
   docker logs --tail 100 sqlbot-web
   ```

   常见错误：

   - `host not found in upstream "excel-backend"`：启动 nginx 时无法解析后端容器名，检查网络和后端容器名；
   - `connect() failed (111: Connection refused)`：网络通了但后端 `8088` 端口没监听或后端容器未正常启动，去看 `docker logs --tail 100 excel-backend`；
   - `504 Gateway Time-out`：后端处理超过 `proxy_read_timeout 300s` 或卡住。

5. **确认前端请求确实走同源 `/api`**：浏览器 F12 → Network 看请求 URL 是否为 `http://localhost:9090/api/...`。如果请求直接发到 `http://localhost:8088/...` 或其它地址，检查 `.env.production` 中 `VITE_API_BASE` 是否为空，并重新执行 `npm run build` → `docker build` → 重建容器。

6. **后端依赖检查**：如果后端依赖 Nacos 注册/配置，确认 `nacos` 容器正常运行（`docker ps --filter "name=nacos"`），并查看后端日志里是否有连接 Nacos 失败的报错。

7. **检查 nginx 配置语法**：

   ```powershell
   docker exec sqlbot-web nginx -t
   ```

### 4.5 `docker build` 报 `dist` 不存在或内容为空

通常是跳过了 `npm run build`，或当前目录不是 `E:\AI\sqlbot`。先 `cd E:\AI\sqlbot`，执行 `npm run build`，确认 `dist\index.html` 存在后再 `docker build`。

---

## 5. 关于 docker-compose

本仓库**没有** `docker-compose.yml`（也没有 `compose.yaml`），所以：

- 不要执行 `docker compose up -d` / `docker-compose up -d`，这些命令在本项目根目录会因为找不到编排文件而失败；
- 前端容器统一用本文第 2 节的 `docker build` / `docker rm` / `docker run` 命令手动更新；
- 后端 `excel-backend`、Nacos `nacos` 以及 `excel-net` 网络由各自的方式维护，本仓库只负责构建和更新前端容器 `sqlbot-web`；
- 如果 `docker run` 提示 `network excel-net not found`，说明 `excel-net` 网络尚未创建（正常情况下后端已在使用它），可先确认 `docker network ls --filter name=excel-net`，确实不存在时再执行 `docker network create excel-net`，然后重新运行 `docker run`。

---

## 6. 相关文件

| 文件 | 作用 |
| --- | --- |
| `Dockerfile` | 基于 `nginx:1.27-alpine`，复制 `dist` 与 `nginx.conf` 生成前端镜像 |
| `nginx.conf` | 托管静态站点、history 路由回退、把 `/api/` 反代到 `excel-backend:8088` |
| `.env.production` | 生产构建环境变量，`VITE_API_BASE=` 为空，使接口走同源 `/api` |
| `.dockerignore` | 构建上下文排除 `node_modules`、`.git`、`.vscode` |
| `package.json` | 提供 `npm run build`（`vite build`）等脚本 |
