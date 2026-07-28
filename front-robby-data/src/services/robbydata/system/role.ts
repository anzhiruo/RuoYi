import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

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
  return request<RobbyDataTable<SysRole>>('/system/role/list', {
    method: 'POST',
    requestType: 'form',
    data: params,
  });
}

export async function addRole(data: SysRole) {
  return request<RobbyDataResult>('/system/role/add', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

export async function updateRole(data: SysRole) {
  return request<RobbyDataResult>('/system/role/edit', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 删除（ids 逗号分隔） */
export async function removeRole(ids: string) {
  return request<RobbyDataResult>('/system/role/remove', {
    method: 'POST',
    requestType: 'form',
    data: { ids },
  });
}

/** 切换状态 */
export async function changeRoleStatus(roleId: number, status: string) {
  return request<RobbyDataResult>('/system/role/changeStatus', {
    method: 'POST',
    requestType: 'form',
    data: { roleId, status },
  });
}
