import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

/** 登录日志实体（SysLogininfor） */
export interface SysLogininfor {
  infoId?: number;
  loginName?: string;
  ipaddr?: string;
  loginLocation?: string;
  browser?: string;
  os?: string;
  status?: string; // 0 成功 1 失败
  msg?: string;
  loginTime?: string;
}

export interface LogininforListParams {
  pageNum?: number;
  pageSize?: number;
  loginName?: string;
  ipaddr?: string;
  status?: string;
}

export async function listLogininfor(params: LogininforListParams) {
  return request<RobbyDataTable<SysLogininfor>>('/monitor/logininfor/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

export async function removeLogininfor(ids: string) {
  return request<RobbyDataResult>('/monitor/logininfor/remove', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}

export async function cleanLogininfor() {
  return request<RobbyDataResult>('/monitor/logininfor/clean', {
    method: 'POST', requestType: 'form',
  });
}

/** 导出登录日志（返回文件流，由调用方触发下载） */
export async function exportLogininfor(params: LogininforListParams) {
  return request<Blob>('/monitor/logininfor/export', {
    method: 'POST', requestType: 'form', data: params,
    responseType: 'blob', skipErrorHandler: true,
  });
}

export async function unlockAccount(loginName: string) {
  return request<RobbyDataResult>('/monitor/logininfor/unlock', {
    method: 'POST', requestType: 'form', data: { loginName },
  });
}
