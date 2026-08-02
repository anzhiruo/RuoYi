/**
 * 路由配置（静态路由 + access 权限控制）
 * 菜单由 ProLayout 根据此配置自动生成；权限通过 access 字段控制可见性。
 *
 * access 字段值对应 src/access.ts 中返回对象的 key（仅支持简单 key，不支持函数调用表达式）：
 *   canAdmin     - 超级管理员（admin 角色或 *:*:* 权限）
 *   canUserList  - 用户管理页
 *   canRoleList  - 角色管理页
 *   ...
 *
 * @doc https://umijs.org/docs/routing
 */
export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        name: 'login',
        path: '/user/login',
        component: './user/login',
      },
      {
        path: '/user/register',
        name: 'register',
        component: './user/register',
      },
      {
        path: '/user/lock',
        name: 'lock',
        component: './user/lock',
      },
    ],
  },
  {
    // 个人中心：顶层路由（带布局），不显示在侧边菜单
    path: '/user/profile',
    name: 'account-center',
    component: './user/profile',
    hideInMenu: true,
  },
  {
    path: '/welcome',
    name: 'home',
    icon: 'home',
    component: './Welcome',
  },
  {
    path: '/system',
    name: 'system',
    icon: 'crown',
    access: 'canAdmin',
    routes: [
      {
        path: '/system',
        redirect: '/system/user',
      },
      {
        path: '/system/user',
        name: 'user',
        icon: 'user',
        access: 'canUserList',
        component: './system/user',
      },
      {
        path: '/system/role',
        name: 'role',
        icon: 'team',
        access: 'canRoleList',
        component: './system/role',
      },
      {
        path: '/system/menu',
        name: 'menu',
        icon: 'menu',
        access: 'canMenuList',
        component: './system/menu',
      },
      {
        path: '/system/dept',
        name: 'dept',
        icon: 'apartment',
        access: 'canDeptList',
        component: './system/dept',
      },
      {
        path: '/system/dict',
        redirect: '/system/dict/type',
      },
      {
        path: '/system/dict/type',
        name: 'dict',
        icon: 'book',
        access: 'canDictList',
        component: './system/dict/type',
      },
      {
        path: '/system/dict/data',
        name: 'data',
        access: 'canDictList',
        component: './system/dict/data',
        hideInMenu: true,
      },
      {
        path: '/system/post',
        name: 'post',
        icon: 'idcard',
        access: 'canPostList',
        component: './system/post',
      },
      {
        path: '/system/config',
        name: '参数配置',
        icon: 'setting',
        access: 'canConfigList',
        component: './system/config',
      },
      {
        path: '/system/notice',
        name: '通知公告',
        icon: 'notification',
        access: 'canNoticeList',
        component: './system/notice',
      },
    ],
  },
  {
    path: '/monitor',
    name: '监控管理',
    icon: 'monitor',
    access: 'canAdmin',
    routes: [
      {
        path: '/monitor',
        redirect: '/monitor/online',
      },
      {
        path: '/monitor/online',
        name: '在线用户',
        icon: 'wifi',
        access: 'canOnlineList',
        component: './monitor/online',
      },
      {
        path: '/monitor/logininfor',
        name: '登录日志',
        icon: 'login',
        access: 'canLogininforList',
        component: './monitor/logininfor',
      },
      {
        path: '/monitor/operlog',
        name: '操作日志',
        icon: 'fileText',
        access: 'canOperlogList',
        component: './monitor/operlog',
      },
      {
        path: '/monitor/server',
        name: '服务器监控',
        icon: 'cloudServer',
        access: 'canServerMonitor',
        component: './monitor/server',
      },
      {
        path: '/monitor/cache',
        name: '缓存监控',
        icon: 'database',
        access: 'canCacheMonitor',
        component: './monitor/cache',
      },
      {
        path: '/monitor/job',
        name: '定时任务',
        icon: 'clockCircle',
        access: 'canJobList',
        component: './monitor/job',
      },
      {
        path: '/monitor/jobLog',
        name: '调度日志',
        icon: 'fileSearch',
        access: 'canJobLogList',
        component: './monitor/jobLog',
        hideInMenu: true,
      },
    ],
  },
  {
    path: '/',
    redirect: '/welcome',
  },
  {
    path: '/exception/403',
    name: '403',
    component: './exception/403',
    hideInMenu: true,
  },
  {
    path: '/exception/500',
    name: '500',
    component: './exception/500',
    hideInMenu: true,
  },
  {
    component: './exception/404',
    layout: false,
    path: './*',
  },
];
