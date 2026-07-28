import { request } from '@umijs/max';
import type { RobbyDataResult, ServerInfo } from '../typings';

/**
 * 获取服务器硬件 / 运行时信息
 * 对接 RuoYi 标准 `GET /monitor/server`，响应为 AjaxResult { code, msg, data: ServerInfo }。
 * 该接口需 `monitor:server:list` 权限（通常仅 admin 可用），无权限时后端返回 403。
 * 使用 skipErrorHandler，由调用方按 403/其它错误分别友好提示。
 */
export async function getServer() {
  return request<RobbyDataResult<ServerInfo>>('/monitor/server', {
    method: 'GET',
    skipErrorHandler: true,
  });
}
