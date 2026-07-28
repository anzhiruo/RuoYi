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
        name: 'login',
        path: '/user/login',
        component: './user/login',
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
        access: 'canAdmin',
        component: './system/user',
      },
      {
        path: '/system/role',
        name: 'role',
        icon: 'team',
        access: 'canAdmin',
        component: './system/role',
      },
      {
        path: '/system/menu',
        name: 'menu',
        icon: 'menu',
        access: 'canAdmin',
        component: './system/menu',
      },
      {
        path: '/system/dept',
        name: 'dept',
        icon: 'apartment',
        access: 'canAdmin',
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
        access: 'canAdmin',
        component: './system/dict/type',
      },
      {
        path: '/system/dict/data',
        name: 'data',
        access: 'canAdmin',
        component: './system/dict/data',
        hideInMenu: true,
      },
      {
        path: '/system/post',
        name: 'post',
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
