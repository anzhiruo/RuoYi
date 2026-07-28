/**
 * 路由配置（静态路由 + access 权限控制）
 * 菜单由 ProLayout 根据此配置自动生成；权限通过 access 字段控制可见性。
 * @doc https://umijs.org/docs/routing
 */
export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        name: '登录',
        path: '/user/login',
        component: './user/login',
      },
    ],
  },
  {
    // 个人中心：顶层路由（带布局），不显示在侧边菜单
    path: '/user/profile',
    name: '个人中心',
    component: './user/profile',
    hideInMenu: true,
  },
  {
    path: '/welcome',
    name: '首页',
    icon: 'home',
    component: './Welcome',
  },
  {
    path: '/system',
    name: '系统管理',
    icon: 'crown',
    access: 'canAdmin',
    routes: [
      {
        path: '/system',
        redirect: '/system/user',
      },
      {
        path: '/system/user',
        name: '用户管理',
        icon: 'user',
        access: 'canAdmin',
        component: './system/user',
      },
      {
        path: '/system/role',
        name: '角色管理',
        icon: 'team',
        access: 'canAdmin',
        component: './system/role',
      },
      {
        path: '/system/menu',
        name: '菜单管理',
        icon: 'menu',
        access: 'canAdmin',
        component: './system/menu',
      },
      {
        path: '/system/dept',
        name: '部门管理',
        icon: 'apartment',
        access: 'canAdmin',
        component: './system/dept',
      },
      {
        path: '/system/dict',
        name: '字典管理',
        icon: 'book',
        access: 'canAdmin',
        routes: [
          {
            path: '/system/dict',
            redirect: '/system/dict/type',
          },
          {
            path: '/system/dict/type',
            name: '字典类型',
            access: 'canAdmin',
            component: './system/dict/type',
          },
          {
            path: '/system/dict/data',
            name: '字典数据',
            access: 'canAdmin',
            component: './system/dict/data',
            hideInMenu: true,
          },
        ],
      },
      {
        path: '/system/post',
        name: '岗位管理',
        icon: 'idcard',
        access: 'canAdmin',
        component: './system/post',
      },
    ],
  },
  {
    path: '/',
    redirect: '/welcome',
  },
  {
    component: './exception/404',
    layout: false,
    path: './*',
  },
];
