import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { history, useModel } from '@umijs/max';
import { App, Avatar, Button, Form, Input, Typography } from 'antd';
import React from 'react';
import { login } from '@/services/robbydata/login';

const { Title, Text } = Typography;

const LockScreen: React.FC = () => {
  const { message } = App.useApp();
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;

  const handleUnlock = async (values: { password: string }) => {
    try {
      // 通过统一 request 调用后端登录接口校验密码（自动适配 dev/prod baseURL）
      const result = await login({
        username: currentUser?.loginName || '',
        password: values.password,
      });
      if (result.code === 0) {
        message.success('解锁成功');
        history.push('/welcome');
      } else if (result.msg && /验证码/.test(result.msg)) {
        // 后端开启验证码时 /login 需要验证码，锁屏无法提供，引导切换用户
        message.error('验证码已开启，请切换用户重新登录');
      } else {
        message.error(result.msg || '解锁失败，请检查密码');
      }
    } catch {
      message.error('解锁失败');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      }}
    >
      <div style={{ textAlign: 'center', color: '#fff', width: 360 }}>
        <Avatar
          size={96}
          src={currentUser?.avatar}
          icon={!currentUser?.avatar && <UserOutlined />}
          style={{ marginBottom: 16, border: '3px solid rgba(255,255,255,0.3)' }}
        />
        <Title level={3} style={{ color: '#fff', marginBottom: 4 }}>
          {currentUser?.userName || currentUser?.loginName || '用户'}
        </Title>
        <Text style={{ color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: 32 }}>
          屏幕已锁定，请输入密码解锁
        </Text>

        <Form onFinish={handleUnlock} size="large">
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block style={{ borderRadius: 8, height: 44 }}>
              解锁
            </Button>
          </Form.Item>
        </Form>

        <a
          style={{ color: 'rgba(255,255,255,0.6)' }}
          onClick={() => { window.location.href = '/user/login'; }}
        >
          切换用户
        </a>
      </div>
    </div>
  );
};

export default LockScreen;
