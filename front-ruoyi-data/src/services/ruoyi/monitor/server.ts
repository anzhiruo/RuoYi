import { request } from '@umijs/max';
import type { RuoYiDataResult, ServerInfo } from '../typings';

/**
 * 获取服务器硬件 / 运行时信息
 * 对接后端新增的纯数据接口 `GET /monitor/server/info`，
 * 响应为 AjaxResult { code: 0, msg, data: ServerInfo }。
 * 后端已做单位换算：CPU 字段为百分比，内存为 GB，JVM 为 MB，磁盘为格式化字符串。
 * 该接口需 `monitor:server:view` 权限（通常仅 admin 可用），无权限时后端返回 403。
 * 使用 skipErrorHandler，由调用方按 403/其它错误分别友好提示。
 */
export async function getServer() {
  return request<RuoYiDataResult<ServerInfo>>('/monitor/server/info', {
    method: 'GET',
    skipErrorHandler: true,
  });
}
