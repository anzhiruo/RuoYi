/**
 * 开发环境代理：/dev-api/** → http://localhost:80
 * - 去掉 /dev-api 前缀
 * - 拦截 3xx 重定向，避免跨端口 CORS
 */
export default {
  dev: {
    '/dev-api/': {
      target: 'http://localhost:80',
      changeOrigin: true,
      pathRewrite: { '^/dev-api': '' },
      /*
       * 将后端重定向转换为 401，交由前端错误处理器处理。
       */
      onProxyRes: rewriteUnauthorizedRedirect,
    },
  },
};

/**
 * 将未登录时的后端重定向转换为前端可处理的 401 响应。
 */
function rewriteUnauthorizedRedirect(proxyRes: {
  statusCode?: number;
  headers?: Record<string, string | string[] | undefined>;
}): void {
  const statusCode = proxyRes.statusCode;
  // 304 是缓存重验证的正常响应，不是未登录
  if (statusCode == null || statusCode === 304 || statusCode < 300 || statusCode >= 400) return;

  if (proxyRes.headers) delete proxyRes.headers.location;
  proxyRes.statusCode = 401;
}
