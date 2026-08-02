import { request } from '@umijs/max';
import type { GetInfoResult, LoginParams, RuoYiDataResult } from './typings';

/** dev 走代理前缀，prod 同域部署为空 */
const API_PREFIX = process.env.NODE_ENV === 'development' ? '/dev-api' : '';

/**
 * 获取当前登录用户信息（含角色、权限码）
 * 供 getInitialState 调用。响应平铺在 AjaxResult 顶层。
 */
export async function getInfo(options?: { skipErrorHandler?: boolean }) {
  return request<GetInfoResult>('/getInfo', {
    method: 'GET',
    skipErrorHandler: true,
    ...(options || {}),
  });
}

/**
 * 登录（POST form 表单，对接 RuoYiData /login）
 */
export async function login(body: LoginParams, options?: { skipErrorHandler?: boolean }) {
  return request<RuoYiDataResult>('/login', {
    method: 'POST',
    requestType: 'form',
    data: body,
    skipErrorHandler: true,
    ...(options || {}),
  });
}

/**
 * 注册（POST form 表单，对接 /register）
 */
export async function register(
  body: { loginName: string; password: string; userName?: string },
  options?: { skipErrorHandler?: boolean },
) {
  return request<RuoYiDataResult>('/register', {
    method: 'POST',
    requestType: 'form',
    data: body,
    skipErrorHandler: true,
    ...(options || {}),
  });
}

/**
 * 登出（GET /logout，Shiro 销毁 session）
 */
export async function logout(options?: { skipErrorHandler?: boolean }) {
  return request<RuoYiDataResult>('/logout', {
    method: 'GET',
    skipErrorHandler: true,
    ...(options || {}),
  });
}

/**
 * 获取验证码图片地址（算术验证码）
 * 直接作为 <img src> 使用，答案存在后端 Session 中。
 * 加时间戳防止缓存。
 */
export function getCaptchaUrl() {
  return `${API_PREFIX}/captcha/captchaImage?type=math&t=${Date.now()}`;
}
