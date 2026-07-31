/**
 * 路由路径 → 所需权限码 映射表
 * 用于 onPageChange 中校验用户是否有权限访问当前页面（URL 直链守卫）。
 *
 * 该映射由 config/routes.ts 中的路由配置生成，
 * 每当增删系统路由时需同步更新此映射。
 *
 * 值为 RuoYi 权限码格式（如 system:user:list），
 * 超级管理员（admin 角色或 *:*:* 权限）不受此限制。
 */
const ROUTE_PERMISSION_MAP: Record<string, string> = {
  '/system/user': 'system:user:list',
  '/system/role': 'system:role:list',
  '/system/menu': 'system:menu:list',
  '/system/dept': 'system:dept:list',
  '/system/dict/type': 'system:dict:list',
  '/system/dict/data': 'system:dict:list',
  '/system/post': 'system:post:list',
  '/system/config': 'system:config:list',
  '/system/notice': 'system:notice:list',
  '/monitor/online': 'monitor:online:list',
  '/monitor/logininfor': 'monitor:logininfor:list',
  '/monitor/operlog': 'monitor:operlog:list',
  '/monitor/server': 'monitor:server:view',
  '/monitor/cache': 'monitor:cache:view',
  '/monitor/job': 'monitor:job:list',
  '/monitor/jobLog': 'monitor:job:list',
};

/**
 * 获取路由→权限码映射表
 */
export function getRoutePermissionMap(): Record<string, string> {
  return ROUTE_PERMISSION_MAP;
}
