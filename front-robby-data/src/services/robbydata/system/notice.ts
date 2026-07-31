import { request } from '@umijs/max';
import type { RobbyDataResult, RobbyDataTable } from '../typings';

/** 通知公告实体（SysNotice） */
export interface SysNotice {
  noticeId?: number;
  noticeTitle?: string;
  noticeType?: string; // 1 通知 2 公告
  noticeContent?: string;
  status?: string; // 0 正常 1 关闭
  isRead?: boolean;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;
}

export interface NoticeListParams {
  pageNum?: number;
  pageSize?: number;
  noticeTitle?: string;
  noticeType?: string;
  status?: string;
  createBy?: string;
}

/** 公告列表（分页） */
export async function listNotice(params: NoticeListParams) {
  return request<RobbyDataTable<SysNotice>>('/system/notice/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}

export async function addNotice(data: SysNotice) {
  return request<RobbyDataResult>('/system/notice/add', {
    method: 'POST', requestType: 'form', data,
  });
}

export async function updateNotice(data: SysNotice) {
  return request<RobbyDataResult>('/system/notice/edit', {
    method: 'POST', requestType: 'form', data,
  });
}

export async function removeNotice(ids: string) {
  return request<RobbyDataResult>('/system/notice/remove', {
    method: 'POST', requestType: 'form', data: { ids },
  });
}

/** 已读用户记录 */
export interface SysNoticeReadUser {
  userId?: number;
  loginName?: string;
  userName?: string;
  deptName?: string;
  phonenumber?: string;
  readTime?: string;
}

/** 分页查询已阅读某公告的用户列表 */
export async function listReadUsers(params: { noticeId: number; pageNum?: number; pageSize?: number; searchValue?: string }) {
  return request<RobbyDataTable<SysNoticeReadUser>>('/system/notice/readUsers/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}
