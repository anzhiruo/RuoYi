import { useAccess } from '@umijs/max';
import React from 'react';

/**
 * 权限守卫组件
 *
 * 用于按钮级/区域级权限控制。对应 RuoYi 旧前端的 shiro:hasPermission / shiro:hasRole。
 *
 * @example
 * // 按钮级权限
 * <Auth perm="system:user:add">
 *   <Button>新增用户</Button>
 * </Auth>
 *
 * // 角色级权限
 * <Auth role="admin">
 *   <Button>管理员操作</Button>
 * </Auth>
 *
 * // 同时检查权限码和角色
 * <Auth perm="system:user:edit" role="admin">
 *   <Button>仅 admin 且有编辑权限可见</Button>
 * </Auth>
 *
 * // 无权限时显示替代内容
 * <Auth perm="system:user:remove" fallback={<Tag>无删除权限</Tag>}>
 *   <Button danger>删除</Button>
 * </Auth>
 */
interface AuthProps {
  /** 需要的权限码（如 system:user:add），支持逗号分隔多个（任一匹配即可） */
  perm?: string;
  /** 需要的角色标识（如 admin），支持逗号分隔多个（任一匹配即可） */
  role?: string;
  /** 无权限时显示的替代内容，默认 null（不渲染任何内容） */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

const Auth: React.FC<AuthProps> = ({ perm, role, fallback = null, children }) => {
  const access = useAccess();

  // 检查权限码：支持逗号分隔，任一匹配即可
  if (perm) {
    const perms = perm.split(',').map((p) => p.trim());
    const hasPerm = perms.some((p) => access.hasPerm(p));
    if (!hasPerm) return <>{fallback}</>;
  }

  // 检查角色：支持逗号分隔，任一匹配即可
  if (role) {
    const roles = role.split(',').map((r) => r.trim());
    const hasRole = roles.some((r) => access.hasRole(r));
    if (!hasRole) return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default Auth;
