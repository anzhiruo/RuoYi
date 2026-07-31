import { request } from '@umijs/max';
import type { RobbyDataResult } from '../typings';

/** 菜单实体（SysMenu） */
export interface SysMenu {
  menuId?: number;
  menuName?: string;
  parentId?: number;
  orderNum?: number;
  url?: string;
  menuType?: string; // M 目录 C 菜单 F 按钮
  visible?: string; // 0 显示 1 隐藏
  perms?: string;
  icon?: string;
  status?: string; // 0 正常 1 停用
  isFrame?: boolean; // true 是否外链
  isCache?: boolean; // true 是否缓存
  query?: string;
  children?: SysMenu[];
  remark?: string;
}

/** Ztree 节点（菜单/部门树接口返回结构） */
export interface Ztree {
  id: number;
  pId: number; // 注意大写 I
  name: string;
  title?: string;
  /** 是否勾选（角色菜单分配时后端回填） */
  checked?: boolean;
  /** 是否展开 */
  open?: boolean;
  /** 是否禁止勾选（按钮等节点） */
  nocheck?: boolean;
  /** 子节点（前端构树时填充） */
  children?: Ztree[];
}

/** 菜单列表（不分页，返回全部，平铺结构，前端按 parentId 构树） */
export async function listMenu(params?: Partial<SysMenu>) {
  return request<SysMenu[]>('/system/menu/list', {
    method: 'POST',
    requestType: 'form',
    data: params || {},
  });
}

export async function addMenu(data: SysMenu) {
  return request<RobbyDataResult>('/system/menu/add', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

export async function updateMenu(data: SysMenu) {
  return request<RobbyDataResult>('/system/menu/edit', {
    method: 'POST',
    requestType: 'form',
    data,
  });
}

/** 删除菜单（GET /remove/{menuId}） */
export async function removeMenu(menuId: number) {
  return request<RobbyDataResult>(`/system/menu/remove/${menuId}`, {
    method: 'GET',
  });
}

/** 全部菜单树（用于父级选择） */
export async function menuTreeData() {
  return request<Ztree[]>('/system/menu/menuTreeData', {
    method: 'GET',
  });
}

/**
 * 角色菜单树（带勾选状态）。
 * - 编辑角色时传入 roleId，后端回填该角色已分配的菜单（checked=true）
 * - 新增角色时不传 roleId，返回全量菜单且均未勾选
 * 对应旧前端模板 system/role/{add,edit}.html 中的 #menuTrees ztree
 */
export async function roleMenuTreeData(roleId?: number) {
  return request<Ztree[]>('/system/menu/roleMenuTreeData', {
    method: 'GET',
    params: roleId != null ? { roleId } : undefined,
  });
}
