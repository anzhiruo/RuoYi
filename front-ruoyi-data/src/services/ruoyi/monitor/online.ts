import { request } from '@umijs/max';
import type { RuoYiDataResult, RuoYiDataTable } from '../typings';

/** 在线用户实体（SysUserOnline） */
export interface SysUserOnline {
  sessionId?: string;
  loginName?: string;
  deptName?: string;
  ipaddr?: string;
  loginLocation?: string;
  browser?: string;
  os?: string;
  status?: string; // on_line / off_line
  startTimestamp?: string;
  lastAccessTime?: string;
  expireTime?: string;
  loginNameStr?: string;
}

export interface OnlineListParams {
  pageNum?: number;
  pageSize?: number;
  loginName?: string;
  ipaddr?: string;
}

export async function listOnline(params: OnlineListParams) {
  return request<RuoYiDataTable<SysUserOnline>>('/monitor/online/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

export async function forceLogout(ids: string) {
  return request<RuoYiDataResult>('/monitor/online/batchForceLogout', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}
