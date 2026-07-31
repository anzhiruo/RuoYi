import { DeleteOutlined, EditOutlined, ExportOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { App, Button, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addConfig,
  exportConfig,
  listConfig,
  refreshConfigCache,
  removeConfig,
  type SysConfig,
  updateConfig,
} from '@/services/robbydata/system/config';
import { downloadBlob } from '@/utils/download';

const TYPE_MAP: Record<string, { text: string; color: string }> = {
  Y: { text: '内置参数', color: 'blue' },
  N: { text: '用户参数', color: 'green' },
};
const STATUS_MAP: Record<string, { text: string; status: 'Success' | 'Error' }> = {
  '0': { text: '正常', status: 'Success' },
  '1': { text: '停用', status: 'Error' },
};

const ConfigList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysConfig | undefined>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: SysConfig) => {
    const isEdit = !!currentRow?.configId;
    try {
      const data = { ...values, configId: currentRow?.configId };
      const res = isEdit ? await updateConfig(data) : await addConfig(data);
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
      const res = await removeConfig(ids);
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

  const handleRefreshCache = async () => {
    setLoading(true);
    try {
      const res = await refreshConfigCache();
      if (res.code === 0) {
        message.success('刷新缓存成功');
      } else {
        message.error(res.msg || '刷新缓存失败');
      }
    } catch {
      message.error('刷新缓存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportConfig({});
      await downloadBlob(blob, '参数数据.xlsx');
      message.success('导出成功');
    } catch (e: any) {
      message.error(e?.message || '导出失败');
    }
  };

  const columns: ProColumns<SysConfig>[] = [
    { title: '参数名称', dataIndex: 'configName', width: 160 },
    { title: '参数键名', dataIndex: 'configKey', width: 200 },
    {
      title: '参数键值',
      dataIndex: 'configValue',
      width: 240,
      ellipsis: true,
      search: false,
    },
    {
      title: '参数类型',
      dataIndex: 'configType',
      width: 100,
      valueType: 'select',
      valueEnum: { Y: { text: '内置参数' }, N: { text: '用户参数' } },
      render: (_, r) => {
        const t = TYPE_MAP[r.configType || 'N'] || TYPE_MAP.N;
        return <Tag color={t.color}>{t.text}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: STATUS_MAP,
      render: (_, r) => (
        <Tag color={r.status === '0' ? 'success' : 'error'}>
          {r.status === '0' ? '正常' : '停用'}
        </Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', width: 160, search: false },
    {
      title: '备注',
      dataIndex: 'remark',
      width: 150,
      ellipsis: true,
      search: false,
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:config:edit">
            <a
              key="edit"
              onClick={() => {
                setCurrentRow(record);
                setModalVisible(true);
              }}
            >
              <EditOutlined /> 修改
            </a>
          </Auth>
          <Auth perm="system:config:remove">
            <Popconfirm
              key="del"
              title="确认删除该参数配置？"
              onConfirm={() => handleRemove(String(record.configId))}
            >
              <a style={{ color: '#ff4d4f' }}>
                <DeleteOutlined /> 删除
              </a>
            </Popconfirm>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysConfig>
        headerTitle="参数配置"
        actionRef={actionRef}
        rowKey="configId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="add" perm="system:config:add">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setCurrentRow(undefined);
                setModalVisible(true);
              }}
            >
              新增
            </Button>
          </Auth>,
          <Auth key="export" perm="system:config:export">
            <Button icon={<ExportOutlined />} onClick={handleExport}>
              导出
            </Button>
          </Auth>,
          <Auth key="cache" perm="system:config:edit">
            <Button
              icon={<ReloadOutlined />}
              loading={loading}
              onClick={handleRefreshCache}
            >
              刷新缓存
            </Button>
          </Auth>,
        ]}
        request={async (params) => {
          try {
            const res = await listConfig({
              pageNum: params.current,
              pageSize: params.pageSize,
              configName: params.configName,
              configKey: params.configKey,
              configType: params.configType,
            });
            return {
              data: res.rows || [],
              total: res.total || 0,
              success: res.code === 0,
            };
          } catch {
            return { data: [], total: 0, success: false };
          }
        }}
        columns={columns}
        pagination={{ defaultPageSize: 10 }}
      />

      <ModalForm
        title={currentRow?.configId ? '修改参数配置' : '新增参数配置'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0', configType: 'N' }}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText
          name="configName"
          label="参数名称"
          placeholder="如 用户默认密码"
          rules={[{ required: true, message: '请输入参数名称' }]}
        />
        <ProFormText
          name="configKey"
          label="参数键名"
          placeholder="如 sys.user.defaultPwd"
          rules={[{ required: true, message: '请输入参数键名' }]}
          disabled={!!currentRow?.configId}
          tooltip="新增后不可修改键名"
        />
        <ProFormTextArea
          name="configValue"
          label="参数键值"
          placeholder="请输入参数键值"
          rules={[{ required: true, message: '请输入参数键值' }]}
          fieldProps={{ rows: 3 }}
        />
        <ProFormSelect
          name="configType"
          label="参数类型"
          options={[
            { value: 'Y', label: '内置参数' },
            { value: 'N', label: '用户参数' },
          ]}
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={[
            { value: '0', label: '正常' },
            { value: '1', label: '停用' },
          ]}
        />
        <ProFormText name="remark" label="备注" />
      </ModalForm>
    </PageContainer>
  );
};

export default ConfigList;
