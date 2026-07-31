# RobbyData 管理系统

基于 **RuoYi v4.8.3** 的前后端分离管理系统。

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 19 + Umi Max 4 + Ant Design Pro v6 + TypeScript |
| **后端** | Spring Boot 3 + Apache Shiro + MyBatis + MySQL |
| **安全** | Shiro Session/Cookie 鉴权 + RBAC 权限码体系 (`module:entity:action`) |

## 项目结构

```
├── front-robby-data/   # React 前端（Vite/UMI 构建）
├── ruoyi-admin/        # Spring Boot 入口 + Controller 层
├── ruoyi-framework/    # 安全配置、AOP、Druid 多数据源
├── ruoyi-system/       # 系统管理业务（用户/角色/菜单/部门等）
├── ruoyi-common/       # 通用实体、工具类、注解、异常
├── ruoyi-quartz/       # 定时任务模块
├── ruoyi-generator/    # 代码生成器模块
└── sql/                # 数据库初始化脚本
```

## 快速开始

1. **初始化数据库**：执行 `sql/ry_20260319.sql`
2. **启动后端**：`cd ruoyi-admin && mvn spring-boot:run`（默认端口 80）
3. **启动前端**：`cd front-robby-data && npm run dev`（端口 8000，自动代理到后端）

详细架构说明见 [CODEBUDDY.md](./CODEBUDDY.md)。
