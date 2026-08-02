import { request } from '@umijs/max';
import type { CurrentUser, RuoYiDataResult } from '../typings';

/** 个人中心用户信息（含角色组、岗位组、创建时间等扩展字段） */
export interface ProfileUser extends CurrentUser {
  roleGroup?: string; // 角色组（逗号分隔的角色名称）
  postGroup?: string; // 岗位组（逗号分隔的岗位名称）
  createTime?: string;
  remark?: string;
}

/** 修改个人资料参数 */
export interface UpdateProfileParams {
  userName: string;
  phonenumber?: string;
  email?: string;
  sex?: string; // 0 男 1 女 2 未知
}

/** 修改密码参数 */
export interface UpdatePwdParams {
  oldPassword: string;
  newPassword: string;
}

/**
 * 获取个人中心详细信息
 * @see RuoYiData GET /system/user/profile
 */
export async function getProfile() {
  return request<RuoYiDataResult<ProfileUser>>('/system/user/profile', {
    method: 'GET',
  });
}

/**
 * 修改个人基本资料（用户名/手机/邮箱/性别）
 * @see RuoYiData PUT /system/user/profile
 */
export async function updateProfile(params: UpdateProfileParams) {
  return request<RuoYiDataResult>('/system/user/profile', {
    method: 'PUT',
    requestType: 'form',
    data: params,
  });
}

/**
 * 修改登录密码
 * @see RuoYiData PUT /system/user/profile/updatePwd
 */
export async function updatePwd(params: UpdatePwdParams) {
  return request<RuoYiDataResult>('/system/user/profile/updatePwd', {
    method: 'PUT',
    params: params,
  });
}

/**
 * 上传头像
 * @see RuoYiData POST /system/user/profile/avatar（multipart/form-data）
 * @returns 返回 imgUrl 字段为头像地址
 */
export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append('avatarfile', file);
  return request<RuoYiDataResult<{ imgUrl: string }>>(
    '/system/user/profile/avatar',
    {
      method: 'POST',
      data: formData,
      // 不设 requestType：传 FormData 时浏览器自动设置 multipart/form-data + boundary
    },
  );
}
