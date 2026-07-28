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

  return {
    isSuperAdmin,
    canAdmin: isSuperAdmin,
    /** 是否拥有指定权限码 */
    hasPerm: (perm: string) => isSuperAdmin || permissions.includes(perm),
    /** 是否拥有指定角色 */
    hasRole: (role: string) => roles.includes('admin') || roles.includes(role),
  };
}
