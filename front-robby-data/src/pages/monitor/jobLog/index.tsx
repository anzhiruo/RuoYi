import {
  ClearOutlined,
  DeleteOutlined,
  ExportOutlined,
  EyeOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { App, Button, Descriptions, Drawer, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  cleanJobLog,
  exportJobLog,
  listJobLog,
  removeJobLog,
  type SysJobLog,
} from '@/services/robbydata/monitor/jobLog';
import { downloadBlob } from '@/utils/download';

const JobLogList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [detailDrawer, setDetailDrawer] = useState(false);
  const [detailRow, setDetailRow] = useState<SysJobLog | undefined>();

  const handleRemove = async (ids: string) => {
    try {
      const res = await removeJobLog(ids);
      if (res.code === 0) { message.success('删除成功'); actionRef.current?.reload(); }
      else { message.error(res.msg || '删除失败'); }
    } catch { message.error('删除失败'); }
  };

  const handleClean = async () => {
    try {
      const res = await cleanJobLog();
      if (res.code === 0) { message.success('清空成功'); actionRef.current?.reload(); }
      else { message.error(res.msg || '清空失败'); }
    } catch { message.error('清空失败'); }
  };

  const handleExport = async () => {
    try {
      const blob = await exportJobLog({});
      await downloadBlob(blob, '定时任务日志.xlsx');
      message.success('导出成功');
    } catch (e: any) { message.error(e?.message || '导出失败'); }
  };

  const columns: ProColumns<SysJobLog>[] = [
    { title: '日志编号', dataIndex: 'jobLogId', width: 90, search: false },
    { title: '任务名称', dataIndex: 'jobName', width: 160 },
    { title: '任务组名', dataIndex: 'jobGroup', width: 120 },
    { title: '调用目标', dataIndex: 'invokeTarget', width: 200, ellipsis: true, search: false },
    { title: '日志信息', dataIndex: 'jobMessage', width: 200, ellipsis: true, search: false },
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
    {
      title: '执行时间',
      dataIndex: 'startTime',
      width: 160,
      search: false,
      render: (_, r) => r.startTime || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="monitor:job:detail">
            <a onClick={() => { setDetailRow(record); setDetailDrawer(true); }}>
              <EyeOutlined /> 详情
            </a>
          </Auth>
          <Auth perm="monitor:job:remove">
            <Popconfirm title="确认删除？" onConfirm={() => handleRemove(String(record.jobLogId))}>
              <a style={{ color: '#ff4d4f' }}><DeleteOutlined /> 删除</a>
            </Popconfirm>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysJobLog>
        headerTitle="定时任务日志"
        actionRef={actionRef}
        rowKey="jobLogId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="export" perm="monitor:job:export">
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
          </Auth>,
          <Auth key="clean" perm="monitor:job:remove">
            <Popconfirm title="确认清空所有日志？" onConfirm={handleClean}>
              <Button icon={<ClearOutlined />} danger>清空</Button>
            </Popconfirm>
          </Auth>,
        ]}
        request={async (params) => {
          try {
            const res = await listJobLog({
              pageNum: params.current, pageSize: params.pageSize,
              jobName: params.jobName, jobGroup: params.jobGroup, status: params.status,
            });
            return { data: res.rows || [], total: res.total || 0, success: res.code === 0 };
          } catch { return { data: [], total: 0, success: false }; }
        }}
        columns={columns}
        rowSelection={{ onChange: () => {} }}
        tableAlertOptionRender={({ selectedRowKeys }) => (
          <Space>
            <Auth perm="monitor:job:remove">
              <Popconfirm title="确认删除所选日志？" onConfirm={() => handleRemove(selectedRowKeys.join(','))}>
                <Button type="link" danger>批量删除</Button>
              </Popconfirm>
            </Auth>
          </Space>
        )}
        pagination={{ defaultPageSize: 10 }}
      />

      <Drawer title="日志详情" open={detailDrawer} onClose={() => setDetailDrawer(false)} width={560}>
        {detailRow ? (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="任务名称">{detailRow.jobName}</Descriptions.Item>
            <Descriptions.Item label="任务组名">{detailRow.jobGroup}</Descriptions.Item>
            <Descriptions.Item label="调用目标">
              <code style={{ wordBreak: 'break-all' }}>{detailRow.invokeTarget}</code>
            </Descriptions.Item>
            <Descriptions.Item label="日志信息">{detailRow.jobMessage || '-'}</Descriptions.Item>
            <Descriptions.Item label="执行状态">
              <Tag color={detailRow.status === '0' ? 'success' : 'error'}>
                {detailRow.status === '0' ? '成功' : '失败'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="开始时间">{detailRow.startTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="结束时间">{detailRow.endTime || '-'}</Descriptions.Item>
            {detailRow.status === '1' && (
              <Descriptions.Item label="异常信息">
                <pre style={{
                  whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                  maxHeight: 200, overflow: 'auto', fontSize: 12, color: '#ff4d4f',
                  background: '#fff2f0', borderRadius: 4, padding: 8,
                }}>
                  {detailRow.exceptionInfo || '-'}
                </pre>
              </Descriptions.Item>
            )}
          </Descriptions>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>暂无数据</div>
        )}
      </Drawer>
    </PageContainer>
  );
};

export default JobLogList;
