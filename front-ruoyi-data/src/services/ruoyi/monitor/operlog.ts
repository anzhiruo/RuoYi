import { request } from '@umijs/max';
import type { RuoYiDataResult, RuoYiDataTable } from '../typings';

/** 操作日志实体（SysOperLog） */
export interface SysOperLog {
  operId?: number;
  title?: string;
  businessType?: number; // 0=其它 1=新增 2=修改 3=删除 4=授权 5=导出 6=导入 7=强退 8=生成代码 9=清空数据
  method?: string;
  requestMethod?: string;
  operatorType?: number; // 0=其它 1=后台用户 2=手机端用户
  operName?: string;
  deptName?: string;
  operUrl?: string;
  operIp?: string;
  operLocation?: string;
  operParam?: string;
  jsonResult?: string;
  status?: number; // 0=正常 1=异常
  errorMsg?: string;
  operTime?: string;
  costTime?: number;
}

export interface OperlogListParams {
  pageNum?: number;
  pageSize?: number;
  title?: string;
  businessType?: number;
  operName?: string;
  status?: number;
  operTime?: string;
}

export async function listOperlog(params: OperlogListParams) {
  return request<RuoYiDataTable<SysOperLog>>('/monitor/operlog/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

export async function removeOperlog(ids: string) {
  return request<RuoYiDataResult>('/monitor/operlog/remove', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}

export async function cleanOperlog() {
  return request<RuoYiDataResult>('/monitor/operlog/clean', {
    method: 'POST', requestType: 'form',
  });
}

/** 导出操作日志（返回文件流，由调用方触发下载） */
export async function exportOperlog(params: OperlogListParams) {
  return request<Blob>('/monitor/operlog/export', {
    method: 'POST', requestType: 'form', data: params,
    responseType: 'blob', skipErrorHandler: true,
  });
}
