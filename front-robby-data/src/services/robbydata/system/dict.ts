import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

/** 字典类型（SysDictType） */
export interface SysDictType {
  dictId?: number;
  dictName?: string;
  dictType?: string;
  status?: string; // 0 正常 1 停用
  remark?: string;
  createTime?: string;
}

export interface DictTypeListParams {
  pageNum?: number;
  pageSize?: number;
  dictName?: string;
  dictType?: string;
  status?: string;
}

/** 字典数据（SysDictData） */
export interface SysDictData {
  dictCode?: number;
  dictSort?: number;
  dictLabel?: string;
  dictValue?: string;
  dictType?: string;
  cssClass?: string;
  listClass?: string; // 样式 default/primary/success/info/warning/danger
  isDefault?: string; // Y 是 N 否
  status?: string; // 0 正常 1 停用
  remark?: string;
  createTime?: string;
}

export interface DictDataListParams {
  pageNum?: number;
  pageSize?: number;
  dictType?: string;
  dictLabel?: string;
  status?: string;
}

// ============ 字典类型 ============
export async function listDictType(params: DictTypeListParams) {
  return request<RobbyDataTable<SysDictType>>('/system/dict/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}
export async function addDictType(data: SysDictType) {
  return request<RobbyDataResult>('/system/dict/add', { method: 'POST', requestType: 'form', data });
}
export async function updateDictType(data: SysDictType) {
  return request<RobbyDataResult>('/system/dict/edit', { method: 'POST', requestType: 'form', data });
}
export async function removeDictType(ids: string) {
  return request<RobbyDataResult>('/system/dict/remove', { method: 'POST', requestType: 'form', data: { ids } });
}
export async function refreshDictCache() {
  return request<RobbyDataResult>('/system/dict/refreshCache', { method: 'GET' });
}

// ============ 字典数据 ============
export async function listDictData(params: DictDataListParams) {
  return request<RobbyDataTable<SysDictData>>('/system/dict/data/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}
export async function addDictData(data: SysDictData) {
  return request<RobbyDataResult>('/system/dict/data/add', { method: 'POST', requestType: 'form', data });
}
export async function updateDictData(data: SysDictData) {
  return request<RobbyDataResult>('/system/dict/data/edit', { method: 'POST', requestType: 'form', data });
}
export async function removeDictData(ids: string) {
  return request<RobbyDataResult>('/system/dict/data/remove', { method: 'POST', requestType: 'form', data: { ids } });
}
