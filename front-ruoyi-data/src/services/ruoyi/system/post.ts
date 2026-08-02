import { request } from '@umijs/max';
import type { RuoYiDataResult, RuoYiDataTable } from '../typings';

/** 岗位实体（SysPost） */
export interface SysPost {
  postId?: number;
  postCode?: string;
  postName?: string;
  postSort?: number;
  status?: string; // 0 正常 1 停用
  remark?: string;
  createTime?: string;
}

export interface PostListParams {
  pageNum?: number;
  pageSize?: number;
  postCode?: string;
  postName?: string;
  status?: string;
}

export async function listPost(params: PostListParams) {
  return request<RuoYiDataTable<SysPost>>('/system/post/list', {
    method: 'POST', requestType: 'form', data: params,
  });
}
export async function addPost(data: SysPost) {
  return request<RuoYiDataResult>('/system/post/add', { method: 'POST', requestType: 'form', data });
}
export async function updatePost(data: SysPost) {
  return request<RuoYiDataResult>('/system/post/edit', { method: 'POST', requestType: 'form', data });
}
export async function removePost(ids: string) {
  return request<RuoYiDataResult>('/system/post/remove', { method: 'POST', requestType: 'form', data: { ids } });
}
