import type { RequestOptions } from '@@/plugin-request/request';
import type { RequestConfig } from '@umijs/max';
import { getIntl, history } from '@umijs/max';
import { message, notification } from 'antd';

/**
 * RobbyData 后端统一响应结构
 * - AjaxResult:  { code: 0|500|301, msg, data? }
 * - TableDataInfo: { code: 0, msg, rows, total }
 * - 未登录(Ajax): { code: "1", msg: "未登录或登录超时..." }  注意 code 是字符串 "1"
 */
interface RobbyDataResponse {
  code?: number | string;
  msg?: string;
  data?: unknown;
  rows?: unknown[];
  total?: number;
}

// 未登录时的跳转锁，避免并发请求重复跳转
let isRedirecting = false;
const loginPath = '/user/login';

function redirectToLogin() {
  if (isRedirecting) return;
  isRedirecting = true;
  const { pathname, search, hash } = history.location;
  if (pathname !== loginPath) {
    history.replace(
      `${loginPath}?redirect=${encodeURIComponent(pathname + search + hash)}`,
    );
  }
  setTimeout(() => {
    isRedirecting = false;
  }, 1000);
}

/**
 * @name 请求错误处理（适配 RobbyData 后端）
 * @doc https://umijs.org/docs/max/request#配置
 */
export const errorConfig: RequestConfig = {
  errorConfig: {
    // 业务错误抛出：code !== 0 视为失败
    errorThrower: (res) => {
      const resp = res as unknown as RobbyDataResponse;
      const code = resp?.code;
      // RobbyData 约定：数字 0 表示成功；字符串 "1" 表示未登录
      if (code !== 0 && code !== '0') {
        const error: any = new Error(resp?.msg || '操作失败');
        error.name = 'BizError';
        error.info = {
          code,
          msg: resp?.msg,
          data: resp?.data,
        };
        throw error;
      }
    },
    // 错误接收及处理
    errorHandler: (error: any, opts: any) => {
      if (opts?.skipErrorHandler) throw error;

      if (error.name === 'BizError') {
        const info = error.info || {};
        const code = info.code;
        const msg = info.msg || '操作失败';
        // 未登录（code 为字符串 "1"）
        if (code === '1' || code === 401) {
          message.warning(msg);
          redirectToLogin();
          throw error;
        }
        // 权限不足
        if (code === 403) {
          message.error('没有权限执行此操作');
          throw error;
        }
        // 其他业务错误
        message.error(msg);
        throw error;
      }

      // Axios 层错误
      if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          message.warning('登录已失效，请重新登录');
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
      } else if (error.request) {
        // 收到响应但解析失败（如未登录被重定向到登录页 HTML）
        message.error('登录已失效，请重新登录');
        redirectToLogin();
      } else {
        message.error('请求异常，请重试');
      }
    },
  },

  // 请求拦截器
  requestInterceptors: [
    (config: RequestOptions) => {
      // RobbyData 基于 Shiro Session+Cookie，同源代理模式下默认携带 Cookie。
      // 显式开启 withCredentials 以防跨域部署场景。
      config.credentials = 'include';
      // RobbyData 后端多为 POST form 表单（@RequestParam 绑定），把普通对象 data
      // 转为 URLSearchParams，避免默认 JSON body 导致后端收不到参数。
      const method = (config.method || '').toLowerCase();
      if (
        method === 'post' &&
        config.data &&
        typeof config.data === 'object' &&
        !(config.data instanceof URLSearchParams) &&
        !(config.data instanceof FormData)
      ) {
        const form = new URLSearchParams();
        Object.entries(config.data as Record<string, unknown>).forEach(
          ([k, v]) => {
            if (v !== undefined && v !== null) {
              form.append(
                k,
                typeof v === 'object' ? JSON.stringify(v) : String(v),
              );
            }
          },
        );
        config.data = form;
      }
      return config;
    },
  ],

  // 响应拦截器
  responseInterceptors: [
    (response) => {
      return response;
    },
  ],
};
