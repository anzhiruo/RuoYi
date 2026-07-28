import { ReloadOutlined } from '@ant-design/icons';
import { Button, Progress, Skeleton } from 'antd';
import { createStyles } from 'antd-style';
import React, { useCallback, useEffect, useState } from 'react';

import { getServer } from '@/services/robbydata/monitor/server';
import type { ServerInfo } from '@/services/robbydata/typings';

const useStyles = createStyles(({ token, css }) => ({
  section: css`
    margin-top: 40px;
  `,
  header: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18px;
  `,
  title: css`
    font-size: ${token.fontSizeLG}px;
    font-weight: 600;
    color: ${token.colorText};
    margin: 0;
  `,
  refresh: css`
    color: ${token.colorTextTertiary};
  `,
  sysGrid: css`
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px 32px;
    padding: 18px 20px;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    margin-bottom: 12px;
    @media (min-width: ${token.screenSM}px) {
      grid-template-columns: repeat(4, 1fr);
    }
  `,
  sysItem: css`
    min-width: 0;
  `,
  sysLabel: css`
    color: ${token.colorTextTertiary};
    font-size: ${token.fontSizeSM}px;
    margin-bottom: 4px;
  `,
  sysValue: css`
    color: ${token.colorText};
    font-size: ${token.fontSize}px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `,
  metricGrid: css`
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    @media (min-width: ${token.screenSM}px) {
      grid-template-columns: repeat(3, 1fr);
    }
  `,
  metric: css`
    padding: 18px 20px;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
  `,
  metricHead: css`
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 14px;
  `,
  metricTitle: css`
    font-size: ${token.fontSize}px;
    font-weight: 600;
    color: ${token.colorText};
  `,
  metricSub: css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextTertiary};
  `,
  metricRows: css`
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 12px;
  `,
  metricRow: css`
    display: flex;
    justify-content: space-between;
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextSecondary};
  `,
  diskList: css`
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 4px;
  `,
  diskRow: css`
    display: grid;
    grid-template-columns: minmax(72px, 120px) 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    background: ${token.colorBgContainer};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadius}px;
  `,
  diskName: css`
    font-size: ${token.fontSizeSM}px;
    font-weight: 600;
    color: ${token.colorText};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `,
  diskBar: css`
    min-width: 0;
  `,
  diskMeta: css`
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextTertiary};
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  `,
  notice: css`
    padding: 24px;
    text-align: center;
    color: ${token.colorTextTertiary};
    background: ${token.colorBgContainer};
    border: 1px dashed ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    font-size: ${token.fontSizeSM}px;
  `,
}));

/** 解析后端百分比字符串/数字为 0-100 的数值 */
const pct = (v: string | number | undefined): number => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
};

const ServerInfoPanel: React.FC = () => {
  const { styles } = useStyles();
  const [data, setData] = useState<ServerInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadServer = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getServer();
      if (res.code === 0 || res.code === '0') {
        setData((res.data as ServerInfo) ?? null);
      } else {
        setError(res.msg || '获取服务器信息失败');
      }
    } catch (err) {
      const e = err as {
        response?: { status?: number };
        info?: { code?: unknown };
        message?: string;
      };
      const status = e?.response?.status ?? e?.info?.code;
      if (status === 403) {
        setError('无权限查看服务器信息（需 monitor:server:list 权限）');
      } else {
        setError(e?.message || '服务器信息暂不可用');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServer();
  }, [loadServer]);

  // JVM 无 usage 字段，按 total/free 估算（二者同单位，parseFloat 即可比较）
  const jvmUsage = (() => {
    const t = parseFloat(String(data?.jvm?.total ?? '0'));
    const f = parseFloat(String(data?.jvm?.free ?? '0'));
    return t > 0 ? Math.min(100, Math.max(0, ((t - f) / t) * 100)) : 0;
  })();

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h3 className={styles.title}>服务器信息</h3>
        <Button
          type="text"
          size="small"
          className={styles.refresh}
          icon={<ReloadOutlined />}
          onClick={loadServer}
          loading={loading}
        >
          刷新
        </Button>
      </div>

      {loading ? (
        <div className={styles.notice}>
          <Skeleton active paragraph={{ rows: 4 }} title={false} />
        </div>
      ) : error ? (
        <div className={styles.notice}>{error}</div>
      ) : !data ? (
        <div className={styles.notice}>暂无数据</div>
      ) : (
        <>
          {/* 系统概况 */}
          <div className={styles.sysGrid}>
            <div className={styles.sysItem}>
              <div className={styles.sysLabel}>服务器</div>
              <div className={styles.sysValue}>
                {data.sys?.computerName || '-'}
              </div>
            </div>
            <div className={styles.sysItem}>
              <div className={styles.sysLabel}>IP 地址</div>
              <div className={styles.sysValue}>
                {data.sys?.computerIp || '-'}
              </div>
            </div>
            <div className={styles.sysItem}>
              <div className={styles.sysLabel}>操作系统</div>
              <div className={styles.sysValue}>{data.sys?.osName || '-'}</div>
            </div>
            <div className={styles.sysItem}>
              <div className={styles.sysLabel}>系统架构</div>
              <div className={styles.sysValue}>{data.sys?.osArch || '-'}</div>
            </div>
          </div>

          {/* CPU / 内存 / JVM */}
          <div className={styles.metricGrid}>
            <div className={styles.metric}>
              <div className={styles.metricHead}>
                <span className={styles.metricTitle}>CPU</span>
                <span className={styles.metricSub}>
                  {data.cpu?.cpuNum ?? 0} 核
                </span>
              </div>
              <Progress
                percent={pct(data.cpu?.total)}
                size="small"
                status="active"
              />
              <div className={styles.metricRows}>
                <div className={styles.metricRow}>
                  <span>系统使用率</span>
                  <span>{data.cpu?.sys ?? '-'}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>用户使用率</span>
                  <span>{data.cpu?.user ?? '-'}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>空闲率</span>
                  <span>{data.cpu?.free ?? '-'}</span>
                </div>
              </div>
            </div>

            <div className={styles.metric}>
              <div className={styles.metricHead}>
                <span className={styles.metricTitle}>内存</span>
                <span className={styles.metricSub}>
                  {data.mem?.total ?? '-'}
                </span>
              </div>
              <Progress
                percent={pct(data.mem?.usage)}
                size="small"
                status="active"
              />
              <div className={styles.metricRows}>
                <div className={styles.metricRow}>
                  <span>已用</span>
                  <span>{data.mem?.used ?? '-'}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>剩余</span>
                  <span>{data.mem?.free ?? '-'}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>使用率</span>
                  <span>{pct(data.mem?.usage).toFixed(1)}%</span>
                </div>
              </div>
            </div>

            <div className={styles.metric}>
              <div className={styles.metricHead}>
                <span className={styles.metricTitle}>JVM</span>
                <span className={styles.metricSub}>
                  {data.jvm?.name || '-'}
                </span>
              </div>
              <Progress percent={jvmUsage} size="small" status="active" />
              <div className={styles.metricRows}>
                <div className={styles.metricRow}>
                  <span>已用 / 总量</span>
                  <span>
                    {data.jvm?.total ?? '-'} / {data.jvm?.max ?? '-'}
                  </span>
                </div>
                <div className={styles.metricRow}>
                  <span>JDK 版本</span>
                  <span>{data.jvm?.version ?? '-'}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>运行时长</span>
                  <span>{data.jvm?.runTime ?? '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 磁盘分区 */}
          {Array.isArray(data.sysFiles) && data.sysFiles.length > 0 && (
            <div className={styles.diskList}>
              {data.sysFiles.map((disk) => (
                <div key={disk.dirName} className={styles.diskRow}>
                  <span className={styles.diskName} title={disk.dirName}>
                    {disk.dirName}
                  </span>
                  <span className={styles.diskBar}>
                    <Progress percent={pct(disk.usage)} size="small" />
                  </span>
                  <span className={styles.diskMeta}>
                    {disk.used} / {disk.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default ServerInfoPanel;
