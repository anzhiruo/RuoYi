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
import { App, Button, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addPost,
  listPost,
  removePost,
  type SysPost,
  updatePost,
} from '@/services/robbydata/system/post';

const PostList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysPost | undefined>();

  const handleSubmit = async (values: SysPost) => {
    const isEdit = !!currentRow?.postId;
    try {
      const data = { ...values, postId: currentRow?.postId };
      const res = isEdit ? await updatePost(data) : await addPost(data);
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
      const res = await removePost(ids);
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

  const columns: ProColumns<SysPost>[] = [
    { title: '岗位编码', dataIndex: 'postCode', width: 140 },
    { title: '岗位名称', dataIndex: 'postName', width: 160 },
    { title: '显示顺序', dataIndex: 'postSort', width: 90, search: false },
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
    { title: '创建时间', dataIndex: 'createTime', width: 160, search: false },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:post:edit">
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
          <Auth perm="system:post:remove">
            <Popconfirm
              key="del"
              title="确认删除该岗位？"
              onConfirm={() => handleRemove(String(record.postId))}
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
      <ProTable<SysPost>
        headerTitle="岗位管理"
        actionRef={actionRef}
        rowKey="postId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="add" perm="system:post:add">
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
            const res = await listPost({
              pageNum: params.current,
              pageSize: params.pageSize,
              postCode: params.postCode,
              postName: params.postName,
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
        title={currentRow?.postId ? '修改岗位' : '新增岗位'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0', postSort: 0 }}
        modalProps={{ destroyOnHidden: true, width: 560 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText
          name="postCode"
          label="岗位编码"
          placeholder="如 ceo、se"
          rules={[{ required: true, message: '请输入岗位编码' }]}
        />
        <ProFormText
          name="postName"
          label="岗位名称"
          rules={[{ required: true, message: '请输入岗位名称' }]}
        />
        <ProFormDigit
          name="postSort"
          label="显示顺序"
          min={0}
          fieldProps={{ precision: 0 }}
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

export default PostList;
