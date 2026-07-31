import { request } from '@umijs/max';
import type { RobbyDataResult } from '../typings';
import type { Ztree } from './menu';

/** 部门实体（SysDept） */
export interface SysDept {
  deptId?: number;
  parentId?: number;
  deptName?: string;
  orderNum?: number;
  leader?: string;
  phone?: string;
  email?: string;
  status?: string; // 0 正常 1 停用
  ancestors?: string;
  children?: SysDept[];
}

/** 部门列表（不分页，返回全部，平铺结构，前端按 parentId 构树） */
export async function listDept(params?: Partial<SysDept>) {
  return request<SysDept[]>('/system/dept/list', {
    method: 'POST',
    requestType: 'form',
    data: params || {},
  });
}

export async function addDept(data: SysDept) {
  return request<RobbyDataResult>('/system/dept/add', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

export async function updateDept(data: SysDept) {
  return request<RobbyDataResult>('/system/dept/edit', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 删除部门（GET /remove/{deptId}） */
export async function removeDept(deptId: number) {
  return request<RobbyDataResult>(`/system/dept/remove/${deptId}`, {
    method: 'GET',
  });
}

/** 部门树（用于父级选择） */
export async function deptTreeData(excludeId?: number) {
  const url = excludeId
    ? `/system/dept/treeData/${excludeId}`
    : '/system/dept/treeData';
  return request<Ztree[]>(url, {
    method: 'GET',
  });
}

/** 导出部门 */
export async function exportDept(params: Partial<SysDept>) {
  return request<RobbyDataResult>('/system/dept/export', {
    method: 'POST', requestType: 'form', data: params,
  });
}
