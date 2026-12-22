$ErrorActionPreference = "Stop"

Set-Location "E:\AI\sqlbot"

Write-Host "=== 1. 构建前端静态文件 (npm run build) ===" -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Error "npm run build 失败，已终止部署"
    exit 1
}

Write-Host "=== 2. 构建前端镜像 (docker build) ===" -ForegroundColor Cyan
docker build -t sqlbot-web:1.0 .
if ($LASTEXITCODE -ne 0) {
    Write-Error "docker build 失败，已终止部署"
    exit 1
}

Write-Host "=== 3. 删除旧容器 (docker rm -f sqlbot-web) ===" -ForegroundColor Cyan
$ErrorActionPreference = "Continue"
docker rm -f sqlbot-web 2>$null
$ErrorActionPreference = "Stop"

Write-Host "=== 4. 启动新容器 (docker run) ===" -ForegroundColor Cyan
docker run -d --name sqlbot-web --network excel-net -p 9090:80 --restart unless-stopped sqlbot-web:1.0
if ($LASTEXITCODE -ne 0) {
    Write-Error "docker run 失败"
    exit 1
}

Write-Host "=== 5. 查看容器状态与日志 ===" -ForegroundColor Cyan
docker ps --filter "name=sqlbot-web"
docker logs --tail 100 sqlbot-web

Write-Host "=== 部署完成，访问地址: http://localhost:9090/portal ===" -ForegroundColor Green
