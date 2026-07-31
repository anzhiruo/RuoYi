import {
  ApartmentOutlined,
  BookOutlined,
  ClockCircleOutlined,
  IdcardOutlined,
  MenuOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { history, useAccess, useModel } from '@umijs/max';
import { Typography } from 'antd';
import { createStyles } from 'antd-style';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import React, { useEffect, useState } from 'react';
import { getRoutePermissionMap } from '@/utils/routeAccess';
import ServerInfoPanel from './ServerInfoPanel';

dayjs.locale('zh-cn');

interface QuickEntry {
  title: string;
  desc: string;
  icon: React.ReactNode;
  path: string;
}

const QUICK_ENTRIES: QuickEntry[] = [
  {
    title: '用户管理',
    desc: '账号与登录',
    icon: <UserOutlined />,
    path: '/system/user',
  },
  {
    title: '角色管理',
    desc: '角色与授权',
    icon: <TeamOutlined />,
    path: '/system/role',
  },
  {
    title: '菜单管理',
    desc: '菜单与路由',
    icon: <MenuOutlined />,
    path: '/system/menu',
  },
  {
    title: '部门管理',
    desc: '组织架构',
    icon: <ApartmentOutlined />,
    path: '/system/dept',
  },
  {
    title: '字典管理',
    desc: '数据字典',
    icon: <BookOutlined />,
    path: '/system/dict/type',
  },
  {
    title: '岗位管理',
    desc: '岗位维护',
    icon: <IdcardOutlined />,
    path: '/system/post',
  },
];

const useStyles = createStyles(({ token, css }) => ({
  page: css`
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
  `,
  hero: css`
    display: flex;
    gap: 20px;
    align-items: stretch;
    margin-bottom: 36px;
  `,
  heroAccent: css`
    width: 4px;
    border-radius: 4px;
    background: ${token.colorPrimary};
    flex-shrink: 0;
  `,
  heroBody: css`
    min-width: 0;
  `,
  heroTitle: css`
    margin: 0 !important;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: ${token.colorText};
  `,
  heroMeta: css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 10px;
    color: ${token.colorTextSecondary};
    font-size: ${token.fontSize}px;
  `,
  heroMetaItem: css`
    display: inline-flex;
    align-items: center;
    gap: 6px;
  `,
  heroMetaDot: css`
    color: ${token.colorTextQuaternary};
    user-select: none;
  `,
  statStrip: css`
    display: grid;
    grid-template-columns: 1fr;
    border-top: 1px solid ${token.colorBorderSecondary};
    margin-bottom: 40px;
    @media (min-width: ${token.screenSM}px) {
      grid-template-columns: repeat(4, 1fr);
      border-bottom: 1px solid ${token.colorBorderSecondary};
    }
  `,
  statItem: css`
    padding: 16px 0;
    border-bottom: 1px solid ${token.colorBorderSecondary};
    min-width: 0;
    @media (min-width: ${token.screenSM}px) {
      padding: 22px 28px;
      border-bottom: none;
      border-right: 1px solid ${token.colorBorderSecondary};
      &:first-child {
        padding-left: 0;
      }
      &:last-child {
        border-right: none;
        padding-right: 0;
      }
    }
  `,
  statLabel: css`
    color: ${token.colorTextTertiary};
    font-size: ${token.fontSizeSM}px;
    margin-bottom: 10px;
    letter-spacing: 0.02em;
  `,
  statValue: css`
    font-size: 28px;
    font-weight: 600;
    line-height: 1.15;
    color: ${token.colorText};
    letter-spacing: -0.01em;
    display: flex;
    align-items: baseline;
    gap: 4px;
    font-variant-numeric: tabular-nums;
  `,
  statValueText: css`
    font-size: ${token.fontSizeLG}px;
    font-weight: 600;
    color: ${token.colorText};
    display: flex;
    align-items: center;
  `,
  statUnit: css`
    font-size: ${token.fontSize}px;
    color: ${token.colorTextTertiary};
    font-weight: 400;
  `,
  statusDot: css`
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${token.colorSuccess};
    display: inline-block;
    margin-right: 8px;
    box-shadow: 0 0 0 3px ${token.colorSuccessBg};
  `,
  sectionTitle: css`
    font-size: ${token.fontSizeLG}px;
    font-weight: 600;
    color: ${token.colorText};
    margin: 0 0 18px;
    display: flex;
    align-items: baseline;
    gap: 8px;
  `,
  sectionTitleHint: css`
    font-size: ${token.fontSizeSM}px;
    font-weight: 400;
    color: ${token.colorTextTertiary};
  `,
  quickGrid: css`
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    @media (min-width: ${token.screenXS}px) {
      grid-template-columns: repeat(2, 1fr);
    }
    @media (min-width: ${token.screenMD}px) {
      grid-template-columns: repeat(3, 1fr);
    }
  `,
  quickItem: css`
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 18px;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    cursor: pointer;
    text-align: left;
    width: 100%;
    transition:
      border-color 0.18s ease,
      background 0.18s ease,
      transform 0.18s ease;
    &:hover {
      background: ${token.colorFillQuaternary};
      border-color: ${token.colorPrimaryBorder};
      transform: translateY(-1px);
    }
    &:active {
      transform: translateY(0);
    }
  `,
  quickIcon: css`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: ${token.borderRadiusLG}px;
    background: ${token.colorPrimaryBg};
    color: ${token.colorPrimary};
    font-size: 18px;
    flex-shrink: 0;
  `,
  quickText: css`
    display: flex;
    flex-direction: column;
    min-width: 0;
  `,
  quickTitle: css`
    font-size: ${token.fontSize}px;
    font-weight: 600;
    color: ${token.colorText};
    line-height: 1.4;
  `,
  quickDesc: css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextTertiary};
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `,
  emptyState: css`
    background: ${token.colorBgContainer};
    border: 1px dashed ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    padding: 28px 22px;
    color: ${token.colorTextTertiary};
    font-size: ${token.fontSizeSM}px;
    text-align: center;
  `,
}));

const Welcome: React.FC = () => {
  const { styles } = useStyles();
  const { initialState } = useModel('@@initialState');
  const access = useAccess();
  const { currentUser, roles, permissions } = initialState ?? {};

  const [now, setNow] = useState(() => dayjs());
  useEffect(() => {
    const id = window.setInterval(() => setNow(dayjs()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const userName = currentUser?.userName || '朋友';
  // 基于实际权限码过滤快捷入口（超级管理员看到全部，普通用户按权限展示）。
  // 权限码复用 routeAccess.ts 的路由映射，避免两处重复维护。
  const routePermissionMap = getRoutePermissionMap();
  const visibleEntries = QUICK_ENTRIES.filter((entry) => {
    if (access.isSuperAdmin) return true;
    const perm = routePermissionMap[entry.path];
    return perm ? access.hasPerm(perm) : false;
  });

  return (
    <PageContainer
      header={{ title: null, breadcrumb: {} }}
      className={styles.page}
    >
      {/* Hero —— 排版式问候，无卡片包裹 */}
      <section className={styles.hero}>
        <div className={styles.heroAccent} />
        <div className={styles.heroBody}>
          <Typography.Title level={2} className={styles.heroTitle}>
            你好，{userName}
          </Typography.Title>
          <div className={styles.heroMeta}>
            <span className={styles.heroMetaItem}>
              <SafetyCertificateOutlined />
              {roles?.length ? roles.join(' / ') : '未分配角色'}
            </span>
            <span className={styles.heroMetaDot}>·</span>
            <span className={styles.heroMetaItem}>
              <ApartmentOutlined />
              {currentUser?.dept?.deptName || '独立部门'}
            </span>
            <span className={styles.heroMetaDot}>·</span>
            <span className={styles.heroMetaItem}>
              <ClockCircleOutlined />
              {now.format('YYYY年MM月DD日 dddd HH:mm')}
            </span>
          </div>
        </div>
      </section>

      {/* 统计条 —— 真实系统指标，分隔线分组，无卡片 */}
      <section className={styles.statStrip}>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>系统模块</div>
          <div className={styles.statValue}>
            {QUICK_ENTRIES.length}
            <span className={styles.statUnit}>个</span>
          </div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>当前角色</div>
          <div className={styles.statValue}>
            {roles?.length ?? 0}
            <span className={styles.statUnit}>个</span>
          </div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>权限项</div>
          <div className={styles.statValue}>
            {permissions?.length ?? 0}
            <span className={styles.statUnit}>项</span>
          </div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>系统状态</div>
          <div className={styles.statValueText}>
            <span className={styles.statusDot} />
            运行正常
          </div>
        </div>
      </section>

      {/* 快捷入口 */}
      <h3 className={styles.sectionTitle}>
        快捷入口
        {access.canAdmin && (
          <span className={styles.sectionTitleHint}>点击进入对应模块</span>
        )}
      </h3>
      {visibleEntries.length > 0 ? (
        <div className={styles.quickGrid}>
          {visibleEntries.map((entry) => (
            <button
              key={entry.path}
              type="button"
              className={styles.quickItem}
              onClick={() => history.push(entry.path)}
            >
              <span className={styles.quickIcon}>{entry.icon}</span>
              <span className={styles.quickText}>
                <span className={styles.quickTitle}>{entry.title}</span>
                <span className={styles.quickDesc}>{entry.desc}</span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          暂无可访问的管理模块，如需更多权限请联系管理员。
        </div>
      )}

      {/* 服务器硬件信息（仅 admin，对接 /monitor/server） */}
      {access.canAdmin && <ServerInfoPanel />}
    </PageContainer>
  );
};

export default Welcome;
