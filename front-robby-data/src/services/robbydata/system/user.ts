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

/** 获取部门树数据（用户管理侧边筛选用） */
export async function getDeptTreeData() {
  return request<{ id: number; pId: number; name: string }[]>('/system/user/deptTreeData', {
    method: 'GET',
  });
}

/** 为用户分配角色 */
export async function insertUserAuthRole(userId: number, roleIds: number[]) {
  return request<RobbyDataResult>('/system/user/authRole/insertAuthRole', {
    method: 'POST',
    requestType: 'form',
    data: { userId, roleIds: roleIds.join(',') },
  });
}

/** 导出用户（返回文件流，由调用方触发下载） */
export async function exportUser(params: UserListParams) {
  return request<Blob>('/system/user/export', {
    method: 'POST',
    requestType: 'form',
    data: params,
    responseType: 'blob',
    skipErrorHandler: true,
  });
}

/** 导入用户数据 */
export async function importUser(formData: FormData) {
  return request<RobbyDataResult>('/system/user/importData', {
    method: 'POST',
    requestType: 'form',
    data: formData,
  });
}

/** 下载导入模板 */
export async function downloadUserTemplate() {
  return request<Blob>('/system/user/importTemplate', {
    method: 'GET',
    responseType: 'blob',
  });
}
