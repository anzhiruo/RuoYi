import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RequestConfig, RunTimeLayoutConfig } from '@umijs/max';
import { history, Link } from '@umijs/max';
import React from 'react';

import {
  AvatarDropdown,
  ErrorBoundary,
  Footer,
  OfflineBanner,
} from '@/components';
import { getInfo } from '@/services/robbydata/login';
import type { CurrentUser } from '@/services/robbydata/typings';
import defaultSettings from '../config/defaultSettings';
import { errorConfig } from './requestErrorConfig';
import { getRoutePermissionMap } from './utils/routeAccess';

const isDev = process.env.NODE_ENV === 'development';
const loginPath = '/user/login';
const registerPath = '/user/register';
const lockPath = '/user/lock';

/** 无需认证的公共页面路径 */
const PUBLIC_PATHS = [loginPath, registerPath, lockPath];

/**
 * @see https://umijs.org/docs/api/runtime-config#getinitialstate
 * 登录后调用 /getInfo 拉取当前用户、角色、权限码。
 */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: CurrentUser;
  roles?: string[];
  permissions?: string[];
  fetchUserInfo?: () => Promise<CurrentUser | undefined>;
  settingDrawerOpen?: boolean;
}> {
  const fetchUserInfo = async () => {
    try {
      const res = await getInfo();
      if (res.code === 0 && res.user) {
        return res.user;
      }
      // 未登录或异常，跳转登录
      const { pathname, search, hash } = history.location;
      if (pathname !== loginPath) {
        history.replace(
          `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
        );
      }
    } catch (_error) {
      const { pathname, search, hash } = history.location;
      if (pathname !== loginPath) {
        history.replace(
          `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
        );
      }
    }
    return undefined;
  };

  const { location } = history;
  // 登录页/注册页/锁屏等不需要拉取用户信息
  if (PUBLIC_PATHS.includes(location.pathname)) {
    return {
      fetchUserInfo,
      settings: defaultSettings as Partial<LayoutSettings>,
      settingDrawerOpen: false,
    };
  }

  // 拉取用户信息并补充角色、权限
  try {
    const res = await getInfo();
    if (res.code === 0 && res.user) {
      return {
        fetchUserInfo,
        currentUser: res.user,
        roles: res.roles || [],
        permissions: res.permissions || [],
        settings: defaultSettings as Partial<LayoutSettings>,
        settingDrawerOpen: false,
      };
    }
  } catch (_error) {
    // 拉取失败（未登录），跳转登录页
    const { pathname, search, hash } = history.location;
    history.replace(
      `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
    );
  }
  return {
    fetchUserInfo,
    settings: defaultSettings as Partial<LayoutSettings>,
    settingDrawerOpen: false,
  };
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({
  initialState,
  setInitialState,
}) => {
  return {
    title: 'RobbyData管理系统',
    menuItemRender: (item, dom) => {
      if (item.path) {
        return (
          <Link to={item.path} prefetch>
            {dom}
          </Link>
        );
      }
      return dom;
    },
    avatarProps: {
      src: initialState?.currentUser?.avatar,
      title: initialState?.currentUser?.userName || '用户',
      render: (_, avatarChildren) => (
        <AvatarDropdown>{avatarChildren}</AvatarDropdown>
      ),
    },
    footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      // 公共页面不需要登录校验
      if (PUBLIC_PATHS.includes(location.pathname)) {
        return;
      }
      // 未登录重定向到登录页
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        history.replace(
          `${loginPath}?redirect=${encodeURIComponent(
            location.pathname + location.search + location.hash,
          )}`,
        );
        return;
      }

      // 已登录时检查页面权限（防止直接 URL 访问无权限页面）
      if (initialState?.currentUser && initialState?.permissions) {
        const routePermissionMap = getRoutePermissionMap();
        const pathname = location.pathname;
        const requiredPerm = routePermissionMap[pathname];

        if (requiredPerm) {
          const { roles = [], permissions = [] } = initialState;
          const isSuperAdmin =
            roles.includes('admin') || permissions.includes('*:*:*');

          if (!isSuperAdmin && !permissions.includes(requiredPerm)) {
            history.replace('/exception/403');
            return;
          }
        }
      }
    },
    ErrorBoundary,
    menuHeaderRender: undefined,
    childrenRender: (children) => {
      return (
        <>
          {children}
          <SettingDrawer
            disableUrlParams
            enableDarkTheme
            collapse={initialState?.settingDrawerOpen}
            onCollapseChange={(open) => {
              setInitialState((s) => ({
                ...s,
                settingDrawerOpen: open,
              }));
            }}
            settings={initialState?.settings}
            onSettingChange={(settings) => {
              setInitialState((s) => ({
                ...s,
                settings,
              }));
            }}
          />
        </>
      );
    },
    ...initialState?.settings,
  };
};

/**
 * @name request 配置
 * dev 走 /dev-api 代理到后端 80，prod 同域部署为空。
 */
export const request: RequestConfig = {
  baseURL: isDev ? '/dev-api' : '',
  ...errorConfig,
};

export function rootContainer(container: React.ReactNode) {
  return (
    <>
      <OfflineBanner />
      <ErrorBoundary>{container}</ErrorBoundary>
    </>
  );
}
