/**
 * RuoYi 后端 API 类型定义
 */

/** 通用响应（AjaxResult） */
export interface RuoYiResult<T = unknown> {
  code: number | string;
  msg?: string;
  data?: T;
  [key: string]: unknown;
}

/** 分页响应（TableDataInfo） */
export interface RuoYiTable<T = unknown> {
  code: number;
  msg?: string;
  rows: T[];
  total: number;
}

/** 当前登录用户（SysUser 关键字段，password/salt 已被 @JsonIgnore） */
export interface CurrentUser {
  userId: number;
  deptId: number;
  loginName: string;
  userName: string;
  email?: string;
  phonenumber?: string;
  sex?: string; // 0 男 1 女 2 未知
  avatar?: string;
  status?: string; // 0 正常 1 停用
  admin?: boolean;
  dept?: {
    deptId: number;
    deptName: string;
    parentId?: number;
  };
}

/** /getInfo 响应（AjaxResult 平铺：user/roles/permissions 在顶层，无 data 字段） */
export interface GetInfoResult {
  code: number;
  msg?: string;
  user: CurrentUser;
  roles: string[]; // 角色权限字符，如 ['admin', 'common']
  permissions: string[]; // 菜单权限码，如 ['system:user:list', '*:*:*']
}

/** 登录参数 */
export interface LoginParams {
  username: string;
  password: string;
  rememberMe?: boolean;
  validateCode?: string;
}

/** 登录结果 */
export interface LoginResult {
  status?: 'ok' | 'error';
  message?: string;
}
