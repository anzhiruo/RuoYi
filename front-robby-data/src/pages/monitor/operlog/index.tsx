import { DeleteOutlined, ExportOutlined, EyeOutlined, RedoOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { App, Button, Descriptions, Drawer, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  cleanOperlog,
  exportOperlog,
  listOperlog,
  removeOperlog,
  type SysOperLog,
} from '@/services/robbydata/monitor/operlog';
import { downloadBlob } from '@/utils/download';

const BUSINESS_TYPE_MAP: Record<number, string> = {
  0: '其它', 1: '新增', 2: '修改', 3: '删除', 4: '授权',
  5: '导出', 6: '导入', 7: '强退', 8: '生成代码', 9: '清空数据',
};

const OperlogList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailData, setDetailData] = useState<SysOperLog | undefined>();

  const handleRemove = async (ids: string) => {
    try {
      const res = await removeOperlog(ids);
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
      const res = await cleanOperlog();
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
      const blob = await exportOperlog({});
      await downloadBlob(blob, '操作日志.xlsx');
      message.success('导出成功');
    } catch (e: any) { message.error(e?.message || '导出失败'); }
  };

  const handleViewDetail = async (record: SysOperLog) => {
    // 由于后端 GET /detail/{id} 返回 HTML，此处使用前端已有行数据展示
    setDetailData(record);
    setDetailVisible(true);
  };

  const columns: ProColumns<SysOperLog>[] = [
    { title: '系统模块', dataIndex: 'title', width: 140 },
    {
      title: '操作类型',
      dataIndex: 'businessType',
      width: 100,
      valueType: 'select',
      valueEnum: Object.entries(BUSINESS_TYPE_MAP).reduce((acc, [k, v]) => {
        acc[k] = { text: v };
        return acc;
      }, {} as Record<string, { text: string }>),
      render: (_, r) => (
        <Tag>{BUSINESS_TYPE_MAP[r.businessType ?? 0] || '其它'}</Tag>
      ),
    },
    { title: '操作人员', dataIndex: 'operName', width: 110 },
    { title: '部门', dataIndex: 'deptName', width: 110, search: false },
    { title: '主机', dataIndex: 'operIp', width: 130, search: false },
    { title: '操作地点', dataIndex: 'operLocation', width: 130, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: { '0': { text: '正常' }, '1': { text: '异常' } },
      render: (_, r) => (
        <Tag color={r.status === 0 ? 'success' : 'error'}>
          {r.status === 0 ? '正常' : '异常'}
        </Tag>
      ),
    },
    {
      title: '操作时间',
      dataIndex: 'operTime',
      width: 160,
      search: false,
      render: (_, r) => r.operTime || '-',
    },
    {
      title: '耗时(ms)',
      dataIndex: 'costTime',
      width: 90,
      search: false,
    },
    {
      title: '操作',
      key: 'option',
      width: 140,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a key="detail" onClick={() => handleViewDetail(record)}>
            <EyeOutlined /> 详情
          </a>
          <Auth perm="monitor:operlog:remove">
            <Popconfirm title="确认删除？" onConfirm={() => handleRemove(String(record.operId))}>
              <a style={{ color: '#ff4d4f' }}><DeleteOutlined /> 删除</a>
            </Popconfirm>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysOperLog>
        headerTitle="操作日志"
        actionRef={actionRef}
        rowKey="operId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="export" perm="monitor:operlog:export">
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
          </Auth>,
          <Auth key="clean" perm="monitor:operlog:remove">
            <Popconfirm title="确认清空所有操作日志？" onConfirm={handleClean}>
              <Button icon={<RedoOutlined />} danger>清空</Button>
            </Popconfirm>
          </Auth>,
        ]}
        request={async (params) => {
          try {
            const res = await listOperlog({
              pageNum: params.current,
              pageSize: params.pageSize,
              title: params.title,
              businessType: params.businessType ? Number(params.businessType) : undefined,
              operName: params.operName,
              status: params.status != null ? Number(params.status) : undefined,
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
          <Auth perm="monitor:operlog:remove">
            <Popconfirm title="确认删除所选？" onConfirm={() => handleRemove(selectedRowKeys.join(','))}>
              <Button type="link" danger>批量删除</Button>
            </Popconfirm>
          </Auth>
        )}
        pagination={{ defaultPageSize: 10 }}
      />

      {/* 操作日志详情抽屉 */}
      <Drawer title="操作日志详情" open={detailVisible} onClose={() => setDetailVisible(false)} width={560}>
        {detailData ? (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="系统模块">{detailData.title}</Descriptions.Item>
            <Descriptions.Item label="操作类型">
              {BUSINESS_TYPE_MAP[detailData.businessType ?? 0] || '其它'}
            </Descriptions.Item>
            <Descriptions.Item label="请求URL">{detailData.operUrl}</Descriptions.Item>
            <Descriptions.Item label="请求方式">{detailData.requestMethod}</Descriptions.Item>
            <Descriptions.Item label="操作人员">{detailData.operName}</Descriptions.Item>
            <Descriptions.Item label="部门">{detailData.deptName || '-'}</Descriptions.Item>
            <Descriptions.Item label="主机">{detailData.operIp}</Descriptions.Item>
            <Descriptions.Item label="地点">{detailData.operLocation || '-'}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={detailData.status === 0 ? 'success' : 'error'}>
                {detailData.status === 0 ? '正常' : '异常'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="操作时间">{detailData.operTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="耗时">{detailData.costTime != null ? `${detailData.costTime} ms` : '-'}</Descriptions.Item>
            <Descriptions.Item label="请求参数">
              <div style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                {detailData.operParam || '-'}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="返回结果">
              <div style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
                {detailData.jsonResult || '-'}
              </div>
            </Descriptions.Item>
            {detailData.status === 1 && (
              <Descriptions.Item label="错误信息">
                <div style={{ color: '#ff4d4f', whiteSpace: 'pre-wrap' }}>{detailData.errorMsg || '-'}</div>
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

export default OperlogList;
