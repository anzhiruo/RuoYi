import { LockOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons';
import { history, useModel } from '@umijs/max';
import type { MenuProps } from 'antd';
import { App, Spin } from 'antd';
import React, { startTransition } from 'react';
import { logout } from '@/services/robbydata/login';
import HeaderDropdown from '../HeaderDropdown';

type GlobalHeaderRightProps = {
  children?: React.ReactNode;
};

const menuItems: MenuProps['items'] = [
  {
    key: 'profile',
    icon: <SettingOutlined />,
    label: '个人中心',
  },
  {
    key: 'lock',
    icon: <LockOutlined />,
    label: '锁定屏幕',
  },
  {
    type: 'divider' as const,
  },
  {
    key: 'logout',
    icon: <LogoutOutlined />,
    label: '退出登录',
  },
];

export const AvatarDropdown: React.FC<GlobalHeaderRightProps> = ({
  children,
}) => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const { message } = App.useApp();

  const onMenuClick: MenuProps['onClick'] = async (event) => {
    const { key } = event;
    if (key === 'logout') {
      try {
        await logout();
        message.success('已退出登录');
      } catch {
        // 即使后端登出失败，前端也清理状态
      }
      // 清理 localStorage 中可能存在的持久化数据
      try {
        // 清理 antd-pro 相关缓存
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('umi') || k.startsWith('antd') || k.startsWith('@@'))) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
      } catch { /* ignore */ }
      startTransition(() => {
        setInitialState((s) => ({
          ...s,
          currentUser: undefined,
          roles: [],
          permissions: [],
        }));
      });
      history.replace('/user/login');
      return;
    }
    if (key === 'profile') {
      history.push('/user/profile');
      return;
    }
    if (key === 'lock') {
      history.push('/user/lock');
      return;
    }
  };

  if (!initialState) {
    return <Spin size="small" />;
  }

  const { currentUser } = initialState;

  if (!currentUser) {
    return <Spin size="small" />;
  }

  return (
    <HeaderDropdown
      placement="bottomRight"
      menu={{
        selectedKeys: [],
        onClick: onMenuClick,
        items: menuItems,
      }}
      arrow
    >
      {children}
    </HeaderDropdown>
  );
};
