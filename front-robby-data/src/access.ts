import type { CurrentUser } from '@/services/robbydata/typings';

/**
 * @see https://umijs.org/docs/max/access#access
 * 基于 RobbyData 权限码体系（module:entity:action，如 system:user:list）。
 * admin 角色或拥有 *:*:* 权限码视为超级管理员，拥有全部权限。
 */
export default function access(
  initialState:
    | {
        currentUser?: CurrentUser;
        roles?: string[];
        permissions?: string[];
      }
    | undefined,
) {
  const permissions = initialState?.permissions ?? [];
  const roles = initialState?.roles ?? [];
  // 超级管理员：admin 角色或 *:*:* 权限
  const isSuperAdmin = roles.includes('admin') || permissions.includes('*:*:*');

  /** 是否拥有指定权限码 */
  function hasPerm(perm: string): boolean {
    if (isSuperAdmin) return true;
    return permissions.includes(perm);
  }

  /** 是否拥有指定角色 */
  function hasRole(role: string): boolean {
    if (roles.includes('admin')) return true;
    return roles.includes(role);
  }

  return {
    isSuperAdmin,
    canAdmin: isSuperAdmin,
    hasPerm,
    hasRole,
    // 路由级权限 key（供 config/routes.ts 使用）
    // Umi access 字段只支持简单 boolean key，不支持 hasPerm("xxx") 带参函数调用
    canUserList: hasPerm('system:user:list'),
    canRoleList: hasPerm('system:role:list'),
    canMenuList: hasPerm('system:menu:list'),
    canDeptList: hasPerm('system:dept:list'),
    canDictList: hasPerm('system:dict:list'),
    canPostList: hasPerm('system:post:list'),
    canConfigList: hasPerm('system:config:list'),
    canNoticeList: hasPerm('system:notice:list'),
    canOnlineList: hasPerm('monitor:online:list'),
    canLogininforList: hasPerm('monitor:logininfor:list'),
    canOperlogList: hasPerm('monitor:operlog:list'),
    canServerMonitor: hasPerm('monitor:server:view'),
    canCacheMonitor: hasPerm('monitor:cache:view'),
    canJobList: hasPerm('monitor:job:list'),
    canJobLogList: hasPerm('monitor:job:list'),
  };
}
