/**
 * @name 代理配置
 * @description 开发环境下把 /dev-api/** 代理到 RobbyData 后端（http://localhost:80），
 * 同源访问可正常携带 Session Cookie（Shiro 鉴权），无需后端配置 CORS。
 * pathRewrite 去掉 /dev-api 前缀，因为 RobbyData 接口直接挂在根 context-path 下。
 * @doc https://umijs.org/docs/guides/proxy
 */
export default {
  dev: {
    '/dev-api/': {
      target: 'http://localhost:80',
      changeOrigin: true,
      pathRewrite: { '^/dev-api': '' },
    },
  },
};
