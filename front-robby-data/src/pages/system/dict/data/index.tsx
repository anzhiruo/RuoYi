import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import { useSearchParams } from '@umijs/max';
import { App, Button, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addDictData,
  listDictData,
  removeDictData,
  type SysDictData,
  updateDictData,
} from '@/services/robbydata/system/dict';

const LIST_CLASS_COLOR: Record<string, string> = {
  default: 'default',
  primary: 'processing',
  success: 'success',
  info: 'cyan',
  warning: 'warning',
  danger: 'error',
};

const DictDataList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysDictData | undefined>();
  const [searchParams] = useSearchParams();
  const dictTypeFromUrl = searchParams.get('dictType') || '';

  const handleSubmit = async (values: SysDictData) => {
    const isEdit = !!currentRow?.dictCode;
    try {
      const data = {
        ...values,
        dictCode: currentRow?.dictCode,
        dictType: values.dictType || dictTypeFromUrl,
      };
      const res = isEdit ? await updateDictData(data) : await addDictData(data);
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
      const res = await removeDictData(ids);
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

  const columns: ProColumns<SysDictData>[] = [
    { title: '字典标签', dataIndex: 'dictLabel', width: 140 },
    { title: '字典键值', dataIndex: 'dictValue', width: 140 },
    {
      title: '样式',
      dataIndex: 'listClass',
      width: 90,
      search: false,
      render: (_, r) =>
        r.listClass ? (
          <Tag color={LIST_CLASS_COLOR[r.listClass] || 'default'}>
            {r.listClass}
          </Tag>
        ) : (
          '-'
        ),
    },
    { title: '排序', dataIndex: 'dictSort', width: 70, search: false },
    {
      title: '默认',
      dataIndex: 'isDefault',
      width: 70,
      search: false,
      render: (_, r) =>
        r.isDefault === 'Y' ? <Tag color="green">是</Tag> : '否',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: { '0': { text: '正常' }, '1': { text: '停用' } },
      render: (_, r) => (
        <Tag color={r.status === '0' ? 'success' : 'error'}>
          {r.status === '0' ? '正常' : '停用'}
        </Tag>
      ),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      width: 180,
      search: false,
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:dict:edit">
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
          <Auth perm="system:dict:remove">
            <Popconfirm
              key="del"
              title="确认删除该字典数据？"
              onConfirm={() => handleRemove(String(record.dictCode))}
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
      <ProTable<SysDictData>
        headerTitle={`字典数据${dictTypeFromUrl ? `（${dictTypeFromUrl}）` : ''}`}
        actionRef={actionRef}
        rowKey="dictCode"
        search={{ labelWidth: 'auto' }}
        form={{ initialValues: { dictType: dictTypeFromUrl } }}
        toolBarRender={() => [
          <Auth key="add" perm="system:dict:add">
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
        ]}
        request={async (params) => {
          try {
            const res = await listDictData({
              pageNum: params.current,
              pageSize: params.pageSize,
              dictType: params.dictType || dictTypeFromUrl,
              dictLabel: params.dictLabel,
              status: params.status,
            });
            return {
              data: (res as any)?.rows || [],
              total: (res as any)?.total || 0,
              success: (res as any)?.code === 0,
            };
          } catch {
            return { data: [], total: 0, success: false };
          }
        }}
        columns={columns}
        pagination={{ defaultPageSize: 10 }}
      />

      <ModalForm
        title={currentRow?.dictCode ? '修改字典数据' : '新增字典数据'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={
          currentRow || {
            status: '0',
            isDefault: 'N',
            dictType: dictTypeFromUrl,
            dictSort: 0,
          }
        }
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText
          name="dictType"
          label="字典类型"
          rules={[{ required: true, message: '请输入字典类型' }]}
          disabled={!!dictTypeFromUrl}
        />
        <ProFormText
          name="dictLabel"
          label="字典标签"
          rules={[{ required: true, message: '请输入字典标签' }]}
        />
        <ProFormText
          name="dictValue"
          label="字典键值"
          rules={[{ required: true, message: '请输入字典键值' }]}
        />
        <ProFormSelect
          name="listClass"
          label="回显样式"
          options={[
            { value: 'default', label: '默认' },
            { value: 'primary', label: '主要' },
            { value: 'success', label: '成功' },
            { value: 'info', label: '信息' },
            { value: 'warning', label: '警告' },
            { value: 'danger', label: '危险' },
          ]}
        />
        <ProFormDigit
          name="dictSort"
          label="排序"
          min={0}
          fieldProps={{ precision: 0 }}
        />
        <ProFormSelect
          name="isDefault"
          label="默认"
          options={[
            { value: 'Y', label: '是' },
            { value: 'N', label: '否' },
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

export default DictDataList;
