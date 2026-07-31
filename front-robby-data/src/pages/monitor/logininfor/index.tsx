import { DeleteOutlined, ExportOutlined, LockOutlined, RedoOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { App, Button, Popconfirm, Space, Tag } from 'antd';
import React, { useRef } from 'react';
import { Auth } from '@/components';
import {
  cleanLogininfor,
  exportLogininfor,
  listLogininfor,
  removeLogininfor,
  type SysLogininfor,
  unlockAccount,
} from '@/services/robbydata/monitor/logininfor';
import { downloadBlob } from '@/utils/download';

const LogininforList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();

  const handleRemove = async (ids: string) => {
    try {
      const res = await removeLogininfor(ids);
      if (res.code === 0) {
        message.success('删除成功');
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '删除失败');
      }
    } catch {
      message.error('删除失败');
    }
  };

  const handleClean = async () => {
    try {
      const res = await cleanLogininfor();
      if (res.code === 0) {
        message.success('清空成功');
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '清空失败');
      }
    } catch {
      message.error('清空失败');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportLogininfor({});
      await downloadBlob(blob, '登录日志.xlsx');
      message.success('导出成功');
    } catch (e: any) { message.error(e?.message || '导出失败'); }
  };

  const handleUnlock = async (loginName: string) => {
    try {
      const res = await unlockAccount(loginName);
      if (res.code === 0) {
        message.success('解锁成功');
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '解锁失败');
      }
    } catch {
      message.error('解锁失败');
    }
  };

  const columns: ProColumns<SysLogininfor>[] = [
    { title: '登录名称', dataIndex: 'loginName', width: 120 },
    { title: '登录IP', dataIndex: 'ipaddr', width: 140 },
    { title: '登录地点', dataIndex: 'loginLocation', width: 140, search: false },
    { title: '浏览器', dataIndex: 'browser', width: 120, search: false },
    { title: '操作系统', dataIndex: 'os', width: 100, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: { '0': { text: '成功' }, '1': { text: '失败' } },
      render: (_, r) => (
        <Tag color={r.status === '0' ? 'success' : 'error'}>
          {r.status === '0' ? '成功' : '失败'}
        </Tag>
      ),
    },
    { title: '提示消息', dataIndex: 'msg', width: 200, ellipsis: true, search: false },
    {
      title: '登录时间',
      dataIndex: 'loginTime',
      width: 160,
      search: false,
      render: (_, r) => r.loginTime || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="monitor:logininfor:remove">
            <Popconfirm title="确认删除？" onConfirm={() => handleRemove(String(record.infoId))}>
              <a style={{ color: '#ff4d4f' }}><DeleteOutlined /> 删除</a>
            </Popconfirm>
          </Auth>
          <Auth perm="monitor:logininfor:unlock">
            <a onClick={() => handleUnlock(record.loginName ?? '')}>
              <LockOutlined /> 解锁
            </a>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysLogininfor>
        headerTitle="登录日志"
        actionRef={actionRef}
        rowKey="infoId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="export" perm="monitor:logininfor:export">
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
          </Auth>,
          <Auth key="clean" perm="monitor:logininfor:remove">
            <Popconfirm title="确认清空所有登录日志？" onConfirm={handleClean}>
              <Button icon={<RedoOutlined />} danger>清空</Button>
            </Popconfirm>
          </Auth>,
        ]}
        request={async (params) => {
          try {
            const res = await listLogininfor({
              pageNum: params.current,
              pageSize: params.pageSize,
              loginName: params.loginName,
              ipaddr: params.ipaddr,
              status: params.status,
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
          <Space>
            <Auth perm="monitor:logininfor:remove">
              <Popconfirm title="确认删除所选？" onConfirm={() => handleRemove(selectedRowKeys.join(','))}>
                <Button type="link" danger>批量删除</Button>
              </Popconfirm>
            </Auth>
          </Space>
        )}
        pagination={{ defaultPageSize: 10 }}
      />
    </PageContainer>
  );
};

export default LogininforList;
