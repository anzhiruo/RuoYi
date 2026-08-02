# ============================================================
# front-ruoyi-data 前端镜像（多阶段构建）
#   构建阶段：node:22-alpine（package.json engines.node >= 22）
#   运行阶段：nginx:alpine
#
# 构建方式：
#   docker build -t ruoyi-frontend .
# ============================================================

FROM node:22-alpine AS build
WORKDIR /app

# 先安装依赖，充分利用 Docker 层缓存（.npmrc 含 legacy-peer-deps=true）
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts --no-audit --no-fund

# 复制源码并构建，产物输出到 dist/
COPY . .
RUN npm run build

# ---------------- 运行阶段 ----------------
FROM nginx:alpine

# 生产 nginx 配置：托管静态资源 + 后端 API 反向代理（同域）
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
