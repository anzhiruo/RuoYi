import { App as AntdApp } from 'antd';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Login from './index';

// 避免引入完整的 @umijs/max 运行时，仅提供 Helmet 占位
vi.mock('@umijs/max', () => ({
  Helmet: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

// 用 hoisted 的 mock 函数替身登录服务，便于断言提交行为
const { loginMock } = vi.hoisted(() => ({ loginMock: vi.fn() }));
vi.mock('@/services/ruoyi/login', () => ({
  login: (...args: unknown[]) => loginMock(...args),
}));

const renderLogin = () =>
  render(
    <AntdApp>
      <Login />
    </AntdApp>,
  );

describe('Login Page (peek-login design)', () => {
  beforeEach(() => {
    loginMock.mockReset();
    // 拦截成功分支里的 location.href 赋值，避免触发 happy-dom 导航
    let href = 'http://localhost/user/login';
    try {
      Object.defineProperty(window.location, 'href', {
        configurable: true,
        get: () => href,
        set: (v: string) => {
          href = v;
        },
      });
    } catch {
      /* 某些环境下 location.href 不可重定义，忽略即可 */
    }
  });

  it('should render the login form without any logo / brand mark', () => {
    const { container } = renderLogin();

    // 表单核心元素
    expect(screen.getByText('进入若依管理系统')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('用户名: admin'),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('密码: admin123'),
    ).toBeInTheDocument();
    expect(screen.getByText('进入工作空间')).toBeInTheDocument();
    expect(screen.getByText('记住我')).toBeInTheDocument();

    // 不应再渲染任何品牌标识：桌面端 logo、"RuoYi"、移动端 logo
    expect(container.querySelector('.peek-login-brand-mark')).toBeNull();
    expect(container.querySelector('.peek-login-brand-name')).toBeNull();
    expect(container.querySelector('.peek-login-mobile-logo')).toBeNull();
    expect(container.querySelector('img[alt="logo"]')).toBeNull();
    expect(screen.queryByText('RuoYi')).not.toBeInTheDocument();

    // 登录卡片快照（右侧表单区，稳定且不含动画噪音）
    const formWrapper = container.querySelector('.peek-login-form-wrapper');
    expect(formWrapper).toMatchSnapshot();
  });

  it('should call login service with credentials on submit', async () => {
    loginMock.mockResolvedValue({ code: 0, msg: 'ok' });
    const { container } = renderLogin();

    fireEvent.change(screen.getByPlaceholderText('用户名: admin'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('密码: admin123'), {
      target: { value: 'admin123' },
    });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        username: 'admin',
        password: 'admin123',
        rememberMe: true,
      });
    });
  });

  it('should display error message when login fails', async () => {
    loginMock.mockResolvedValue({
      code: 500,
      msg: '账号或密码有误，请重新输入',
    });
    const { container } = renderLogin();

    fireEvent.change(screen.getByPlaceholderText('用户名: admin'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('密码: admin123'), {
      target: { value: 'wrong' },
    });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    expect(
      await screen.findByText('账号或密码有误，请重新输入'),
    ).toBeInTheDocument();
  });
});
