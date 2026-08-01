import type { RequestOptions } from '@@/plugin-request/request';
import type { RequestConfig } from '@umijs/max';
import { getIntl, history } from '@umijs/max';
import { message } from 'antd';

// 前端登录页路径。
const loginPath = '/user/login';
// 防止多个请求同时失效时重复跳转。
let isRedirecting = false;

// 跳转到登录页并保留当前页面地址。
function redirectToLogin() {
  if (isRedirecting) return;
  isRedirecting = true;
  const { pathname, search, hash } = history.location;
  if (pathname !== loginPath) {
    history.replace(
      `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
    );
  }
  setTimeout(() => (isRedirecting = false), 1000);
}

export const errorConfig: RequestConfig = {
  // 请求拦截：自动转 POST body 为 URLSearchParams（后端 @RequestParam 绑定）
  requestInterceptors: [
    (config: RequestOptions) => {
      config.credentials = 'include';
      // 标记为 AJAX 请求：后端据此对未登录请求返回 401 JSON 而非 302
      config.headers = config.headers || {};
      config.headers['X-Requested-With'] = 'XMLHttpRequest';
      const method = (config.method || '').toLowerCase();
      if (
        method === 'post' &&
        config.data &&
        typeof config.data === 'object' &&
        !(config.data instanceof URLSearchParams) &&
        !(config.data instanceof FormData)
      ) {
        const form = new URLSearchParams();
        for (const [k, v] of Object.entries(
          config.data as Record<string, unknown>,
        )) {
          if (v != null)
            form.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
        }
        config.data = form;
      }
      return config;
    },
  ],

  // 响应拦截：后端未登录时 HTTP 200 + { code: "1" }（字符串），统一跳转登录页
  responseInterceptors: [
    (response) => {
      const data = (response as any)?.data;
      if (data && typeof data === 'object' && !Array.isArray(data) && data.code === '1')
        redirectToLogin();
      return response;
    },
  ],

  // HTTP 层错误处理
  errorConfig: {
    errorHandler: (error: any, opts: any) => {
      if (opts?.skipErrorHandler) throw error;
      if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          redirectToLogin();
        } else if (status === 403) {
          message.error('没有权限执行此操作');
        } else if (status === 404) {
          message.error('请求资源不存在');
        } else if (status >= 500) {
          message.error(`服务器错误 (${status})`);
        } else {
          message.error(`请求失败 (${status})`);
        }
      } else if (typeof navigator !== 'undefined' && !navigator.onLine) {
        message.error(
          getIntl().formatMessage({
            id: 'app.request.offline',
            defaultMessage: '网络不可用，请检查网络连接后重试。',
          }),
        );
      } else {
        message.error('请求异常，请重试');
      }
    },
  },
};
