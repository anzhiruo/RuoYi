import { message, notification } from 'antd';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// vi.mock factory 会被提升到顶部执行，因此用 vi.hoisted 声明其依赖的变量
const { mockReplace, mockHistory } = vi.hoisted(() => {
  const fn = vi.fn();
  return {
    mockReplace: fn,
    mockHistory: {
      location: { pathname: '/welcome', search: '', hash: '' },
      replace: fn,
    },
  };
});

vi.mock('antd', () => ({
  message: {
    warning: vi.fn(),
    error: vi.fn(),
    success: vi.fn(),
  },
  notification: {
    open: vi.fn(),
  },
}));

vi.mock('@umijs/max', () => ({
  history: mockHistory,
  getIntl: vi.fn(() => ({
    formatMessage: vi.fn(({ defaultMessage }) => defaultMessage),
  })),
}));

describe('requestErrorConfig', () => {
  let errorThrower: NonNullable<
    NonNullable<
      typeof import('./requestErrorConfig')['errorConfig']['errorConfig']
    >['errorThrower']
  >;
  let errorHandler: NonNullable<
    NonNullable<
      typeof import('./requestErrorConfig')['errorConfig']['errorConfig']
    >['errorHandler']
  >;
  let interceptor: (config: any) => any;

  beforeEach(async () => {
    // 重新加载模块以重置内部的 isRedirecting 锁
    vi.resetModules();
    const { errorConfig } = await import('./requestErrorConfig');
    // biome-ignore lint/style/noNonNullAssertion: config handlers are always defined
    errorThrower = errorConfig.errorConfig!.errorThrower!;
    // biome-ignore lint/style/noNonNullAssertion: config handlers are always defined
    errorHandler = errorConfig.errorConfig!.errorHandler!;
    interceptor = errorConfig.requestInterceptors?.[0] as (config: any) => any;
    vi.clearAllMocks();
    mockHistory.location = { pathname: '/welcome', search: '', hash: '' };
  });

  describe('errorThrower', () => {
    it('should throw when code !== 0', () => {
      const response = { code: 500, msg: '操作失败', data: null };
      expect(() => {
        errorThrower(response);
      }).toThrow('操作失败');
    });

    it('should not throw when code === 0', () => {
      const response = { code: 0, msg: 'ok', data: { id: 1 } };
      expect(() => {
        errorThrower(response);
      }).not.toThrow();
    });

    it('should not throw when code === "0" (string)', () => {
      const response = { code: '0', msg: 'ok' };
      expect(() => {
        errorThrower(response);
      }).not.toThrow();
    });

    it('should throw BizError with code/msg/data info', () => {
      const response = { code: 500, msg: 'Forbidden', data: { detail: 'x' } };
      expect.assertions(4);
      try {
        errorThrower(response);
      } catch (error: any) {
        expect(error.name).toBe('BizError');
        expect(error.info.code).toBe(500);
        expect(error.info.msg).toBe('Forbidden');
        expect(error.info.data).toEqual({ detail: 'x' });
      }
    });

    it('should use default message when msg missing', () => {
      const response = { code: 500 };
      expect(() => {
        errorThrower(response);
      }).toThrow('操作失败');
    });
  });

  describe('errorHandler', () => {
    it('should rethrow error when skipErrorHandler is true', () => {
      const error = new Error('Test error');
      const opts = { skipErrorHandler: true };
      expect(() => {
        errorHandler(error, opts);
      }).toThrow('Test error');
    });

    it('should warn and redirect to login when BizError code is "1" (unauthenticated)', () => {
      const error: any = new Error('未登录');
      error.name = 'BizError';
      error.info = { code: '1', msg: '未登录或登录超时', data: undefined };

      expect(() => {
        errorHandler(error, {});
      }).toThrow();
      expect(message.warning).toHaveBeenCalledWith('未登录或登录超时');
      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringContaining('/user/login?redirect='),
      );
    });

    it('should warn and redirect when BizError code is 401', () => {
      const error: any = new Error('401');
      error.name = 'BizError';
      error.info = { code: 401, msg: '未授权', data: undefined };

      expect(() => {
        errorHandler(error, {});
      }).toThrow();
      expect(message.warning).toHaveBeenCalledWith('未授权');
      expect(mockReplace).toHaveBeenCalled();
    });

    it('should show error when BizError code is 403', () => {
      const error: any = new Error('forbidden');
      error.name = 'BizError';
      error.info = { code: 403, msg: '无权', data: undefined };

      expect(() => {
        errorHandler(error, {});
      }).toThrow();
      expect(message.error).toHaveBeenCalledWith('没有权限执行此操作');
    });

    it('should show error msg for other BizError codes', () => {
      const error: any = new Error('biz');
      error.name = 'BizError';
      error.info = { code: 500, msg: '业务异常', data: undefined };

      expect(() => {
        errorHandler(error, {});
      }).toThrow();
      expect(message.error).toHaveBeenCalledWith('业务异常');
    });

    it('should handle axios 401 response', () => {
      const error: any = new Error('axios');
      error.response = { status: 401 };

      errorHandler(error, {});

      expect(message.warning).toHaveBeenCalledWith('登录已失效，请重新登录');
      expect(mockReplace).toHaveBeenCalled();
    });

    it('should handle axios 403 response', () => {
      const error: any = new Error('axios');
      error.response = { status: 403 };

      errorHandler(error, {});

      expect(message.error).toHaveBeenCalledWith('没有权限执行此操作');
    });

    it('should handle axios 404 response', () => {
      const error: any = new Error('axios');
      error.response = { status: 404 };

      errorHandler(error, {});

      expect(message.error).toHaveBeenCalledWith('请求资源不存在');
    });

    it('should handle axios 500 response', () => {
      const error: any = new Error('axios');
      error.response = { status: 500 };

      errorHandler(error, {});

      expect(message.error).toHaveBeenCalledWith('服务器错误 (500)');
    });

    it('should handle other axios status (e.g. 400)', () => {
      const error: any = new Error('axios');
      error.response = { status: 400 };

      errorHandler(error, {});

      expect(message.error).toHaveBeenCalledWith('请求失败 (400)');
    });

    it('should handle offline error', () => {
      const error: any = new Error('net');
      error.request = {};
      const originalOnLine = navigator.onLine;
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      try {
        errorHandler(error, {});

        expect(message.error).toHaveBeenCalledWith(
          '网络不可用，请检查网络连接后重试。',
        );
      } finally {
        Object.defineProperty(navigator, 'onLine', {
          writable: true,
          value: originalOnLine,
        });
      }
    });

    it('should handle request error with no response (online) as unauthenticated', () => {
      const error: any = new Error('req');
      error.request = {};

      errorHandler(error, {});

      expect(message.error).toHaveBeenCalledWith('登录已失效，请重新登录');
      expect(mockReplace).toHaveBeenCalled();
    });

    it('should handle generic error with no response/request', () => {
      const error: any = new Error('generic');

      errorHandler(error, {});

      expect(message.error).toHaveBeenCalledWith('请求异常，请重试');
    });
  });

  describe('requestInterceptors', () => {
    it('should set credentials to include', () => {
      const config: any = {
        url: 'https://api.example.com/users',
        method: 'GET',
      };
      const result = interceptor(config);
      expect(result.credentials).toBe('include');
    });

    it('should convert POST object data to URLSearchParams', () => {
      const config: any = {
        url: '/api/x',
        method: 'POST',
        data: { name: 'a', age: 1 },
      };
      const result = interceptor(config);
      expect(result.data).toBeInstanceOf(URLSearchParams);
      expect(result.data.get('name')).toBe('a');
      expect(result.data.get('age')).toBe('1');
    });

    it('should not convert GET data', () => {
      const config: any = {
        url: '/api/x',
        method: 'GET',
        data: { name: 'a' },
      };
      const result = interceptor(config);
      expect(result.data).toEqual({ name: 'a' });
    });

    it('should not convert URLSearchParams data', () => {
      const form = new URLSearchParams();
      form.append('x', '1');
      const config: any = { url: '/api/x', method: 'POST', data: form };
      const result = interceptor(config);
      expect(result.data).toBe(form);
    });

    it('should not convert FormData data', () => {
      const fd = new FormData();
      fd.append('x', '1');
      const config: any = { url: '/api/x', method: 'POST', data: fd };
      const result = interceptor(config);
      expect(result.data).toBe(fd);
    });

    it('should skip null/undefined values and stringify object values', () => {
      const config: any = {
        url: '/api/x',
        method: 'POST',
        data: { a: undefined, b: null, c: { d: 1 }, e: 'str' },
      };
      const result = interceptor(config);
      expect(result.data.get('a')).toBeNull();
      expect(result.data.get('b')).toBeNull();
      expect(result.data.get('c')).toBe(JSON.stringify({ d: 1 }));
      expect(result.data.get('e')).toBe('str');
    });

    it('should treat empty method as non-post and only set credentials', () => {
      const config: any = { url: '/api/x', data: { a: 1 } };
      const result = interceptor(config);
      expect(result.data).toEqual({ a: 1 });
      expect(result.credentials).toBe('include');
    });
  });
});
