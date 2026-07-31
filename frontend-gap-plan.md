# 独立前端功能补齐计划

> 目标：基于后端 Thymeleaf 模板，将独立前端功能覆盖率提升至 **99%**
> 
> 排除项：实例演示模块（58个Demo页面）属于演示用途，不做迁移。

---

## 进度总览

| 优先级 | 模块数 | 预估工作量 | 状态 |
|--------|--------|-----------|------|
| P0 核心业务 | 4 个模块 + 2 个增强 | 5-7 天 | ⏳ 待开始 |
| P1 监控运维 | 5 个模块 | 3-4 天 | ⏳ 待开始 |
| P2 功能增强 | 4 个子功能 | 1-2 天 | ⏳ 待开始 |
| P3 体验扩展 | 4 个功能 | 1-2 天 | ⏳ 待开始 |
| **合计** | **约 17 项** | **10-15 天** | — |

---

## P0 — 核心业务（系统管理补全）

### P0-1：参数配置 `system/config`

**当前状态**：完全缺失（无路由、无页面、无服务层）

**后端 API 参考**：`SysConfigController.java`

```
POST /system/config/list          — 分页列表
GET  /system/config/{configId}    — 查看详情
POST /system/config/add            — 新增
POST /system/config/edit           — 编辑
POST /system/config/remove         — 删除
POST /system/config/export         — 导出
POST /system/config/refreshCache   — 刷新缓存
```

**前端实现任务**：

- [ ] 创建 `src/services/robbydata/system/config.ts` — API 服务层
  - 定义 `SysConfig` 类型接口
  - 实现 `listConfig` / `getConfig` / `addConfig` / `updateConfig` / `removeConfig` / `exportConfig` / `refreshCache`
- [ ] 创建 `src/pages/system/config/index.tsx` — 列表页
  - ProTable 分页表格：参数名称/键名/键值/备注/状态/创建时间
  - 搜索：按参数名称、参数键名
  - 工具栏：新增（Auth `system:config:add`）、导出（Auth `system:config:export`）、刷新缓存（Auth `system:config:edit`）
  - 行操作：修改、删除（`system:config:remove`）
- [ ] 创建新增/编辑 ModalForm
  - 参数名称、参数键名（新增时可填）、参数键值（textarea）、备注、状态
- [ ] 更新路由配置
  - `config/routes.ts`：新增 `/system/config` 路由，access 为 `canConfigList`
  - `src/access.ts`：添加 `canConfigList: hasPerm('system:config:list')`
  - `src/utils/routeAccess.ts`：添加 `'/system/config': 'system:config:list'`
- [ ] 更新 Welcome 页快捷入口（可选）

---

### P0-2：通知公告 `system/notice`

**当前状态**：完全缺失

**后端 API 参考**：`SysNoticeController.java`

```
POST /system/notice/list          — 分页列表
GET  /system/notice/{noticeId}    — 查看详情（含读取状态）
POST /system/notice/add            — 新增
POST /system/notice/edit           — 编辑
POST /system/notice/remove         — 删除
```

**前端实现任务**：

- [ ] 创建 `src/services/robbydata/system/notice.ts`
  - 定义 `SysNotice` 类型
  - 实现 `listNotice` / `getNotice` / `addNotice` / `updateNotice` / `removeNotice`
- [ ] 创建 `src/pages/system/notice/index.tsx` — 列表页
  - ProTable：公告标题/类型（通知/公告 Tag）/状态/创建者/创建时间
  - 搜索：按标题、类型、状态
  - 操作：新增/修改/删除/查看详情
- [ ] 创建新增/编辑 ModalForm
  - 标题、类型（Select：通知/公告）、内容（富文本/textarea）、状态
- [ ] 创建查看详情 Drawer
  - 展示标题、类型、内容、已读/未读用户列表
- [ ] 更新路由配置（routes.ts / access.ts / routeAccess.ts）

---

### P0-3：用户管理 — 功能补全

**当前状态**：基础 CRUD 已实现，缺失以下功能：

#### 3a. 分配角色对话框

- [ ] 创建分配角色 Modal
  - 左侧：用户已分配角色列表（Checkbox.Group 或 Transfer 穿梭框）
  - 右侧：可选角色列表
  - 提交时将选中角色 ID 数组发送到 `POST /system/user/authRole`
- [ ] 在用户列表操作列添加"分配角色"按钮（Auth `system:user:edit`）
- [ ] 创建 API：`authUserRole(userId, roleIds)` → `POST /system/user/authRole`

#### 3b. 部门树筛选

- [ ] 在用户列表页左侧添加部门树（Tree 组件）
  - 调用 `GET /system/dept/list` 获取部门树
  - 点击部门节点时筛选右侧用户表格（通过 `deptId` 参数）
- [ ] 添加"全部部门"根节点以清除筛选
- [ ] 布局：左侧 250px 部门树 + 右侧 ProTable（参考后端 `user.html` 布局）

#### 3c. 查看用户详情

- [ ] 创建用户详情 Drawer
  - 展示 Descriptions：登录账号、姓名、部门、手机、邮箱、性别、状态、角色列表、岗位列表
  - 纯只读，带"关闭"按钮
- [ ] 在操作列添加"详情"按钮（Auth `system:user:list`）
- [ ] 创建 API：`getUser(userId)` → `GET /system/user/view/{userId}`

---

### P0-4：角色管理 — 功能补全

**当前状态**：基础 CRUD + 菜单权限分配已实现，缺失以下功能：

#### 4a. 数据权限分配

- [ ] 创建数据权限分配 Modal
  - 5 个 Radio 选项（对应后端 dataScope）：
    - `1` — 全部数据权限
    - `2` — 自定义数据权限（选中时展示部门树多选）
    - `3` — 本部门数据权限
    - `4` — 本部门及以下数据权限
    - `5` — 仅本人数据权限
  - 自定义模式：Tree 组件展示部门树（多选 Checkbox），回填已选部门
- [ ] 在角色列表操作列添加"数据权限"按钮（Auth `system:role:edit`）
- [ ] 创建 API：
  - `getRoleDataScope(roleId)` → `GET /system/role/dataScope/{roleId}`
  - `updateRoleDataScope(params)` → `POST /system/role/dataScope`

#### 4b. 分配用户

- [ ] 创建分配用户 Modal（双列表布局）
  - 左侧：已分配用户列表（可移除）
  - 右侧：未分配用户列表（可通过选择用户弹窗添加）
  - 提交：`POST /system/role/authUser/insert` / `cancel`
- [ ] 创建选择用户弹窗（ProTable + Checkbox 多选）
  - 搜索：按用户名、手机号
  - 确认后将选中用户添加到已分配列表
- [ ] 在角色列表操作列添加"分配用户"按钮（Auth `system:role:edit`）
- [ ] 创建 API：
  - `allocatedUserList(roleId)` → `POST /system/role/authUser/allocatedList`
  - `unallocatedUserList(roleId)` → `POST /system/role/authUser/unallocatedList`
  - `authUserSelectAll(params)` → `POST /system/role/authUser/selectAll`
  - `cancelAuthUser(params)` → `POST /system/role/authUser/cancel`
  - `cancelAuthUserAll(params)` → `POST /system/role/authUser/cancelAll`

#### 4c. 查看角色详情

- [ ] 创建角色详情 Drawer（Descriptions 只读展示）
- [ ] 操作列添加"详情"按钮

---

## P1 — 监控运维模块

### P1-1：在线用户 `monitor/online`

**后端 API**：`SysUserOnlineController.java`

```
POST /monitor/online/list               — 在线用户列表
POST /monitor/online/batchForceLogout   — 批量强退
POST /monitor/online/forceLogout        — 单条强退
```

**前端实现任务**：

- [ ] 创建 `src/services/robbydata/monitor/online.ts`
  - 定义 `SysUserOnline` 类型：sessionId、登录名、部门、IP、登录地点、浏览器、OS、登录时间
  - `listOnline` / `forceLogout` / `batchForceLogout`
- [ ] 创建 `src/pages/monitor/online/index.tsx`
  - ProTable：登录名/部门/IP/地点/浏览器/OS/登录时间/操作
  - 操作：强退（Popconfirm，Auth `monitor:online:forceLogout`）
  - 批量选择 + 批量强退按钮（Auth `monitor:online:batchLogout`）
- [ ] 更新路由配置
  - `config/routes.ts`：新增 `/monitor` 父路由 + `/monitor/online` 子路由
  - `src/access.ts`：添加 `canOnlineList`
  - `src/utils/routeAccess.ts`：添加映射

---

### P1-2：登录日志 `monitor/logininfor`

**后端 API**：`SysLogininforController.java`

```
POST /monitor/logininfor/list      — 分页列表（支持按 IP/用户名/状态筛选）
POST /monitor/logininfor/export    — 导出
POST /monitor/logininfor/remove    — 删除
POST /monitor/logininfor/clean     — 清空全部
POST /monitor/logininfor/unlock    — 解锁账户
```

**前端实现任务**：

- [ ] 创建 `src/services/robbydata/monitor/logininfor.ts`
  - 定义 `SysLogininfor` 类型
  - `listLogininfor` / `removeLogininfor` / `cleanLogininfor` / `exportLogininfor` / `unlockAccount`
- [ ] 创建 `src/pages/monitor/logininfor/index.tsx`
  - ProTable：登录名/IP/地点/浏览器/OS/状态（成功/失败 Tag）/提示消息/登录时间
  - 搜索：登录名、IP、状态（Select）
  - 工具栏：导出、清空（Popconfirm）
  - 行操作：删除、解锁（根据状态显示）
- [ ] 更新路由配置

---

### P1-3：操作日志 `monitor/operlog`

**后端 API**：`SysOperlogController.java`

```
POST /monitor/operlog/list           — 分页列表
POST /monitor/operlog/export         — 导出
POST /monitor/operlog/remove         — 删除
POST /monitor/operlog/clean          — 清空
GET  /monitor/operlog/detail/{id}    — 详情
```

**前端实现任务**：

- [ ] 创建 `src/services/robbydata/monitor/operlog.ts`
  - 定义 `SysOperlog` 类型
  - `listOperlog` / `removeOperlog` / `cleanOperlog` / `exportOperlog` / `getOperlogDetail`
- [ ] 创建 `src/pages/monitor/operlog/index.tsx`
  - ProTable：模块/操作类型/操作人/部门/IP/地点/状态/操作时间/耗时
  - 搜索：模块、操作类型（Select 多选）、操作人、状态
  - 工具栏：导出、清空
  - 行操作：删除、详情（Drawer）
- [ ] 创建操作日志详情 Drawer
  - 请求 URL、方法、参数、返回结果
- [ ] 更新路由配置

---

### P1-4：缓存监控 `monitor/cache`

**后端 API**：`CacheController.java`

```
GET    /monitor/cache/getNames                                 — 获取所有缓存名
GET    /monitor/cache/getKeys/{cacheName}                      — 获取某缓存所有键
GET    /monitor/cache/getValue/{cacheName}/{cacheKey}           — 查看缓存值
DELETE /monitor/cache/clearCacheName/{cacheName}               — 按名清空
DELETE /monitor/cache/clearCacheKey/{cacheName}/{cacheKey}     — 按键清空
DELETE /monitor/cache/clearAll                                 — 清空全部
```

**前端实现任务**：

- [ ] 创建 `src/services/robbydata/monitor/cache.ts`
  - `getCacheNames` / `getCacheKeys` / `getCacheValue` / `clearCacheName` / `clearCacheKey` / `clearAllCache`
- [ ] 创建 `src/pages/monitor/cache/index.tsx`
  - 左侧：缓存名列表（点击加载对应键列表）
  - 右侧：缓存键列表（ProTable）+ 查看值弹窗
  - 操作：清空单个缓存、清空单个键、清空全部（Popconfirm）
- [ ] 更新路由配置

---

### P1-5：服务器监控独立页 `monitor/server`

**当前状态**：部分实现（嵌入 Welcome 页，无独立路由）

- [ ] 将 `src/pages/Welcome/ServerInfoPanel.tsx` 提取或重构为独立页面
- [ ] 创建 `src/pages/monitor/server/index.tsx`
  - 完整服务器信息：CPU/内存/JVM/磁盘/网络/系统信息
  - 支持自动刷新（可配置间隔）
  - 进度条 + 数值展示
- [ ] 更新路由配置

---

## P2 — 功能增强

### P2-1：用户管理 — 导入导出

- [ ] 创建导入功能
  - Upload 组件 + Modal
  - 上传 Excel → `POST /system/user/importData`
  - 下载模板：`GET /system/user/importTemplate`
- [ ] 创建导出功能
  - 工具栏导出按钮 → `POST /system/user/export`
  - 支持导出选中行 / 全部行
- [ ] API：`importUser` / `downloadTemplate` / `exportUser`

### P2-2：角色管理 — 导出

- [ ] 工具栏导出按钮 → `POST /system/role/export`
- [ ] API：`exportRole`

### P2-3：部门管理 — 导出

- [ ] 工具栏导出按钮 → `POST /system/dept/export`
- [ ] API：`exportDept`

### P2-4：菜单管理 — 图标选择器

- [ ] 创建图标选择器组件 `src/components/IconSelector/`
  - 展示 Ant Design 内置图标网格
  - 点击选择后回填图标名称到表单
- [ ] 在菜单编辑表单中集成图标选择器

---

## P3 — 体验扩展

### P3-1：注册页 `/register`

- [ ] 创建 `src/pages/user/register/index.tsx`
  - 表单：登录名、密码、确认密码、姓名（可选）
  - 提交 → `POST /register`
  - 成功后跳转登录页
- [ ] 路由：`/user/register`（layout: false，隐藏菜单）

### P3-2：锁屏页 `/lock`

- [ ] 创建 `src/pages/user/lock/index.tsx`
  - 显示当前用户头像和姓名
  - 密码输入框 + 解锁按钮
  - 提交 → `POST /unlock`（或本地验证）
  - 锁屏入口：头像下拉菜单添加"锁屏"选项
- [ ] 路由：`/user/lock`

### P3-3：验证码登录增强

- [ ] 在登录页添加验证码输入框 + 图片
  - 调用 `getCaptchaUrl()` 生成验证码图片
  - 支持点击刷新验证码
  - 提交时携带 `captcha` 参数

### P3-4：顶部导航布局

- [ ] 创建 `/index-topnav` 路由（使用 ProLayout 的 `layout: 'top'` 模式）
  - 共享相同的路由配置，仅布局模式不同
  - 顶部显示一级菜单，侧边显示二级菜单
- [ ] 布局切换入口（头像菜单或设置面板）

---

## 实施顺序建议

```
第 1-2 天：P0-1 参数配置 + P0-2 通知公告
第 3-4 天：P0-3 用户管理增强（分配角色 + 部门树 + 详情）
第 5-6 天：P0-4 角色管理增强（数据权限 + 分配用户 + 详情）
第 7 天  ：P1-1 在线用户 + P1-2 登录日志
第 8 天  ：P1-3 操作日志
第 9 天  ：P1-4 缓存监控 + P1-5 服务器监控独立页
第 10 天 ：P2 全部（导入导出 + 图标选择器）
第 11-12天：P3 全部（注册/锁屏/验证码/顶部导航）
```

---

## 新增路由结构预览

```typescript
// 最终路由结构（新增部分）
{
  path: '/system',  // 已有，将扩展
  routes: [
    // ... 已有路由
    { path: '/system/config', name: 'config', icon: 'setting', 
      access: 'canConfigList', component: './system/config' },
    { path: '/system/notice', name: 'notice', icon: 'notification', 
      access: 'canNoticeList', component: './system/notice' },
  ]
},
{
  path: '/monitor',  // 新增大模块
  name: 'monitor',
  icon: 'monitor',
  access: 'canAdmin',
  routes: [
    { path: '/monitor/online', name: 'online', icon: 'wifi',
      access: 'canOnlineList', component: './monitor/online' },
    { path: '/monitor/logininfor', name: 'logininfor', icon: 'login',
      access: 'canLogininforList', component: './monitor/logininfor' },
    { path: '/monitor/operlog', name: 'operlog', icon: 'file-text',
      access: 'canOperlogList', component: './monitor/operlog' },
    { path: '/monitor/server', name: 'server', icon: 'cloud-server',
      access: 'canServerMonitor', component: './monitor/server' },
    { path: '/monitor/cache', name: 'cache', icon: 'database',
      access: 'canCacheMonitor', component: './monitor/cache' },
  ]
},
{
  path: '/user/register', name: 'register', layout: false, 
  component: './user/register', hideInMenu: true
},
{
  path: '/user/lock', name: 'lock', layout: false,
  component: './user/lock', hideInMenu: true
}
```

---

## 新增 access.ts 条目

```typescript
// 需在 src/access.ts 中新增：
canConfigList: hasPerm('system:config:list'),
canNoticeList: hasPerm('system:notice:list'),
canOnlineList: hasPerm('monitor:online:list'),
canLogininforList: hasPerm('monitor:logininfor:list'),
canOperlogList: hasPerm('monitor:operlog:list'),
canServerMonitor: hasPerm('monitor:server:info'),
canCacheMonitor: hasPerm('monitor:cache:view'),
```

---

## 新增服务文件清单

```
src/services/robbydata/
├── system/
│   ├── config.ts          ← 新增
│   └── notice.ts          ← 新增
└── monitor/
    ├── online.ts           ← 新增
    ├── logininfor.ts       ← 新增
    ├── operlog.ts          ← 新增
    ├── cache.ts            ← 新增
    └── server.ts           ← 已有（需检查完整性）
```

---

## 新增页面文件清单

```
src/pages/
├── system/
│   ├── config/
│   │   └── index.tsx       ← 新增
│   └── notice/
│       └── index.tsx       ← 新增
├── monitor/
│   ├── online/
│   │   └── index.tsx       ← 新增
│   ├── logininfor/
│   │   └── index.tsx       ← 新增
│   ├── operlog/
│   │   └── index.tsx       ← 新增
│   ├── cache/
│   │   └── index.tsx       ← 新增
│   └── server/
│       └── index.tsx       ← 新增（从 Welcome 提取）
└── user/
    ├── register/
    │   └── index.tsx       ← 新增
    └── lock/
        └── index.tsx       ← 新增
```

---

## 需修改的已有文件

| 文件 | 修改内容 |
|------|----------|
| `config/routes.ts` | 新增 8 个路由 + /monitor 及 /system 扩展 |
| `src/access.ts` | 新增 8 个权限判断 key |
| `src/utils/routeAccess.ts` | 新增 8 个路由-权限映射 |
| `src/pages/system/user/index.tsx` | 添加分配角色按钮、详情按钮、部门树侧栏、导入导出 |
| `src/pages/system/role/index.tsx` | 添加数据权限按钮、分配用户按钮、详情按钮、导出 |
| `src/pages/system/menu/index.tsx` | 集成图标选择器 |
| `src/pages/system/dept/index.tsx` | 添加导出按钮 |
| `src/pages/Welcome.tsx` | 添加通知公告快捷入口（可选） |
| `src/components/RightContent/AvatarDropdown.tsx` | 添加锁屏入口 |
| `src/pages/user/login/index.tsx` | 添加验证码功能 |
