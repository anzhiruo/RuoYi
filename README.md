# RuoYiData 管理系统

基于 **RuoYi v4.8.3** 的前后端分离管理系统，代码仓库同时作为脚手架代码维护，可直接基于本项目二次开发。

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 19 + Umi Max 4 + Ant Design Pro v6 + TypeScript |
| **后端** | Spring Boot 4.0.6 + Apache Shiro + MyBatis + MySQL 8 |
| **安全** | Shiro Session/Cookie 鉴权 + RBAC 权限码体系（`module:entity:action`） |
| **部署** | Docker Compose（MySQL 8 + 后端镜像），无需 Redis |

## 项目结构

```
├── front-ruoyi-data/   # React 前端（Umi Max 4 / Ant Design Pro v6，端口 8000）
├── ruoyi-admin/        # Spring Boot 入口 + Controller 层（端口 80）
├── ruoyi-framework/    # 安全配置、AOP、Druid 数据源
├── ruoyi-system/       # 系统管理业务（用户/角色/菜单/部门等）
├── ruoyi-common/       # 通用实体、工具类、注解、异常
├── ruoyi-quartz/       # 定时任务模块
├── sql/                # 数据库初始化脚本（ry_20260319.sql、quartz.sql）
├── docker-compose.yml  # Docker 编排（mysql + backend）
├── Dockerfile          # 后端多阶段构建镜像
└── rebuild-backend.bat # 仅重建后端容器，不动数据库
```

## 快速开始

### 方式一：Docker 部署后端（推荐）

```bash
# 1. 构建并启动后端（首次会自动初始化数据库，见下方说明）
docker compose up -d --build

# 2. 启动前端开发服务器（代理 /dev-api → http://localhost:80）
cd front-ruoyi-data && npm run dev
```

- 后端 API：http://localhost:80（Swagger / Druid / 接口）
- 前端页面：http://localhost:8000

### 方式二：本地手动启动

```bash
# 1. 初始化数据库：执行 sql/ry_20260319.sql 与 sql/quartz.sql
# 2. 启动后端（需本机 MySQL，端口 80）
cd ruoyi-admin && mvn spring-boot:run
# 3. 启动前端（端口 8000，自动代理到后端）
cd front-ruoyi-data && npm run dev
```

## Docker 部署说明

- **数据库自动初始化**：MySQL 容器首次启动（数据卷为空）时自动导入 `sql/` 下的脚本；数据保存在命名卷 `ruoyi_mysql-data`，之后重启/重建不会重置。
- **只重建后端代码**：本地改完后端代码后运行 `rebuild-backend.bat`（等价于 `docker compose up -d --build backend`），MySQL 数据卷不受影响。
- **危险命令**：以下操作会清空数据库，请勿在常规验证时使用——`docker compose down -v`、`docker volume rm ruoyi_mysql-data`、`docker system prune --volumes`。

## 常用命令

| 操作 | 命令 |
|------|------|
| 启动全部服务 | `docker compose up -d --build` |
| 仅重建后端 | `rebuild-backend.bat` 或 `docker compose up -d --build backend` |
| 查看后端日志 | `docker logs -f ruoyi-backend` |
| 停止服务 | `docker compose stop` |
| 前端测试 | `cd front-ruoyi-data && npm test` |
| 前端类型检查 | `cd front-ruoyi-data && npm run tsc` |

## 文档

- 详细架构说明见 [CODEBUDDY.md](./CODEBUDDY.md)
- 前端开发计划见 [docs/plans/frontend-gap-plan.md](./docs/plans/frontend-gap-plan.md)
