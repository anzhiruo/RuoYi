import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  SafetyOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Helmet } from '@umijs/max';
import { App, Button, Checkbox, Form, Input, Space } from 'antd';
import React, { useState } from 'react';
import { getCaptchaUrl, login } from '@/services/robbydata/login';
import AnimatedCharacters from './components/AnimatedCharacters';
import './index.css';

/** 仅允许同源相对路径，防止开放重定向 */
const getSafeRedirect = (url: string | null): string => {
  if (!url?.startsWith('/') || url.startsWith('//')) return '/welcome';
  return url;
};

interface LoginFormValues {
  username: string;
  password: string;
  rememberMe?: boolean;
  validateCode?: string;
}

const Login: React.FC = () => {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCaptcha, setShowCaptcha] = useState(false);

  // 角色联动动画状态
  const [isTyping, setIsTyping] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [passwordLength, setPasswordLength] = useState(0);

  // 验证码刷新 key
  const [captchaKey, setCaptchaKey] = useState(Date.now());

  const handleSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    setError('');
    try {
      const res = await login({
        username: values.username,
        password: values.password,
        rememberMe: !!values.rememberMe,
        validateCode: showCaptcha ? values.validateCode : undefined,
      });
      if (res.code === 0) {
        message.success('登录成功');
        const redirect = getSafeRedirect(
          new URLSearchParams(window.location.search).get('redirect'),
        );
        window.location.href = redirect;
        return;
      }
      // 如果验证码相关错误，显示验证码
      if (res.msg?.includes('验证码') || res.msg?.includes('captcha')) {
        setShowCaptcha(true);
      }
      setError(res.msg || '账号或密码有误，请重新输入');
    } catch (_error) {
      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="peek-login-container">
      <Helmet>
        <title>登录 - RobbyData管理系统</title>
      </Helmet>

      {/* 左侧：捂眼角色动画（移动端隐藏） */}
      <div className="peek-login-left">
        <div className="peek-login-characters">
          <AnimatedCharacters
            isTyping={isTyping}
            showPassword={showPassword}
            passwordLength={passwordLength}
            isPasswordGuardMode={passwordFocused}
          />
        </div>

        <div className="peek-login-decor-blur1" />
        <div className="peek-login-decor-blur2" />
        <div className="peek-login-decor-grid" />
      </div>

      {/* 右侧：玻璃拟态登录卡片 */}
      <div className="peek-login-right">
        <div className="peek-login-form-wrapper">
          <p className="peek-login-panel-tag">WELCOME BACK</p>

          <div className="peek-login-form-header">
            <h1 className="peek-login-form-title">进入RobbyData管理系统</h1>
            <p className="peek-login-form-subtitle">
              基于 Ant Design Pro 的RobbyData前端 · 集中管理你的业务与数据
            </p>
          </div>

          <Form
            name="login"
            size="large"
            autoComplete="off"
            className="peek-login-form"
            initialValues={{ rememberMe: true }}
            onFinish={handleSubmit}
          >
            <div className="peek-login-field-label">用户名</div>
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名!' }]}
            >
              <Input
                prefix={<UserOutlined className="peek-login-prefix-icon" />}
                placeholder="用户名: admin"
                onFocus={() => setIsTyping(true)}
                onBlur={() => setIsTyping(false)}
              />
            </Form.Item>

            <div className="peek-login-field-label">密码</div>
            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码！' }]}
            >
              <Input
                type={showPassword ? 'text' : 'password'}
                prefix={<LockOutlined className="peek-login-prefix-icon" />}
                placeholder="密码: admin123"
                onChange={(e) => setPasswordLength(e.target.value.length)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                suffix={
                  <span
                    className="peek-login-eye-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                  </span>
                }
              />
            </Form.Item>

            {error && <div className="peek-login-error-box">{error}</div>}

            {/* 验证码（按需显示） */}
            {showCaptcha && (
              <>
                <div className="peek-login-field-label">验证码</div>
                <Form.Item
                  name="validateCode"
                  rules={[{ required: true, message: '请输入验证码' }]}
                >
                  <Space.Compact style={{ width: '100%' }}>
                    <Input
                      prefix={<SafetyOutlined className="peek-login-prefix-icon" />}
                      placeholder="验证码"
                      style={{ flex: 1 }}
                    />
                    <img
                      src={getCaptchaUrl() + '?t=' + captchaKey}
                      alt="验证码"
                      onClick={() => setCaptchaKey(Date.now())}
                      style={{
                        width: 100,
                        height: 40,
                        cursor: 'pointer',
                        border: '1px solid #d9d9d9',
                        borderRadius: '0 6px 6px 0',
                      }}
                      title="点击刷新验证码"
                    />
                  </Space.Compact>
                </Form.Item>
              </>
            )}

            <Form.Item style={{ marginBottom: 0 }}>
              <div className="peek-login-remember-row">
                <Form.Item name="rememberMe" valuePropName="checked" noStyle>
                  <Checkbox>记住我</Checkbox>
                </Form.Item>
              </div>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="peek-login-submit-btn"
              >
                {loading ? '安全验证中...' : '进入工作空间'}
              </Button>
            </Form.Item>
          </Form>

          <p className="peek-login-footer-hint">
            继续即表示你同意遵守团队协作规范与信息安全要求。
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
