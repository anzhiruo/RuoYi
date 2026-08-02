import { request } from '@umijs/max';
import type { RuoYiDataResult, RuoYiDataTable } from '../typings';

/** 角色实体（SysRole） */
export interface SysRole {
  roleId?: number;
  roleName?: string;
  roleKey?: string;
  roleSort?: number;
  status?: string; // 0 正常 1 停用
  dataScope?: string; // 1=全部 2=自定义 3=本部门 4=本部门及以下 5=仅本人
  /** 分配菜单权限时的菜单ID，提交时为逗号分隔字符串 */
  menuIds?: number[] | string;
  deptIds?: number[];
  remark?: string;
  createTime?: string;
}

export interface RoleListParams {
  pageNum?: number;
  pageSize?: number;
  roleName?: string;
  roleKey?: string;
  status?: string;
}

/** 角色列表（分页） */
export async function listRole(params: RoleListParams) {
  return request<RuoYiDataTable<SysRole>>('/system/role/list', {
    method: 'POST',
    requestType: 'form',
    data: params,
  });
}

export async function addRole(data: SysRole) {
  return request<RuoYiDataResult>('/system/role/add', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

export async function updateRole(data: SysRole) {
  return request<RuoYiDataResult>('/system/role/edit', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 删除（ids 逗号分隔） */
export async function removeRole(ids: string) {
  return request<RuoYiDataResult>('/system/role/remove', {
    method: 'POST',
    requestType: 'form',
    data: { ids },
  });
}

/** 切换状态 */
export async function changeRoleStatus(roleId: number, status: string) {
  return request<RuoYiDataResult>('/system/role/changeStatus', {
    method: 'POST',
    requestType: 'form',
    data: { roleId, status },
  });
}

/** 保存角色数据权限 */
export async function saveRoleDataScope(data: {
  roleId: number;
  dataScope: string;
  deptIds?: string;
}) {
  return request<RuoYiDataResult>('/system/role/authDataScope', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 获取数据权限部门树（带勾选状态） */
export async function getRoleDeptTree(roleId: number) {
  return request<{ id: number; pId: number; name: string; checked?: boolean }[]>(
    '/system/role/deptTreeData',
    { method: 'GET', params: { roleId } },
  );
}

/** 已分配用户列表 */
export async function allocatedUserList(params: {
  pageNum?: number;
  pageSize?: number;
  roleId?: number;
  loginName?: string;
  phonenumber?: string;
}) {
  return request<RuoYiDataTable>('/system/role/authUser/allocatedList', {
    method: 'POST',
    requestType: 'form',
    data: params,
  });
}

/** 未分配用户列表 */
export async function unallocatedUserList(params: {
  pageNum?: number;
  pageSize?: number;
  roleId?: number;
  loginName?: string;
  phonenumber?: string;
}) {
  return request<RuoYiDataTable>('/system/role/authUser/unallocatedList', {
    method: 'POST',
    requestType: 'form',
    data: params,
  });
}

/** 取消单用户授权 */
export async function cancelAuthUser(userId: number, roleId: number) {
  return request<RuoYiDataResult>('/system/role/authUser/cancel', {
    method: 'POST',
    requestType: 'form',
    data: { userId, roleId },
  });
}

/** 批量取消授权 */
export async function cancelAuthUserAll(roleId: number, userIds: string) {
  return request<RuoYiDataResult>('/system/role/authUser/cancelAll', {
    method: 'POST',
    requestType: 'form',
    data: { roleId, userIds },
  });
}

/** 批量授权用户 */
export async function selectAuthUserAll(roleId: number, userIds: string) {
  return request<RuoYiDataResult>('/system/role/authUser/selectAll', {
    method: 'POST',
    requestType: 'form',
    data: { roleId, userIds },
  });
}

/** 导出角色（返回文件流，由调用方触发下载） */
export async function exportRole(params: RoleListParams) {
  return request<Blob>('/system/role/export', {
    method: 'POST',
    requestType: 'form',
    data: params,
    responseType: 'blob',
    skipErrorHandler: true,
  });
}
