import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

/** 用户实体（SysUser 关键字段） */
export interface SysUser {
  userId?: number;
  deptId?: number;
  loginName?: string;
  userName?: string;
  email?: string;
  phonenumber?: string;
  sex?: string; // 0 男 1 女 2 未知
  avatar?: string;
  status?: string; // 0 正常 1 停用
  password?: string; // 仅新增
  roleIds?: number[];
  postIds?: number[];
  dept?: { deptId: number; deptName: string; parentId?: number };
  createTime?: string;
  remark?: string;
}

/** 列表查询参数 */
export interface UserListParams {
  pageNum?: number;
  pageSize?: number;
  loginName?: string;
  userName?: string;
  phonenumber?: string;
  status?: string;
  deptId?: number;
}

/** 用户列表（分页） */
export async function listUser(params: UserListParams) {
  return request<RobbyDataTable<SysUser>>('/system/user/list', {
    method: 'POST',
    requestType: 'form',
    data: params,
  });
}

/** 新增用户 */
export async function addUser(data: SysUser) {
  return request<RobbyDataResult>('/system/user/add', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 修改用户 */
export async function updateUser(data: SysUser) {
  return request<RobbyDataResult>('/system/user/edit', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 删除用户（ids 逗号分隔） */
export async function removeUser(ids: string) {
  return request<RobbyDataResult>('/system/user/remove', {
    method: 'POST',
    requestType: 'form',
    data: { ids },
  });
}

/** 重置密码 */
export async function resetUserPwd(userId: number, password: string) {
  return request<RobbyDataResult>('/system/user/resetPwd', {
    method: 'POST',
    requestType: 'form',
    data: { userId, password },
  });
}

/** 切换状态 */
export async function changeUserStatus(userId: number, status: string) {
  return request<RobbyDataResult>('/system/user/changeStatus', {
    method: 'POST',
    requestType: 'form',
    data: { userId, status },
  });
}
