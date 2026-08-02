import { request } from '@umijs/max';
import type { RuoYiDataResult } from '../typings';

/** 清空指定缓存名 */
export async function clearCacheName(cacheName: string) {
  return request<RuoYiDataResult>('/monitor/cache/clearCacheName', {
    method: 'POST', requestType: 'form', data: { cacheName },
  });
}

/** 清空指定缓存键 */
export async function clearCacheKey(cacheName: string, cacheKey: string) {
  return request<RuoYiDataResult>('/monitor/cache/clearCacheKey', {
    method: 'POST', requestType: 'form', data: { cacheName, cacheKey },
  });
}

/** 清空全部缓存 */
export async function clearAllCache() {
  return request<RuoYiDataResult>('/monitor/cache/clearAll', {
    method: 'GET',
  });
}
