import { LockOutlined, UserOutlined } from '@ant-design/icons';
import {
  PageContainer,
  ProForm,
  type ProFormInstance,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-components';
import { history, useModel } from '@umijs/max';
import type { DescriptionsProps, TabsProps, UploadProps } from 'antd';
import { App, Avatar, Card, Col, Descriptions, Row, Tabs, Upload } from 'antd';
import React, { startTransition, useRef, useState } from 'react';
import AvatarCropModal from './components/AvatarCropModal';
import { logout } from '@/services/robbydata/login';
import {
  type ProfileUser,
  type UpdateProfileParams,
  updateProfile,
  updatePwd,
  uploadAvatar,
} from '@/services/robbydata/system/profile';

/** dev 走代理前缀，prod 同域部署为空（与 request baseURL 一致） */
const API_PREFIX = process.env.NODE_ENV === 'development' ? '/dev-api' : '';

const SEX_OPTIONS = [
  { value: '0', label: '男' },
  { value: '1', label: '女' },
  { value: '2', label: '未知' },
];
const SEX_MAP: Record<string, string> = { '0': '男', '1': '女', '2': '未知' };

/** 头像地址：完整 URL 直接用，相对路径拼接代理前缀 */
function getAvatarUrl(avatar?: string): string | undefined {
  if (!avatar) return undefined;
  if (/^https?:\/\//.test(avatar)) return avatar;
  return `${API_PREFIX}${avatar.startsWith('/') ? '' : '/'}${avatar}`;
}

const ProfilePage: React.FC = () => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const { message } = App.useApp();
  const currentUser = initialState?.currentUser as ProfileUser | undefined;
  const pwdFormRef = useRef<ProFormInstance | undefined>(undefined);
  // 头像裁剪
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  /** 更新顶部 currentUser（保持已有字段，覆盖传入字段） */
  const syncCurrentUser = (patch: Partial<ProfileUser>) => {
    startTransition(() => {
      setInitialState((s) => ({
        ...s,
        currentUser: s?.currentUser
          ? { ...s.currentUser, ...patch }
          : s?.currentUser,
      }));
    });
  };

  /** 头像上传（裁剪后提交） */
  const handleCropComplete = async (croppedBlob: Blob) => {
    setCropSrc(null);
    try {
      const file = new File([croppedBlob], 'avatar.jpg', { type: 'image/jpeg' });
      const res = await uploadAvatar(file);
      if (res.code === 0 && res.data?.imgUrl) {
        syncCurrentUser({ avatar: res.data.imgUrl });
        message.success('头像更新成功');
        return;
      }
      message.error(res.msg || '头像上传失败');
    } catch {
      message.error('头像上传失败');
    }
  };

  /** 头像上传（自定义请求，先裁剪再上传） */
  const handleAvatarUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onError } = options;
    try {
      const reader = new FileReader();
      reader.onload = () => {
        setCropSrc(reader.result as string);
      };
      reader.onerror = () => {
        message.error('读取图片失败');
        onError?.(new Error('读取图片失败'));
      };
      reader.readAsDataURL(file as File);
    } catch (err) {
      message.error('头像上传失败');
      onError?.(err as Error);
    }
  };

  /** 限制图片类型与大小（2MB 内） */
  const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('仅支持上传图片文件');
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > 2) {
      message.error('图片大小不能超过 2MB');
      return Upload.LIST_IGNORE;
    }
    return false; // 阻止自动上传，交给 customRequest
  };

  /** 提交基本资料 */
  const handleProfileSubmit = async (
    values: UpdateProfileParams,
  ): Promise<boolean> => {
    try {
      const res = await updateProfile(values);
      if (res.code === 0) {
        message.success('修改成功');
        syncCurrentUser({
          userName: values.userName,
          phonenumber: values.phonenumber,
          email: values.email,
          sex: values.sex,
        });
        return true;
      }
      message.error(res.msg || '修改失败');
      return false;
    } catch {
      message.error('修改失败');
      return false;
    }
  };

  /** 提交修改密码 */
  const handlePwdSubmit = async (values: {
    oldPassword: string;
    newPassword: string;
  }): Promise<boolean> => {
    if (values.oldPassword === values.newPassword) {
      message.error('新密码不能与旧密码相同');
      return false;
    }
    try {
      const res = await updatePwd(values);
      if (res.code === 0) {
        message.success('密码修改成功，请重新登录');
        // 修改密码后强制重新登录，确保 token 刷新
        await logout();
        startTransition(() => {
          setInitialState((s) => ({
            ...s,
            currentUser: undefined,
            roles: [],
            permissions: [],
          }));
        });
        history.replace('/user/login');
        return true;
      }
      message.error(res.msg || '密码修改失败');
      return false;
    } catch {
      message.error('密码修改失败');
      return false;
    }
  };

  const descriptionItems: DescriptionsProps['items'] = [
    {
      key: 'loginName',
      label: '登录账号',
      children: currentUser?.loginName || '-',
    },
    {
      key: 'userName',
      label: '用户姓名',
      children: currentUser?.userName || '-',
    },
    {
      key: 'dept',
      label: '所属部门',
      children: currentUser?.dept?.deptName || '-',
    },
    {
      key: 'phonenumber',
      label: '手机号码',
      children: currentUser?.phonenumber || '-',
    },
    {
      key: 'email',
      label: '邮箱',
      children: currentUser?.email || '-',
    },
    {
      key: 'sex',
      label: '性别',
      children: (currentUser?.sex && SEX_MAP[currentUser.sex]) || '-',
    },
    {
      key: 'createTime',
      label: '创建时间',
      children: currentUser?.createTime || '-',
    },
  ];

  const tabItems: TabsProps['items'] = [
    {
      key: 'base',
      label: '基本资料',
      children: (
        <ProForm<UpdateProfileParams>
          layout="vertical"
          initialValues={{
            userName: currentUser?.userName,
            phonenumber: currentUser?.phonenumber,
            email: currentUser?.email,
            sex: currentUser?.sex ?? '0',
          }}
          onFinish={handleProfileSubmit}
          submitter={{
            searchConfig: { submitText: '保存', resetText: '重置' },
            resetButtonProps: { style: { marginLeft: 8 } },
          }}
        >
          <ProFormText
            name="userName"
            label="用户姓名"
            placeholder="请输入用户姓名"
            rules={[{ required: true, message: '请输入用户姓名' }]}
          />
          <ProFormText
            name="phonenumber"
            label="手机号码"
            placeholder="请输入手机号码"
            rules={[
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码' },
            ]}
          />
          <ProFormText
            name="email"
            label="邮箱"
            placeholder="请输入邮箱"
            rules={[{ type: 'email', message: '请输入正确的邮箱地址' }]}
          />
          <ProFormSelect name="sex" label="性别" options={SEX_OPTIONS} />
        </ProForm>
      ),
    },
    {
      key: 'password',
      label: '修改密码',
      children: (
        <ProForm<{
          oldPassword: string;
          newPassword: string;
          confirm: string;
        }>
          formRef={pwdFormRef}
          layout="vertical"
          onValuesChange={(changed) => {
            // 新密码变化时重新校验确认密码
            if ('newPassword' in changed) {
              pwdFormRef.current?.validateFields(['confirm']);
            }
          }}
          onFinish={async (values) =>
            handlePwdSubmit({
              oldPassword: values.oldPassword,
              newPassword: values.newPassword,
            })
          }
          submitter={{
            searchConfig: { submitText: '提交', resetText: '重置' },
            resetButtonProps: { style: { marginLeft: 8 } },
          }}
        >
          <ProFormText.Password
            name="oldPassword"
            label="旧密码"
            placeholder="请输入旧密码"
            rules={[
              { required: true, message: '请输入旧密码' },
              { min: 5, max: 20, message: '密码长度 5-20 位' },
            ]}
            fieldProps={{ prefix: <LockOutlined /> }}
          />
          <ProFormText.Password
            name="newPassword"
            label="新密码"
            placeholder="请输入新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 5, max: 20, message: '密码长度 5-20 位' },
            ]}
            fieldProps={{ prefix: <LockOutlined /> }}
          />
          <ProFormText.Password
            name="confirm"
            label="确认密码"
            placeholder="请再次输入新密码"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: '请确认新密码' },
              {
                validator: (_, value) => {
                  if (!value) return Promise.resolve();
                  const newPassword =
                    pwdFormRef.current?.getFieldValue?.('newPassword');
                  if (newPassword && value !== newPassword) {
                    return Promise.reject(new Error('两次输入的密码不一致'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
            fieldProps={{ prefix: <LockOutlined /> }}
          />
        </ProForm>
      ),
    },
  ];

  return (
    <PageContainer title="个人中心">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Upload
                showUploadList={false}
                accept="image/*"
                beforeUpload={beforeUpload}
                customRequest={handleAvatarUpload}
              >
                <div
                  style={{
                    cursor: 'pointer',
                    display: 'inline-block',
                    position: 'relative',
                  }}
                >
                  <Avatar
                    size={120}
                    src={getAvatarUrl(currentUser?.avatar)}
                    icon={<UserOutlined />}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'rgba(0,0,0,0.45)',
                      color: '#fff',
                      fontSize: 12,
                      padding: '2px 0',
                      borderBottomLeftRadius: 60,
                      borderBottomRightRadius: 60,
                    }}
                  >
                    点击上传
                  </div>
                </div>
              </Upload>
              <div style={{ marginTop: 12, fontSize: 16, fontWeight: 500 }}>
                {currentUser?.userName || '未命名用户'}
              </div>
              <div style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13 }}>
                {currentUser?.dept?.deptName || ''}
              </div>
            </div>
            <Descriptions column={1} size="small" items={descriptionItems} />
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Card>
            <Tabs defaultActiveKey="base" items={tabItems} />
          </Card>
        </Col>
      </Row>

      {/* 头像裁剪弹窗 */}
      {cropSrc && (
        <AvatarCropModal
          imageSrc={cropSrc}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropSrc(null)}
        />
      )}
    </PageContainer>
  );
};

export default ProfilePage;
