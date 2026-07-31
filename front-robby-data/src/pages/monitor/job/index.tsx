import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  EyeOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  RedoOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import type { ActionType, ProColumns, ProFormInstance } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormRadio,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { App, Button, Descriptions, Drawer, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addJob,
  changeJobStatus,
  exportJob,
  listJob,
  removeJob,
  runJob,
  type SysJob,
  updateJob,
} from '@/services/robbydata/monitor/job';
import { downloadBlob } from '@/utils/download';
import CronModal from './components/CronModal';

const MISFIRE_MAP: Record<string, string> = {
  '1': '立即执行',
  '2': '执行一次',
  '3': '放弃执行',
};
const STATUS_MAP: Record<string, { text: string; status: 'Success' | 'Error' }> = {
  '0': { text: '正常', status: 'Success' },
  '1': { text: '暂停', status: 'Error' },
};

const JobList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysJob | undefined>();
  const [detailDrawer, setDetailDrawer] = useState(false);
  const [detailRow, setDetailRow] = useState<SysJob | undefined>();
  const [cronVisible, setCronVisible] = useState(false);
  const formRef = useRef<ProFormInstance>(null);

  const handleSubmit = async (values: SysJob) => {
    const isEdit = !!currentRow?.jobId;
    try {
      const data = { ...values, jobId: currentRow?.jobId };
      const res = isEdit ? await updateJob(data) : await addJob(data);
      if (res.code === 0) {
        message.success(isEdit ? '修改成功' : '新增成功');
        setModalVisible(false);
        setCurrentRow(undefined);
        actionRef.current?.reload();
        return true;
      }
      message.error(res.msg || '操作失败');
      return false;
    } catch {
      message.error('操作失败');
      return false;
    }
  };

  const handleRemove = async (ids: string) => {
    try {
      const res = await removeJob(ids);
      if (res.code === 0) { message.success('删除成功'); actionRef.current?.reload(); }
      else { message.error(res.msg || '删除失败'); }
    } catch { message.error('删除失败'); }
  };

  const handleStatusChange = async (record: SysJob) => {
    const newStatus = record.status === '0' ? '1' : '0';
    try {
      const res = await changeJobStatus({ jobId: record.jobId!, status: newStatus });
      if (res.code === 0) { message.success('操作成功'); actionRef.current?.reload(); }
      else { message.error(res.msg || '操作失败'); }
    } catch { message.error('操作失败'); }
  };

  const handleRun = async (record: SysJob) => {
    try {
      const res = await runJob({ jobId: record.jobId!, jobGroup: record.jobGroup! });
      if (res.code === 0) { message.success('执行成功'); actionRef.current?.reload(); }
      else { message.error(res.msg || '执行失败'); }
    } catch { message.error('执行失败'); }
  };

  const handleExport = async () => {
    try {
      const blob = await exportJob({});
      await downloadBlob(blob, '定时任务.xlsx');
      message.success('导出成功');
    } catch (e: any) { message.error(e?.message || '导出失败'); }
  };

  const columns: ProColumns<SysJob>[] = [
    { title: '任务编号', dataIndex: 'jobId', width: 90, search: false },
    { title: '任务名称', dataIndex: 'jobName', width: 150, ellipsis: true },
    { title: '任务组名', dataIndex: 'jobGroup', width: 120 },
    { title: '调用目标', dataIndex: 'invokeTarget', width: 240, ellipsis: true, search: false },
    { title: 'Cron表达式', dataIndex: 'cronExpression', width: 140, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: { '0': { text: '正常' }, '1': { text: '暂停' } },
      render: (_, r) => (
        <Tag color={r.status === '0' ? 'success' : 'error'}>
          {r.status === '0' ? '正常' : '暂停'}
        </Tag>
      ),
    },
    {
      title: '下次执行',
      dataIndex: 'nextValidTime',
      width: 160,
      search: false,
      render: (_, r) => r.nextValidTime || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 280,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="monitor:job:detail">
            <a onClick={() => { setDetailRow(record); setDetailDrawer(true); }}>
              <EyeOutlined /> 详情
            </a>
          </Auth>
          <Auth perm="monitor:job:edit">
            <a onClick={() => { setCurrentRow(record); setModalVisible(true); }}>
              <EditOutlined /> 修改
            </a>
          </Auth>
          <Auth perm="monitor:job:changeStatus">
            <Popconfirm
              title={record.status === '0' ? '确认暂停该任务？' : '确认恢复该任务？'}
              onConfirm={() => handleStatusChange(record)}
            >
              <a>{record.status === '0' ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                {' '}{record.status === '0' ? '暂停' : '恢复'}
              </a>
            </Popconfirm>
          </Auth>
          <Auth perm="monitor:job:changeStatus">
            <Popconfirm title="确认立即执行一次？" onConfirm={() => handleRun(record)}>
              <a style={{ color: '#1677ff' }}><ThunderboltOutlined /> 执行</a>
            </Popconfirm>
          </Auth>
          <Auth perm="monitor:job:remove">
            <Popconfirm title="确认删除该任务？" onConfirm={() => handleRemove(String(record.jobId))}>
              <a style={{ color: '#ff4d4f' }}><DeleteOutlined /> 删除</a>
            </Popconfirm>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysJob>
        headerTitle="定时任务"
        actionRef={actionRef}
        rowKey="jobId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="add" perm="monitor:job:add">
            <Button type="primary" icon={<PlusOutlined />}
              onClick={() => { setCurrentRow(undefined); setModalVisible(true); }}>
              新增
            </Button>
          </Auth>,
          <Auth key="export" perm="monitor:job:export">
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
          </Auth>,
        ]}
        request={async (params) => {
          try {
            const res = await listJob({
              pageNum: params.current, pageSize: params.pageSize,
              jobName: params.jobName, jobGroup: params.jobGroup, status: params.status,
            });
            return { data: res.rows || [], total: res.total || 0, success: res.code === 0 };
          } catch { return { data: [], total: 0, success: false }; }
        }}
        columns={columns}
        rowSelection={{ onChange: () => {} }}
        tableAlertOptionRender={({ selectedRowKeys }) => (
          <Auth perm="monitor:job:remove">
            <Popconfirm title="确认删除所选任务？" onConfirm={() => handleRemove(selectedRowKeys.join(','))}>
              <Button type="link" danger>批量删除</Button>
            </Popconfirm>
          </Auth>
        )}
        pagination={{ defaultPageSize: 10 }}
      />

      <ModalForm
        title={currentRow?.jobId ? '修改任务' : '新增任务'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        formRef={formRef}
        initialValues={currentRow || { status: '0', concurrent: '0', misfirePolicy: '1' }}
        modalProps={{ destroyOnHidden: true, width: 640 }}
        onFinish={handleSubmit}
      >
        <ProFormText name="jobName" label="任务名称"
          rules={[{ required: true, message: '请输入任务名称' }]} />
        <ProFormText name="jobGroup" label="任务组名"
          initialValue="DEFAULT"
          rules={[{ required: true, message: '请输入任务组名' }]} />
        <ProFormTextArea name="invokeTarget" label="调用目标"
          placeholder="示例：ryTask.ryNoParams"
          rules={[{ required: true, message: '请输入调用目标' }]}
          fieldProps={{ rows: 3 }} />
        <ProFormText label="Cron 表达式"
          name="cronExpression"
          placeholder="示例：0 0 2 * * ?"
          rules={[{ required: true, message: '请输入 Cron 表达式' }]}
          fieldProps={{
            addonAfter: (
              <a onClick={() => setCronVisible(true)}>生成</a>
            ),
          }}
        />
        <ProFormRadio.Group name="misfirePolicy" label="计划策略"
          options={[
            { value: '1', label: '立即执行' },
            { value: '2', label: '执行一次' },
            { value: '3', label: '放弃执行' },
          ]} />
        <ProFormRadio.Group name="concurrent" label="是否并发"
          options={[
            { value: '0', label: '允许' },
            { value: '1', label: '禁止' },
          ]} />
        <ProFormRadio.Group name="status" label="状态"
          options={[
            { value: '0', label: '正常' },
            { value: '1', label: '暂停' },
          ]} />
        <ProFormText name="remark" label="备注" />
      </ModalForm>

      <Drawer title="任务详情" open={detailDrawer} onClose={() => setDetailDrawer(false)} width={560}>
        {detailRow ? (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="任务编号">{detailRow.jobId}</Descriptions.Item>
            <Descriptions.Item label="任务名称">{detailRow.jobName}</Descriptions.Item>
            <Descriptions.Item label="任务组名">{detailRow.jobGroup}</Descriptions.Item>
            <Descriptions.Item label="调用目标">
              <code style={{ wordBreak: 'break-all' }}>{detailRow.invokeTarget}</code>
            </Descriptions.Item>
            <Descriptions.Item label="Cron 表达式">{detailRow.cronExpression}</Descriptions.Item>
            <Descriptions.Item label="计划策略">
              {MISFIRE_MAP[detailRow.misfirePolicy || '1'] || detailRow.misfirePolicy}
            </Descriptions.Item>
            <Descriptions.Item label="并发执行">
              {detailRow.concurrent === '0' ? '允许' : '禁止'}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={detailRow.status === '0' ? 'success' : 'error'}>
                {detailRow.status === '0' ? '正常' : '暂停'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建者">{detailRow.createBy}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{detailRow.createTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="更新者">{detailRow.updateBy || '-'}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{detailRow.updateTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="备注">{detailRow.remark || '-'}</Descriptions.Item>
          </Descriptions>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>暂无数据</div>
        )}
      </Drawer>

      <CronModal
        open={cronVisible}
        onClose={() => setCronVisible(false)}
        onSelect={(expr) => {
          formRef.current?.setFieldsValue({ cronExpression: expr });
        }}
      />
    </PageContainer>
  );
};

export default JobList;
