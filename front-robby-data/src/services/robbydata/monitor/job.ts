import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

/** 定时任务实体（SysJob） */
export interface SysJob {
  jobId?: number;
  jobName?: string;
  jobGroup?: string;
  invokeTarget?: string;
  cronExpression?: string;
  misfirePolicy?: string;
  concurrent?: string; // 0 允许 1 禁止
  status?: string; // 0 正常 1 暂停
  nextValidTime?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;
}

export interface JobListParams {
  pageNum?: number;
  pageSize?: number;
  jobName?: string;
  jobGroup?: string;
  status?: string;
}

/** 分页查询任务列表 */
export async function listJob(params: JobListParams) {
  return request<RobbyDataTable<SysJob>>('/monitor/job/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

/** 新增任务 */
export async function addJob(data: SysJob) {
  return request<RobbyDataResult>('/monitor/job/add', {
    method: 'POST', requestType: 'form', data,
  });
}

/** 修改任务 */
export async function updateJob(data: SysJob) {
  return request<RobbyDataResult>('/monitor/job/edit', {
    method: 'POST', requestType: 'form', data,
  });
}

/** 删除任务 */
export async function removeJob(ids: string) {
  return request<RobbyDataResult>('/monitor/job/remove', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}

/** 修改任务状态 */
export async function changeJobStatus(data: { jobId: number; status: string }) {
  return request<RobbyDataResult>('/monitor/job/changeStatus', {
    method: 'POST', requestType: 'form', data,
  });
}

/** 立即执行一次 */
export async function runJob(data: { jobId: number; jobGroup: string }) {
  return request<RobbyDataResult>('/monitor/job/run', {
    method: 'POST', requestType: 'form', data,
  });
}

/** 校验 Cron 表达式 */
export async function checkCronExpressionIsValid(cronExpression: string) {
  return request<RobbyDataResult>('/monitor/job/checkCronExpressionIsValid', {
    method: 'POST', requestType: 'form', data: { cronExpression },
  });
}

/** 查询 Cron 表达式近10次执行时间 */
export async function queryCronExpression(cronExpression: string) {
  return request<RobbyDataResult<string[]>>('/monitor/job/queryCronExpression', {
    method: 'GET', params: { cronExpression },
  });
}

/** 导出任务列表 */
export async function exportJob(params: JobListParams) {
  return request<Blob>('/monitor/job/export', {
    method: 'POST', requestType: 'form', data: params,
    responseType: 'blob', skipErrorHandler: true,
  });
}
