import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { LoginForm, ProFormCheckbox, ProFormText } from '@ant-design/pro-components';
import { Helmet } from '@umijs/max';
import { App } from 'antd';
import React from 'react';
import { login } from '@/services/ruoyi/login';

/** 仅允许同源相对路径，防止开放重定向 */
const getSafeRedirect = (url: string | null): string => {
  if (!url || !url.startsWith('/') || url.startsWith('//')) return '/welcome';
  return url;
};

const Login: React.FC = () => {
  const { message } = App.useApp();

  const handleSubmit = async (values: {
    username: string;
    password: string;
    rememberMe?: boolean;
  }) => {
    try {
      const res = await login({
        username: values.username,
        password: values.password,
        rememberMe: !!values.rememberMe,
      });
      if (res.code === 0) {
        message.success('登录成功');
        const redirect = getSafeRedirect(
          new URLSearchParams(window.location.search).get('redirect'),
        );
        // 整页刷新，触发 getInitialState 重新拉取用户/权限信息
        window.location.href = redirect;
        return;
      }
      message.error(res.msg || '登录失败');
    } catch (_error) {
      message.error('登录失败，请重试');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'auto',
        background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
      }}
    >
      <Helmet>
        <title>登录 - 若依管理系统</title>
      </Helmet>
      <div style={{ flex: 1, padding: '32px 0' }}>
        <LoginForm
          contentStyle={{ minWidth: 280, maxWidth: '75vw' }}
          logo={<img alt="logo" src="/logo.svg" />}
          title="若依管理系统"
          subTitle="基于 Ant Design Pro 的若依前端"
          initialValues={{ rememberMe: true }}
          onFinish={async (values) => {
            await handleSubmit(values as Parameters<typeof handleSubmit>[0]);
          }}
        >
          <ProFormText
            name="username"
            fieldProps={{ size: 'large', prefix: <UserOutlined /> }}
            placeholder="用户名: admin"
            rules={[{ required: true, message: '请输入用户名!' }]}
          />
          <ProFormText.Password
            name="password"
            fieldProps={{ size: 'large', prefix: <LockOutlined /> }}
            placeholder="密码: admin123"
            rules={[{ required: true, message: '请输入密码！' }]}
          />
          <div style={{ marginBottom: 24 }}>
            <ProFormCheckbox noStyle name="rememberMe">
              记住我
            </ProFormCheckbox>
          </div>
        </LoginForm>
      </div>
    </div>
  );
};

export default Login;
