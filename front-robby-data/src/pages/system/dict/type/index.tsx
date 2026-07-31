import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ProfileOutlined,
} from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormSelect,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import { history } from '@umijs/max';
import { App, Button, Popconfirm, Space, Switch, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addDictType,
  listDictType,
  removeDictType,
  type SysDictType,
  updateDictType,
} from '@/services/robbydata/system/dict';

const DictTypeList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysDictType | undefined>();

  const handleSubmit = async (values: SysDictType) => {
    const isEdit = !!currentRow?.dictId;
    try {
      const data = { ...values, dictId: currentRow?.dictId };
      const res = isEdit ? await updateDictType(data) : await addDictType(data);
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
      const res = await removeDictType(ids);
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

  const columns: ProColumns<SysDictType>[] = [
    { title: '字典名称', dataIndex: 'dictName', width: 160 },
    {
      title: '字典类型',
      dataIndex: 'dictType',
      width: 180,
      render: (_, record) => (
        <a
          onClick={() =>
            history.push(`/system/dict/data?dictType=${record.dictType}`)
          }
        >
          {record.dictType}
        </a>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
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
      width: 200,
      search: false,
      ellipsis: true,
    },
    { title: '创建时间', dataIndex: 'createTime', width: 160, search: false },
    {
      title: '操作',
      key: 'option',
      width: 220,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:dict:list">
            <a
              key="data"
              onClick={() =>
                history.push(`/system/dict/data?dictType=${record.dictType}`)
              }
            >
              <ProfileOutlined /> 数据
            </a>
          </Auth>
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
              title="确认删除该字典类型？"
              onConfirm={() => handleRemove(String(record.dictId))}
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
      <ProTable<SysDictType>
        headerTitle="字典类型"
        actionRef={actionRef}
        rowKey="dictId"
        search={{ labelWidth: 'auto' }}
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
            const res = await listDictType({
              pageNum: params.current,
              pageSize: params.pageSize,
              dictName: params.dictName,
              dictType: params.dictType,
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
        title={currentRow?.dictId ? '修改字典类型' : '新增字典类型'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0' }}
        modalProps={{ destroyOnHidden: true, width: 560 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText
          name="dictName"
          label="字典名称"
          rules={[{ required: true, message: '请输入字典名称' }]}
        />
        <ProFormText
          name="dictType"
          label="字典类型"
          placeholder="如 sys_user_sex"
          rules={[{ required: true, message: '请输入字典类型' }]}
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

export default DictTypeList;
