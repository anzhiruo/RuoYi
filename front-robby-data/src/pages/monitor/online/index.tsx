import { LogoutOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { App, Button, Popconfirm, Space, Tag } from 'antd';
import React, { useRef } from 'react';
import { Auth } from '@/components';
import { forceLogout, listOnline, type SysUserOnline } from '@/services/robbydata/monitor/online';

const OnlineList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();

  const handleForceLogout = async (ids: string) => {
    try {
      const res = await forceLogout(ids);
      if (res.code === 0) {
        message.success('强退成功');
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '强退失败');
      }
    } catch {
      message.error('强退失败');
    }
  };

  const columns: ProColumns<SysUserOnline>[] = [
    { title: '会话编号', dataIndex: 'sessionId', width: 200, ellipsis: true },
    { title: '登录名称', dataIndex: 'loginName', width: 120 },
    { title: '部门名称', dataIndex: 'deptName', width: 120, search: false },
    { title: '登录IP', dataIndex: 'ipaddr', width: 140 },
    { title: '登录地点', dataIndex: 'loginLocation', width: 140, search: false },
    { title: '浏览器', dataIndex: 'browser', width: 120, search: false },
    { title: '操作系统', dataIndex: 'os', width: 100, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      search: false,
      render: (_, r) => (
        <Tag color={r.status === 'on_line' ? 'success' : 'default'}>
          {r.status === 'on_line' ? '在线' : '离线'}
        </Tag>
      ),
    },
    {
      title: '登录时间',
      dataIndex: 'startTimestamp',
      width: 160,
      search: false,
      render: (_, r) => r.startTimestamp || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 100,
      valueType: 'option',
      render: (_, record) => (
        <Auth perm="monitor:online:forceLogout">
          <Popconfirm
            title="确认强退该用户？"
            onConfirm={() => handleForceLogout(record.sessionId!)}
          >
            <a style={{ color: '#ff4d4f' }}>
              <LogoutOutlined /> 强退
            </a>
          </Popconfirm>
        </Auth>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysUserOnline>
        headerTitle="在线用户"
        actionRef={actionRef}
        rowKey="sessionId"
        search={{ labelWidth: 'auto' }}
        request={async (params) => {
          try {
            const res = await listOnline({
              pageNum: params.current,
              pageSize: params.pageSize,
              loginName: params.loginName,
              ipaddr: params.ipaddr,
            });
            return { data: res.rows || [], total: res.total || 0, success: res.code === 0 };
          } catch {
            return { data: [], total: 0, success: false };
          }
        }}
        columns={columns}
        rowSelection={{
          onChange: () => {},
        }}
        tableAlertOptionRender={({ selectedRowKeys }) => (
          <Auth perm="monitor:online:batchForceLogout">
            <Popconfirm
              title="确认强退所选用户？"
              onConfirm={() => handleForceLogout(selectedRowKeys.join(','))}
            >
              <Button type="link" danger>批量强退</Button>
            </Popconfirm>
          </Auth>
        )}
        pagination={{ defaultPageSize: 10 }}
      />
    </PageContainer>
  );
};

export default OnlineList;
