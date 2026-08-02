# RuoYi Docker 部署说明

## 一、文件结构

| 文件 | 说明 |
| --- | --- |
| `Dockerfile` | 后端镜像（Maven 多阶段构建，Java 17 + Spring Boot） |
| `.dockerignore` | 后端构建上下文排除清单 |
| `docker-compose.yml` | 一键编排：MySQL 8 + 后端 + 前端 nginx |
| `front-ruoyi-data/Dockerfile` | 前端镜像（Node 22 构建 + nginx 托管） |
| `front-ruoyi-data/nginx.conf` | 前端 nginx 配置（静态资源 + API 反向代理） |
| `front-ruoyi-data/.dockerignore` | 前端构建上下文排除清单 |

## 二、前置条件

- Docker Engine 20.10+ 或 Docker Desktop（自带 Compose v2）
- 宿主机空闲端口：`80`（前端）、`8080`（后端直连，可修改）
- 构建时需要联网（下载 Maven 依赖与 npm 依赖）

## 三、快速开始

```bash
docker compose up -d --build
```

- 首次启动时 MySQL 容器会自动创建 `ry` 数据库，并导入
  `sql/ry_20260319.sql` 与 `sql/quartz.sql`（仅在数据卷为空时执行一次）。
- 访问前端：<http://localhost>（默认账号 `admin` / `admin123`）
- 后端直连：<http://localhost:8080>
  - Swagger：<http://localhost:8080/swagger-ui.html>
  - Druid 监控：<http://localhost:8080/druid/>（默认账号 `ruoyi` / `123456`）

## 四、常用命令

```bash
# 查看日志
docker compose logs -f backend
docker compose logs -f frontend

# 重启 / 停止
docker compose restart
docker compose down

# 修改代码后重新构建并启动
docker compose up -d --build

# 彻底重置（会删除数据库和上传文件，慎用）
docker compose down -v
```

## 五、数据持久化

- `mysql-data`：MySQL 数据目录（`/var/lib/mysql`）
- `ruoyi-upload`：后端上传文件目录（`/home/ruoyi/uploadPath`，即 `ruoyi.profile`）

两个均为命名卷，`docker compose down` 不会删除数据；`down -v` 才会删除。

## 六、自定义配置

### 修改数据库账号密码

同步修改 `docker-compose.yml` 中：

```yaml
MYSQL_ROOT_PASSWORD: "新密码"
MYSQL_PASSWORD: "新密码"           # ruoyi 用户密码
SPRING_DATASOURCE_DRUID_MASTER_PASSWORD: "新密码"   # 后端数据源密码
```

> 注意：如果 `mysql-data` 卷已初始化过，修改 `MYSQL_*` 不会自动生效，
> 需要 `docker compose down -v` 后重建，或手动执行 `ALTER USER`。

### 修改端口

```yaml
frontend:
  ports:
    - "8088:80"     # 前端改为 8088
backend:
  ports:
    - "9090:80"     # 后端直连改为 9090
```

### 前端新增 /system 下的 SPA 页面

在 `front-ruoyi-data/nginx.conf` 的 /system 正则中追加页面名，例如新增
`/system/config` 页面：

```nginx
location ~ ^/system(/(user|role|menu|dept|dict|post|config)(/(type|data))?)?/?$ {
    try_files $uri /index.html;
}
```

## 七、常见问题

- **后端一直重启 / 启动失败**：先看日志
  `docker compose logs -f backend`，常见原因是数据库连接失败（检查密码、等待 MySQL 初始化完成）。
- **前端页面能打开但接口 502**：确认 `backend` 服务健康（`docker compose ps`），
  并检查 `nginx.conf` 中代理目标为 `http://backend:80`。
- **登录提示密码错误**：确认 SQL 初始化成功（`docker compose logs mysql`），
  默认管理员账号 `admin`，初始密码 `admin123`。
- **上传/下载文件失败**：检查 `ruoyi-upload` 卷权限，以及 `RUOYI_PROFILE`
  是否与容器内路径一致。

## 八、注意事项

- 本项目（RuoYi 单机版 4.8.3）后端未使用 Redis，因此编排里没有 Redis 服务；
  后续若需要可自行添加。
- 前端生产构建采用同域调用后端（`baseURL` 为空），因此 nginx 按路径将
  API 请求代理到 `backend:80`；直接访问 `8080` 端口看到的是 RuoYi 自带的
  服务端渲染页面，React 管理端由 nginx（80 端口）提供。
- 若服务器已有其他程序占用 80/8080 端口，请先按“自定义配置”修改端口。
