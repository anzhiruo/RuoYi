import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { history } from '@umijs/max';
import { App, Button, Form, Input, Typography } from 'antd';
import React from 'react';
import { register } from '@/services/robbydata/login';

const { Title, Text } = Typography;

interface RegisterForm {
  loginName: string;
  password: string;
  confirmPassword: string;
  userName?: string;
}

const Register: React.FC = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm<RegisterForm>();

  const handleSubmit = async (values: RegisterForm) => {
    try {
      // 通过统一 request 调用后端注册接口（自动适配 dev/prod baseURL）
      const result = await register({
        loginName: values.loginName,
        password: values.password,
        ...(values.userName ? { userName: values.userName } : {}),
      });
      if (result.code === 0) {
        message.success('注册成功，请登录');
        history.push('/user/login');
      } else {
        message.error(result.msg || '注册失败');
      }
    } catch {
      message.error('注册失败，请稍后重试');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <div
        style={{
          width: 420,
          padding: 40,
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: 12,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={3} style={{ marginBottom: 4 }}>用户注册</Title>
          <Text type="secondary">创建您的账户</Text>
        </div>

        <Form
          form={form}
          onFinish={handleSubmit}
          size="large"
          layout="vertical"
        >
          <Form.Item
            name="loginName"
            rules={[
              { required: true, message: '请输入登录账号' },
              { pattern: /^[a-zA-Z0-9_]{2,20}$/, message: '字母数字下划线，2-20位' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="登录账号" />
          </Form.Item>

          <Form.Item
            name="userName"
            rules={[{ max: 30, message: '姓名最长30个字符' }]}
          >
            <Input placeholder="用户姓名（可选）" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 5, max: 20, message: '密码长度 5-20 位' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="确认密码" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              注册
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center' }}>
            <a onClick={() => history.push('/user/login')}>已有账号？立即登录</a>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default Register;
