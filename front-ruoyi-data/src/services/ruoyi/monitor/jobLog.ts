import { request } from '@umijs/max';
import type { RuoYiDataResult, RuoYiDataTable } from '../typings';

/** 定时任务日志实体（SysJobLog） */
export interface SysJobLog {
  jobLogId?: number;
  jobName?: string;
  jobGroup?: string;
  invokeTarget?: string;
  jobMessage?: string;
  status?: string; // 0 正常 1 失败
  exceptionInfo?: string;
  startTime?: string;
  endTime?: string;
  createTime?: string;
}

export interface JobLogListParams {
  pageNum?: number;
  pageSize?: number;
  jobName?: string;
  jobGroup?: string;
  status?: string;
}

/** 分页查询任务日志 */
export async function listJobLog(params: JobLogListParams) {
  return request<RuoYiDataTable<SysJobLog>>('/monitor/jobLog/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

/** 删除日志 */
export async function removeJobLog(ids: string) {
  return request<RuoYiDataResult>('/monitor/jobLog/remove', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}

/** 清空所有日志 */
export async function cleanJobLog() {
  return request<RuoYiDataResult>('/monitor/jobLog/clean', {
    method: 'POST', requestType: 'form',
  });
}

/** 导出日志 */
export async function exportJobLog(params: JobLogListParams) {
  return request<Blob>('/monitor/jobLog/export', {
    method: 'POST', requestType: 'form', data: params,
    responseType: 'blob', skipErrorHandler: true,
  });
}
