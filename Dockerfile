# 前端镜像：nginx 直接托管静态文件（dist 由宿主机 npm run build 产出）
# 构建前先在宿主机执行：cd E:\AI\sqlbot && npm run build
# （.env.production 里已把 VITE_API_BASE 置空 → 请求走同源 /api，由 nginx 反代到 excel-backend:8088）
FROM nginx:1.27-alpine
COPY dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
