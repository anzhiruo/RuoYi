import { ReloadOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { App, Button, Card, Col, Progress, Row, Statistic, Typography } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';
import { getServer } from '@/services/robbydata/monitor/server';
import type { ServerCpu, ServerInfo, ServerJvm, ServerMem, ServerSys, ServerSysFile } from '@/services/robbydata/typings';

const { Text, Title } = Typography;

const ServerMonitor: React.FC = () => {
  const { message } = App.useApp();
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchServerInfo = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getServer();
      if (res.code === 0 && res.data) {
        setServerInfo(res.data);
      } else {
        message.error(res.msg || '获取服务器信息失败');
      }
    } catch {
      // 无权限时静默
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    fetchServerInfo();
    // 每30秒自动刷新
    const timer = setInterval(fetchServerInfo, 30000);
    return () => clearInterval(timer);
  }, [fetchServerInfo]);

  const sys = serverInfo?.sys;
  const cpu = serverInfo?.cpu;
  const mem = serverInfo?.mem;
  const jvm = serverInfo?.jvm;

  return (
    <PageContainer>
      {/* 系统概况 */}
      <Card title="系统概况" style={{ marginBottom: 16 }} extra={
        <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchServerInfo}>刷新</Button>
      }>
        {sys ? (
          <Row gutter={[24, 16]}>
            <Col xs={12} sm={8} md={6}><Statistic title="服务器名称" value={sys.computerName} /></Col>
            <Col xs={12} sm={8} md={6}><Statistic title="服务器IP" value={sys.computerIp} /></Col>
            <Col xs={12} sm={8} md={6}><Statistic title="操作系统" value={sys.osName} /></Col>
            <Col xs={12} sm={8} md={6}><Statistic title="系统架构" value={sys.osArch} /></Col>
            <Col xs={24}><Text type="secondary">项目路径: {sys.userDir}</Text></Col>
          </Row>
        ) : (
          <Text type="secondary">加载中...</Text>
        )}
      </Card>

      <Row gutter={[16, 16]}>
        {/* CPU */}
        <Col xs={24} md={8}>
          <Card title="CPU" size="small">
            {cpu ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <Progress type="dashboard" percent={Math.round(cpu.total)} size={140} />
                </div>
                <div style={{ textAlign: 'center', marginBottom: 8 }}>
                  <Text strong>核心数: {cpu.cpuNum}</Text>
                </div>
                <Row gutter={8}>
                  <Col span={12}><Statistic title="系统使用" value={cpu.sys} suffix="%" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={12}><Statistic title="用户使用" value={cpu.used} suffix="%" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={12}><Statistic title="IO等待" value={cpu.wait} suffix="%" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={12}><Statistic title="空闲率" value={cpu.free} suffix="%" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                </Row>
              </>
            ) : (<Text type="secondary">-</Text>)}
          </Card>
        </Col>

        {/* 内存 */}
        <Col xs={24} md={8}>
          <Card title="内存" size="small">
            {mem ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <Progress type="dashboard" percent={Math.round(mem.usage)} size={140} />
                </div>
                <Row gutter={8}>
                  <Col span={8}><Statistic title="总量" value={mem.total} suffix="GB" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={8}><Statistic title="已用" value={mem.used} suffix="GB" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={8}><Statistic title="剩余" value={mem.free} suffix="GB" precision={1} valueStyle={{ fontSize: 16 }} /></Col>
                </Row>
              </>
            ) : (<Text type="secondary">-</Text>)}
          </Card>
        </Col>

        {/* JVM */}
        <Col xs={24} md={8}>
          <Card title="JVM" size="small">
            {jvm ? (
              <>
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <Progress type="dashboard" percent={Math.round(jvm.usage)} size={140} />
                </div>
                <Row gutter={8}>
                  <Col span={8}><Statistic title="最大" value={jvm.max} suffix="MB" precision={0} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={8}><Statistic title="已用" value={jvm.used} suffix="MB" precision={0} valueStyle={{ fontSize: 16 }} /></Col>
                  <Col span={8}><Statistic title="空闲" value={jvm.free} suffix="MB" precision={0} valueStyle={{ fontSize: 16 }} /></Col>
                </Row>
                <div style={{ marginTop: 12, fontSize: 12 }}>
                  <Text type="secondary">版本: {jvm.version}</Text><br />
                  <Text type="secondary" ellipsis>路径: {jvm.home}</Text>
                </div>
              </>
            ) : (<Text type="secondary">-</Text>)}
          </Card>
        </Col>
      </Row>

      {/* 磁盘信息 */}
      {serverInfo?.sysFiles && serverInfo.sysFiles.length > 0 && (
        <Card title="磁盘信息" size="small" style={{ marginTop: 16 }}>
          {serverInfo.sysFiles.map((file, idx) => (
            <div key={idx} style={{ padding: '8px 0', borderBottom: idx < serverInfo.sysFiles.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
              <Row gutter={16} align="middle">
                <Col span={6}>
                  <Text strong>{file.dirName}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>{file.sysTypeName} ({file.typeName})</Text>
                </Col>
                <Col span={14}>
                  <Progress percent={file.usage} size="small" />
                </Col>
                <Col span={4} style={{ textAlign: 'right' }}>
                  <Text>{file.used}/{file.total}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>剩余 {file.free}</Text>
                </Col>
              </Row>
            </div>
          ))}
        </Card>
      )}
    </PageContainer>
  );
};

export default ServerMonitor;
