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

/** 解析后端百分比字符串/数字为 0-100 的数值（磁盘使用率用） */
const pct = (v: string | number | undefined): number => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
};

/** 安全百分比：part/total*100，total<=0 时返回 0（避免 NaN） */
const ratioPct = (part?: number, total?: number): number => {
  const t = Number(total) || 0;
  const p = Number(part) || 0;
  return t > 0 ? Math.min(100, Math.max(0, (p / t) * 100)) : 0;
};

/** 百分比格式化：整数不补零，非整数保留两位小数 */
const fmtPct = (n: number): string => {
  if (!Number.isFinite(n)) return '0%';
  return Number.isInteger(n) ? `${n}%` : `${n.toFixed(2)}%`;
};

/** GB 数值格式化为 "xx.xx GB"，非有限数或负数返回 "-"（0 显示 "0.00 GB"） */
const fmtGB = (v?: number): string => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return '-';
  return `${n.toFixed(2)} GB`;
};

/** MB 数值格式化为 GB/MB，非有限数或负数返回 "-"（0 显示 "0.00 MB"） */
const fmtMB = (v?: number): string => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return '-';
  if (n >= 1024) return `${(n / 1024).toFixed(2)} GB`;
  return `${n.toFixed(2)} MB`;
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
        setError('无权限查看服务器信息（需 monitor:server:view 权限）');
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

  // 后端已提供 usage；若缺失则按 total/used 比例兜底
  const memUsage = Number.isFinite(data?.mem?.usage)
    ? (data?.mem?.usage ?? 0)
    : ratioPct(data?.mem?.used, data?.mem?.total);

  const jvmTotal = Number(data?.jvm?.total ?? 0);
  const jvmFree = Number(data?.jvm?.free ?? 0);
  const jvmUsage = Number.isFinite(data?.jvm?.usage)
    ? (data?.jvm?.usage ?? 0)
    : jvmTotal > 0
      ? Math.min(100, Math.max(0, ((jvmTotal - jvmFree) / jvmTotal) * 100))
      : 0;

  // 后端 Cpu.total：修复后返回真实总使用率百分比；旧后端返回的是 tick×100（>100）。
  // 这里做兼容：total 在 0-100 之间直接用；total=0（无法计算）显示 0%；>100（旧后端）用 100-空闲率兜底。
  const cpuTotalRaw = Number(data?.cpu?.total ?? 0);
  const cpuUsage =
    cpuTotalRaw > 0 && cpuTotalRaw <= 100
      ? cpuTotalRaw
      : cpuTotalRaw === 0
        ? 0
        : Math.min(100, Math.max(0, 100 - Number(data?.cpu?.free ?? 0)));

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
                percent={cpuUsage}
                size="small"
                status="active"
                format={(p) => fmtPct(p ?? 0)}
              />
              <div className={styles.metricRows}>
                <div className={styles.metricRow}>
                  <span>系统使用率</span>
                  <span>{fmtPct(data.cpu?.sys ?? 0)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>用户使用率</span>
                  <span>{fmtPct(data.cpu?.used ?? 0)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>IO 等待率</span>
                  <span>{fmtPct(data.cpu?.wait ?? 0)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>空闲率</span>
                  <span>{fmtPct(data.cpu?.free ?? 0)}</span>
                </div>
              </div>
            </div>

            <div className={styles.metric}>
              <div className={styles.metricHead}>
                <span className={styles.metricTitle}>内存</span>
                <span className={styles.metricSub}>
                  {fmtGB(data.mem?.total)}
                </span>
              </div>
              <Progress
                percent={memUsage}
                size="small"
                status="active"
                format={(p) => fmtPct(p ?? 0)}
              />
              <div className={styles.metricRows}>
                <div className={styles.metricRow}>
                  <span>已用</span>
                  <span>{fmtGB(data.mem?.used)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>剩余</span>
                  <span>{fmtGB(data.mem?.free)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>使用率</span>
                  <span>{fmtPct(memUsage)}</span>
                </div>
              </div>
            </div>

            <div className={styles.metric}>
              <div className={styles.metricHead}>
                <span className={styles.metricTitle}>JVM</span>
                <span className={styles.metricSub}>
                  {data.jvm?.version || '-'}
                </span>
              </div>
              <Progress
                percent={jvmUsage}
                size="small"
                status="active"
                format={(p) => fmtPct(p ?? 0)}
              />
              <div className={styles.metricRows}>
                <div className={styles.metricRow}>
                  <span>已用 / 最大</span>
                  <span>
                    {fmtMB(data.jvm?.used)} / {fmtMB(data.jvm?.max)}
                  </span>
                </div>
                <div className={styles.metricRow}>
                  <span>空闲</span>
                  <span>{fmtMB(data.jvm?.free)}</span>
                </div>
                <div className={styles.metricRow}>
                  <span>JVM 路径</span>
                  <span title={data.jvm?.home}>{data.jvm?.home || '-'}</span>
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
                    <Progress
                      percent={pct(disk.usage)}
                      size="small"
                      format={(p) => fmtPct(p ?? 0)}
                    />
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
