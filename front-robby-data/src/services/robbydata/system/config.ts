import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

/** 参数配置实体（SysConfig） */
export interface SysConfig {
  configId?: number;
  configName?: string;
  configKey?: string;
  configValue?: string;
  configType?: string; // Y 内置参数 N 用户参数
  status?: string; // 0 正常 1 停用
  remark?: string;
  createTime?: string;
}

export interface ConfigListParams {
  pageNum?: number;
  pageSize?: number;
  configName?: string;
  configKey?: string;
  configType?: string;
}

/** 参数配置列表（分页） */
export async function listConfig(params: ConfigListParams) {
  return request<RobbyDataTable<SysConfig>>('/system/config/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

export async function addConfig(data: SysConfig) {
  return request<RobbyDataResult>('/system/config/add', {
    method: 'POST', requestType: 'form', data,
  });
}

export async function updateConfig(data: SysConfig) {
  return request<RobbyDataResult>('/system/config/edit', {
    method: 'POST', requestType: 'form', data,
  });
}

export async function removeConfig(ids: string) {
  return request<RobbyDataResult>('/system/config/remove', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}

/** 导出参数配置（返回文件流，由调用方触发下载） */
export async function exportConfig(params: Partial<ConfigListParams>) {
  return request<Blob>('/system/config/export', {
    method: 'POST', requestType: 'form', data: params,
    responseType: 'blob', skipErrorHandler: true,
  });
}

export async function refreshConfigCache() {
  return request<RobbyDataResult>('/system/config/refreshCache', { method: 'GET' });
}

/** 校验参数键名唯一 */
export async function checkConfigKeyUnique(configKey: string, configId?: number) {
  return request<boolean>('/system/config/checkConfigKeyUnique', {
    method: 'POST', requestType: 'form',
    data: { configKey, configId: configId || '' },
  });
}
