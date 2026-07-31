import { ClearOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { App, Button, Card, Col, Modal, Popconfirm, Row, Space, Table, Typography } from 'antd';
import React from 'react';
import { clearAllCache, clearCacheKey, clearCacheName } from '@/services/robbydata/monitor/cache';

const { Text, Paragraph } = Typography;

/** 预定义常用缓存名 */
const DEFAULT_CACHE_NAMES = [
  'sys_config', 'sys_dict', 'sys_dept', 'sys_menu',
  'sys_role', 'sys_user', 'shiro-activeSessionCache',
  'shiro-authorizationCache', 'shiro-authenticationCache',
];

const CacheMonitor: React.FC = () => {
  const { message } = App.useApp();

  const handleClearName = async (cacheName: string) => {
    try {
      const res = await clearCacheName(cacheName);
      if (res.code === 0) {
        message.success(`缓存「${cacheName}」已清空`);
      } else {
        message.error(res.msg || '清空失败');
      }
    } catch {
      message.error('清空失败');
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await clearAllCache();
      if (res.code === 0) {
        message.success('全部缓存已清空');
      } else {
        message.error(res.msg || '清空失败');
      }
    } catch {
      message.error('清空失败');
    }
  };

  const showClearAllConfirm = () => {
    Modal.confirm({
      title: '确认清空全部缓存？',
      icon: <ExclamationCircleOutlined />,
      content: '此操作将清空所有缓存数据，可能影响系统性能。',
      onOk: handleClearAll,
      okButtonProps: { danger: true },
    });
  };

  return (
    <PageContainer>
      <Row gutter={[16, 16]}>
        {/* 操作区 */}
        <Col span={24}>
          <Card
            title="缓存管理"
            extra={
              <Popconfirm
                title="确认清空全部缓存？"
                description="此操作不可恢复"
                onConfirm={handleClearAll}
                okButtonProps={{ danger: true }}
              >
                <Button type="primary" danger icon={<ClearOutlined />}>
                  清空全部缓存
                </Button>
              </Popconfirm>
            }
          >
            <Paragraph type="secondary" style={{ marginBottom: 16 }}>
              以下是系统中的常用缓存列表。点击「清空」可清除对应模块的缓存数据。
              <br />
              注：由于后端缓存列表查询接口返回 HTML 片段而非 JSON，此处展示预定义缓存列表。
            </Paragraph>
          </Card>
        </Col>

        {/* 缓存列表 */}
        <Col xs={24} lg={12}>
          <Card size="small" title="系统缓存">
            {DEFAULT_CACHE_NAMES.map((name) => (
              <div
                key={name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderBottom: '1px solid #f0f0f0',
                }}
              >
                <Space>
                  <Text code>{name}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {name.startsWith('sys_') ? '系统模块缓存' : 'Shiro 安全缓存'}
                  </Text>
                </Space>
                <Popconfirm
                  title="确认清空？"
                  onConfirm={() => handleClearName(name)}
                >
                  <Button size="small" icon={<DeleteOutlined />} danger>
                    清空
                  </Button>
                </Popconfirm>
              </div>
            ))}
          </Card>
        </Col>

        {/* 使用说明 */}
        <Col xs={24} lg={12}>
          <Card size="small" title="缓存说明">
            <Table
              dataSource={[
                { key: 'sys_config', desc: '系统参数配置缓存，修改参数后需刷新' },
                { key: 'sys_dict', desc: '字典数据缓存，修改字典后需刷新' },
                { key: 'sys_dept', desc: '部门树缓存' },
                { key: 'sys_menu', desc: '菜单/权限缓存，修改菜单后需刷新' },
                { key: 'sys_role', desc: '角色数据缓存' },
                { key: 'sys_user', desc: '用户信息缓存' },
                { key: 'shiro-*', desc: 'Shiro 会话/授权/认证缓存' },
              ]}
              columns={[
                { title: '缓存键', dataIndex: 'key', width: 160, render: (v: string) => <Text code>{v}</Text> },
                { title: '说明', dataIndex: 'desc' },
              ]}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </PageContainer>
  );
};

export default CacheMonitor;
