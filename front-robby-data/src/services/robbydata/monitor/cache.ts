import { request } from '@umijs/max';
import type { RobbyDataResult } from '../typings';

/** 清空指定缓存名 */
export async function clearCacheName(cacheName: string) {
  return request<RobbyDataResult>('/monitor/cache/clearCacheName', {
    method: 'POST', requestType: 'form', data: { cacheName },
  });
}

/** 清空指定缓存键 */
export async function clearCacheKey(cacheName: string, cacheKey: string) {
  return request<RobbyDataResult>('/monitor/cache/clearCacheKey', {
    method: 'POST', requestType: 'form', data: { cacheName, cacheKey },
  });
}

/** 清空全部缓存 */
export async function clearAllCache() {
  return request<RobbyDataResult>('/monitor/cache/clearAll', {
    method: 'GET',
  });
}
