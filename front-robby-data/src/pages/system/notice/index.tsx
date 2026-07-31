import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProTable,
} from '@ant-design/pro-components';
import { App, Button, Descriptions, Drawer, Modal, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addNotice,
  listNotice,
  listReadUsers,
  removeNotice,
  type SysNotice,
  type SysNoticeReadUser,
  updateNotice,
} from '@/services/robbydata/system/notice';

const TYPE_MAP: Record<string, { text: string; color: string }> = {
  '1': { text: '通知', color: 'blue' },
  '2': { text: '公告', color: 'orange' },
};
const STATUS_MAP: Record<string, { text: string; status: 'Success' | 'Error' }> = {
  '0': { text: '正常', status: 'Success' },
  '1': { text: '关闭', status: 'Error' },
};

const NoticeList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysNotice | undefined>();
  // 详情抽屉
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailRow, setDetailRow] = useState<SysNotice | undefined>();
  // 已读用户弹窗
  const [readUsersVisible, setReadUsersVisible] = useState(false);
  const [readUsersNoticeId, setReadUsersNoticeId] = useState<number | undefined>();
  const readUsersActionRef = useRef<ActionType>(null);

  const handleSubmit = async (values: SysNotice) => {
    const isEdit = !!currentRow?.noticeId;
    try {
      const data = { ...values, noticeId: currentRow?.noticeId };
      const res = isEdit ? await updateNotice(data) : await addNotice(data);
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
      const res = await removeNotice(ids);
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

  // 列表接口已返回完整公告内容，直接用行数据打开抽屉（后端 /view/{id} 为 Thymeleaf HTML 页面，无法用于 AJAX）
  const handleViewDetail = (record: SysNotice) => {
    setDetailRow(record);
    setDetailVisible(true);
  };

  const columns: ProColumns<SysNotice>[] = [
    { title: '公告标题', dataIndex: 'noticeTitle', width: 240, ellipsis: true },
    {
      title: '类型',
      dataIndex: 'noticeType',
      width: 90,
      valueType: 'select',
      valueEnum: { '1': { text: '通知' }, '2': { text: '公告' } },
      render: (_, r) => {
        const t = TYPE_MAP[r.noticeType || '1'] || TYPE_MAP['1'];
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
          {r.status === '0' ? '正常' : '关闭'}
        </Tag>
      ),
    },
    { title: '创建者', dataIndex: 'createBy', width: 120, search: false },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      search: false,
      render: (_, r) => r.createTime || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 220,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:notice:list">
            <a
              key="view"
              onClick={() => handleViewDetail(record)}
            >
              <EyeOutlined /> 详情
            </a>
          </Auth>
          <Auth perm="system:notice:edit">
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
          <Auth perm="system:notice:remove">
            <Popconfirm
              key="del"
              title="确认删除该公告？"
              onConfirm={() => handleRemove(String(record.noticeId))}
            >
              <a style={{ color: '#ff4d4f' }}>
                <DeleteOutlined /> 删除
              </a>
            </Popconfirm>
          </Auth>
          <Auth perm="system:notice:list">
            <a
              key="read"
              onClick={() => {
                setReadUsersNoticeId(record.noticeId);
                setReadUsersVisible(true);
              }}
            >
              <TeamOutlined /> 已读用户
            </a>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysNotice>
        headerTitle="通知公告"
        actionRef={actionRef}
        rowKey="noticeId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Auth key="add" perm="system:notice:add">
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
            const res = await listNotice({
              pageNum: params.current,
              pageSize: params.pageSize,
              noticeTitle: params.noticeTitle,
              noticeType: params.noticeType,
              status: params.status,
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

      {/* 新增/编辑表单 */}
      <ModalForm
        title={currentRow?.noticeId ? '修改公告' : '新增公告'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0', noticeType: '2' }}
        modalProps={{ destroyOnHidden: true, width: 640 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText
          name="noticeTitle"
          label="公告标题"
          rules={[{ required: true, message: '请输入公告标题' }]}
        />
        <ProFormSelect
          name="noticeType"
          label="类型"
          options={[
            { value: '1', label: '通知' },
            { value: '2', label: '公告' },
          ]}
        />
        <ProFormTextArea
          name="noticeContent"
          label="内容"
          placeholder="请输入公告内容"
          rules={[{ required: true, message: '请输入公告内容' }]}
          fieldProps={{ rows: 6 }}
        />
        <ProFormSelect
          name="status"
          label="状态"
          options={[
            { value: '0', label: '正常' },
            { value: '1', label: '关闭' },
          ]}
        />
        <ProFormText name="remark" label="备注" />
      </ModalForm>

      {/* 详情抽屉 */}
      <Drawer
        title="公告详情"
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        width={560}
      >
        {detailRow ? (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="标题">{detailRow.noticeTitle}</Descriptions.Item>
            <Descriptions.Item label="类型">
              <Tag color={TYPE_MAP[detailRow.noticeType || '1']?.color}>
                {TYPE_MAP[detailRow.noticeType || '1']?.text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={detailRow.status === '0' ? 'success' : 'error'}>
                {detailRow.status === '0' ? '正常' : '关闭'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建者">{detailRow.createBy}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{detailRow.createTime}</Descriptions.Item>
            <Descriptions.Item label="内容">
              <div style={{ whiteSpace: 'pre-wrap', maxHeight: 400, overflow: 'auto' }}>
                {detailRow.noticeContent}
              </div>
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>暂无数据</div>
        )}
      </Drawer>

      {/* 已读用户弹窗 */}
      <Modal
        title={`「${detailRow?.noticeTitle || ''}」已读用户`}
        open={readUsersVisible}
        onCancel={() => setReadUsersVisible(false)}
        width={700}
        footer={null}
        destroyOnHidden
      >
        <ProTable<SysNoticeReadUser>
          actionRef={readUsersActionRef}
          rowKey="userId"
          search={{ labelWidth: 'auto', defaultCollapsed: false }}
          options={false}
          request={async (params) => {
            if (!readUsersNoticeId) return { data: [], total: 0, success: false };
            try {
              const res = await listReadUsers({
                noticeId: readUsersNoticeId,
                pageNum: params.current,
                pageSize: params.pageSize,
                searchValue: params.userName || params.loginName,
              });
              return { data: res.rows || [], total: res.total || 0, success: res.code === 0 };
            } catch {
              return { data: [], total: 0, success: false };
            }
          }}
          columns={[
            { title: '登录名称', dataIndex: 'loginName', width: 130 },
            { title: '用户姓名', dataIndex: 'userName', width: 130 },
            { title: '部门', dataIndex: 'deptName', width: 130, search: false },
            { title: '手机号码', dataIndex: 'phonenumber', width: 130, search: false },
            {
              title: '阅读时间', dataIndex: 'readTime', width: 160, search: false,
              render: (_, r) => r.readTime || '-',
            },
          ]}
          pagination={{ defaultPageSize: 10 }}
        />
      </Modal>
    </PageContainer>
  );
};

export default NoticeList;
