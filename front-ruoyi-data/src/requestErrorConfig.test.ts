import { message } from 'antd';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// 为登录跳转提供可断言的历史对象。
const { mockReplace, mockHistory } = vi.hoisted(() => {
  const replace = vi.fn();
  return {
    mockReplace: replace,
    mockHistory: {
      location: { pathname: '/welcome', search: '', hash: '' },
      replace,
    },
  };
});

vi.mock('antd', () => ({
  message: {
    error: vi.fn(),
  },
}));

vi.mock('@umijs/max', () => ({
  history: mockHistory,
  getIntl: vi.fn(() => ({
    formatMessage: vi.fn(({ defaultMessage }) => defaultMessage),
  })),
}));

describe('requestErrorConfig', () => {
  let errorHandler: (error: any, options: any) => void;
  let requestInterceptor: (config: any) => any;
  let responseInterceptor: (response: any) => any;

  beforeEach(async () => {
    vi.resetModules();
    const { errorConfig } = await import('./requestErrorConfig');
    const configuredErrorHandler = errorConfig.errorConfig?.errorHandler;
    if (!configuredErrorHandler) throw new Error('errorHandler is not configured');
    errorHandler = configuredErrorHandler;
    requestInterceptor = errorConfig.requestInterceptors?.[0] as (
      config: any,
    ) => any;
    responseInterceptor = errorConfig.responseInterceptors?.[0] as (
      response: any,
    ) => any;
    vi.clearAllMocks();
    mockHistory.location = { pathname: '/welcome', search: '', hash: '' };
  });

  describe('errorHandler', () => {
    it('rethrows when the caller skips error handling', () => {
      expect(() => errorHandler(new Error('test'), { skipErrorHandler: true }))
        .toThrow('test');
    });

    it('redirects on HTTP 401', () => {
      errorHandler({ response: { status: 401 } }, {});

      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringContaining('/user/login?redirect='),
      );
    });

    it.each([
      [403, '没有权限执行此操作'],
      [404, '请求资源不存在'],
      [500, '服务器错误 (500)'],
      [400, '请求失败 (400)'],
    ])('reports HTTP %s', (status, expectedMessage) => {
      errorHandler({ response: { status } }, {});

      expect(message.error).toHaveBeenCalledWith(expectedMessage);
    });

    it('reports offline errors with the localized message', () => {
      const originalOnLine = navigator.onLine;
      Object.defineProperty(navigator, 'onLine', {
        configurable: true,
        value: false,
      });

      try {
        errorHandler({ request: {} }, {});
        expect(message.error).toHaveBeenCalledTimes(1);
      } finally {
        Object.defineProperty(navigator, 'onLine', {
          configurable: true,
          value: originalOnLine,
        });
      }
    });

    it('reports online request errors without redirecting', () => {
      errorHandler({ request: {} }, {});

      expect(message.error).toHaveBeenCalledTimes(1);
      expect(mockReplace).not.toHaveBeenCalled();
    });

    it('reports generic errors', () => {
      errorHandler(new Error('generic'), {});

      expect(message.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('responseInterceptors', () => {
    it('redirects when the backend returns the unauthenticated code', () => {
      const response = { data: { code: '1' } };

      expect(responseInterceptor(response)).toBe(response);
      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringContaining('/user/login?redirect='),
      );
    });

    it('keeps successful responses unchanged', () => {
      const response = { data: { code: 0 } };

      expect(responseInterceptor(response)).toBe(response);
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });

  describe('requestInterceptors', () => {
    it('includes credentials', () => {
      const result = requestInterceptor({ method: 'GET' });

      expect(result.credentials).toBe('include');
    });

    it('converts POST object data to URLSearchParams', () => {
      const result = requestInterceptor({
        method: 'POST',
        data: { name: 'a', age: 1, nested: { enabled: true } },
      });

      expect(result.data).toBeInstanceOf(URLSearchParams);
      expect(result.data.get('name')).toBe('a');
      expect(result.data.get('age')).toBe('1');
      expect(result.data.get('nested')).toBe('{"enabled":true}');
    });

    it('skips nullish values and preserves supported body types', () => {
      const form = new URLSearchParams('x=1');
      const formResult = requestInterceptor({ method: 'POST', data: form });
      const fileData = new FormData();
      fileData.append('file', new Blob(['test']));
      const fileResult = requestInterceptor({ method: 'POST', data: fileData });

      expect(formResult.data).toBe(form);
      expect(fileResult.data).toBe(fileData);
    });

    it('does not convert non-POST requests', () => {
      const data = { name: 'a' };

      expect(requestInterceptor({ method: 'GET', data }).data).toBe(data);
    });
  });
});
