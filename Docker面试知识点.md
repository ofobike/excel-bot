# Docker 面试高频知识点整理

## 1. 基础概念

### 1.1 镜像（Image）与容器（Container）的区别
- **镜像（Image）**：只读的静态模板，包含运行程序所需的代码、依赖、运行时环境（类比 Java 中的 **Class 类**）。
- **容器（Container）**：镜像运行起来的动态实例，拥有独立的文件系统可写层和进程空间（类比 Java 中 `new` 出来的 **Object 对象**）。
- **仓库（Repository）**：集中存放镜像的地方（如 Docker Hub、阿里云镜像仓库、Harbor 私有仓库）。

### 1.2 为什么 Docker 比虚拟机（VM）更轻量？
- **虚拟机**：虚拟化整套硬件，每个 VM 都需要运行一个完整的 Guest OS（操作系统），占用内存大、启动慢（分钟级）。
- **Docker 容器**：直接共享宿主机操作系统的内核（Kernel），只隔离进程、网络和文件系统（基于 Linux 的 **Namespace** 做资源隔离，**Cgroups** 做资源限制），因此体积小（MB 级）、启动快（秒级）。

---

## 2. Dockerfile 核心指令与高频对比

### 2.1 常用指令
- `FROM`：指定基础镜像（必须在第一行）。
- `WORKDIR`：设置容器内的工作目录（相当于 `cd`）。
- `COPY` / `ADD`：复制宿主机文件到容器内。
- `RUN`：在**构建镜像时**执行的命令。
- `ENV`：设置环境变量。
- `EXPOSE`：声明容器监听端口（仅作文档说明，实际映射靠 `docker run -p`）。
- `CMD` / `ENTRYPOINT`：在**容器启动时**执行的命令。

### 2.2 高频面试对比题
1. **`COPY` vs `ADD`**：
   - `COPY` 只做纯文件/目录复制，语义清晰，日常推荐优先使用。
   - `ADD` 除了复制外，还支持自动解压 `.tar.gz` 等压缩包以及从远程 URL 下载文件。
2. **`RUN` vs `CMD` vs `ENTRYPOINT`**：
   - `RUN` 在 `docker build` **构建镜像时**执行（如 `npm run build`、`apt-get install`），会生成新的镜像层。
   - `CMD` 和 `ENTRYPOINT` 在 `docker run` **启动容器时**执行。
   - `CMD` 指定的命令可以被 `docker run` 末尾传参直接覆盖；`ENTRYPOINT` 不容易被覆盖（传参会追加给它），适合固定启动入口。

### 2.3 如何减小 Docker 镜像体积？（高频必问）
1. **使用轻量级基础镜像**：如 `alpine` 版本（`nginx:1.27-alpine`、`node:20-alpine`）。
2. **多阶段构建（Multi-stage Build）**：第一阶段用大镜像（如 `node` / `maven`）编译打包；第二阶段换轻量镜像（如 `nginx:alpine` / `jre`）只把编译产物（`dist/` 或 `.jar`）拷进去，丢掉源码和编译工具。
3. **配置 `.dockerignore`**：排除 `node_modules`、`.git`、日志等无关文件，减小构建上下文。
4. **合并 `RUN` 指令并清理缓存**：减少镜像层数（Layer）。

---

## 3. 数据持久化（Volume）

### 3.1 为什么需要 Volume？
容器默认的文件系统在容器被删除（`docker rm`）后会一起销毁。数据库（MySQL、Redis）、日志、上传文件等需要持久化的数据必须挂载到宿主机。

### 3.2 常见挂载方式
- **Bind Mount（绑定挂载）**：`docker run -v /宿主机路径:/容器路径`，直接映射宿主机指定目录（适合配置文件、日志）。
- **Volume（数据卷）**：由 Docker 统一管理的目录（如 `docker volume create`），与宿主机路径解耦，适合数据库存储。

---

## 4. Docker 网络模式

1. **`bridge`（默认桥接模式）**：
   - 每个容器分配独立虚拟网卡和内网 IP。
   - **自定义 bridge 网络**（如 `--network excel-net`）支持 Docker 内置 DNS，**同一网络下的容器可以直接通过容器名互相访问**（如 `http://excel-backend:8088`）。
2. **`host`（宿主机模式）**：
   - 容器直接共享宿主机网络，没有端口映射开销，性能最好，但容易端口冲突。
3. **`none`**：关闭容器网络，仅保留回环地址。

---

## 5. Docker Compose

- **作用**：通过一个 `docker-compose.yml` 文件定义并编排多个关联容器（如前端 Nginx + 后端 Spring Boot + MySQL + Redis），实现一键拉起整套服务。
- **常用命令**：
  - `docker compose up -d --build`：重新构建并后台启动所有服务
  - `docker compose down`：停止并移除容器和默认网络
  - `docker compose logs -f`：查看编排服务日志

---

## 6. 线上排查与常用命令

| 场景 | 命令 |
| :--- | :--- |
| 查看容器状态 | `docker ps -a` |
| 查看容器实时日志 | `docker logs -f --tail 100 容器名` |
| 进入容器内部排查 | `docker exec -it 容器名 sh`（或 `bash`） |
| 查看容器资源占用（CPU/内存） | `docker stats` |
| 查看容器详情/IP/网络 | `docker inspect 容器名` |
| 宿主机与容器互传文件 | `docker cp 宿主机路径 容器名:容器路径` |
| 清理无用悬空镜像 | `docker image prune -f` |

---

## 7. 面试高频对比题速记（直接背）

### 7.1 `COPY` vs `ADD` 有什么区别？
- **`COPY`**：只做**纯本地文件/目录复制**，功能单一、语义清晰。**日常 99% 场景优先用 `COPY`**。
- **`ADD`**：除了复制本地文件外，还额外支持两个功能：
  1. 自动解压本地压缩包（如 `.tar.gz`、`tar.bz2`）；
  2. 支持从远程 URL 下载文件（但不推荐，容易增加镜像体积且无法清理缓存）。
- **面试一句话总结**：“`COPY` 只管复制，`ADD` 还能自动解压和下载；平时为了镜像可控，官方推荐优先用 `COPY`。”

### 7.2 `RUN` vs `CMD` vs `ENTRYPOINT` 有什么区别？
- **执行时机不同**：
  - `RUN`：在 **`docker build` 构建镜像时**执行（如 `npm run build`、`apt-get install`），每条 `RUN` 都会生成一层新镜像。
  - `CMD` 和 `ENTRYPOINT`：在 **`docker run` 启动容器时**执行，决定容器启动后跑什么进程。
- **`CMD` vs `ENTRYPOINT`（覆盖行为不同）**：
  - `CMD`：提供容器的**默认启动命令**，在 `docker run 镜像名 新命令` 时**会被直接覆盖**。
  - `ENTRYPOINT`：固定容器的**主入口程序**，在 `docker run` 后面传参时**不会被覆盖**，而是把参数**追加**到 `ENTRYPOINT` 后面（常用来和 `CMD` 配合：`ENTRYPOINT` 写固定程序，`CMD` 写默认参数）。
- **面试一句话总结**：“`RUN` 是构建镜像时跑的，`CMD` 和 `ENTRYPOINT` 是启动容器时跑的；`CMD` 容易被 `docker run` 传参覆盖，而 `ENTRYPOINT` 用来固定入口，传参会追加在它后面。”

---

## 8. 内网隔离环境 Docker 离线部署（`docker save` + `docker load`）

### 8.1 有网环境（本地电脑）：构建并导出镜像包
```powershell
cd E:\AI\sqlbot
npm run build
docker build -t sqlbot-web:1.0 .
docker save -o sqlbot-web-1.0.tar sqlbot-web:1.0
```
> 说明：`docker save` 会把基础镜像（如 `nginx:1.27-alpine`）和前端静态产物一起打包进 `.tar` 文件，线上无需联网。

### 8.2 传输文件到内网服务器
通过堡垒机、SFTP 或 `scp` 将 `sqlbot-web-1.0.tar` 上传到内网服务器（如 `/opt/deploy/`）。

### 8.3 内网服务器：导入镜像并更新容器
```bash
# 导入离线镜像
docker load -i /opt/deploy/sqlbot-web-1.0.tar

# 停掉并删除旧容器（首次部署可跳过）
docker rm -f sqlbot-web

# 启动新容器
docker run -d --name sqlbot-web --network excel-net -p 9090:80 --restart unless-stopped sqlbot-web:1.0

# 验证状态
docker ps --filter "name=sqlbot-web"
```

### 8.4 注意事项
- **CPU 架构一致**：如果本地是 x86_64，而内网服务器是 ARM64（如鲲鹏/飞腾），打包时需加 `--platform linux/amd64` 或 `linux/arm64` 指定目标架构。
- **清理临时包**：`docker load` 成功后，内网服务器上的 `.tar` 文件可及时删除以释放磁盘空间。
