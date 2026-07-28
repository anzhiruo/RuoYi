import {
  DeleteOutlined,
  EditOutlined,
  KeyOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProForm,
  ProFormSelect,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import { App, Button, Popconfirm, Space, Switch, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import {
  addUser,
  changeUserStatus,
  listUser,
  removeUser,
  resetUserPwd,
  type SysUser,
  updateUser,
} from '@/services/robbydata/system/user';

/** 性别映射 */
const SEX_MAP = { '0': '男', '1': '女', '2': '未知' };
/** 状态映射 */
const STATUS_MAP = {
  '0': { text: '正常', status: 'Success' },
  '1': { text: '停用', status: 'Error' },
};

const UserList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysUser | undefined>();
  const [pwdModalVisible, setPwdModalVisible] = useState(false);
  const [pwdUserId, setPwdUserId] = useState<number>();

  /** 新增/编辑提交 */
  const handleSubmit = async (values: SysUser) => {
    const isEdit = !!currentRow?.userId;
    try {
      const data = { ...values, userId: currentRow?.userId };
      const res = isEdit ? await updateUser(data) : await addUser(data);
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

  /** 删除 */
  const handleRemove = async (ids: string) => {
    try {
      const res = await removeUser(ids);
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

  /** 状态切换 */
  const handleStatusChange = async (user: SysUser, checked: boolean) => {
    const newStatus = checked ? '0' : '1';
    try {
      const res = await changeUserStatus(user.userId!, newStatus);
      if (res.code === 0) {
        message.success('状态修改成功');
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '状态修改失败');
      }
    } catch {
      message.error('状态修改失败');
    }
  };

  /** 重置密码 */
  const handleResetPwd = async (values: { password: string }) => {
    if (!pwdUserId) return false;
    try {
      const res = await resetUserPwd(pwdUserId, values.password);
      if (res.code === 0) {
        message.success('密码重置成功');
        setPwdModalVisible(false);
        return true;
      }
      message.error(res.msg || '密码重置失败');
      return false;
    } catch {
      message.error('密码重置失败');
      return false;
    }
  };

  const columns: ProColumns<SysUser>[] = [
    { title: '登录账号', dataIndex: 'loginName', width: 120 },
    { title: '用户姓名', dataIndex: 'userName', width: 120 },
    {
      title: '部门',
      dataIndex: ['dept', 'deptName'],
      width: 120,
      search: false,
      render: (_, r) => r.dept?.deptName || '-',
    },
    { title: '手机号', dataIndex: 'phonenumber', width: 130 },
    { title: '邮箱', dataIndex: 'email', width: 180, search: false },
    {
      title: '性别',
      dataIndex: 'sex',
      width: 80,
      search: false,
      valueEnum: SEX_MAP,
      render: (_, r) => SEX_MAP[r.sex as keyof typeof SEX_MAP] || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      valueType: 'select',
      valueEnum: STATUS_MAP,
      render: (_, record) => (
        <Switch
          checked={record.status === '0'}
          checkedChildren="正常"
          unCheckedChildren="停用"
          onChange={(checked) => handleStatusChange(record, checked)}
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      search: false,
    },
    {
      title: '操作',
      key: 'option',
      width: 220,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a
            key="edit"
            onClick={() => {
              setCurrentRow(record);
              setModalVisible(true);
            }}
          >
            <EditOutlined /> 修改
          </a>
          <a
            key="pwd"
            onClick={() => {
              setPwdUserId(record.userId);
              setPwdModalVisible(true);
            }}
          >
            <KeyOutlined /> 重置密码
          </a>
          <Popconfirm
            key="del"
            title="确认删除该用户？"
            onConfirm={() => handleRemove(String(record.userId))}
          >
            <a style={{ color: '#ff4d4f' }}>
              <DeleteOutlined /> 删除
            </a>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <ProTable<SysUser>
        headerTitle="用户管理"
        actionRef={actionRef}
        rowKey="userId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setModalVisible(true);
            }}
          >
            新增
          </Button>,
        ]}
        request={async (params) => {
          try {
            const res = await listUser({
              pageNum: params.current,
              pageSize: params.pageSize,
              loginName: params.loginName,
              userName: params.userName,
              phonenumber: params.phonenumber,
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
        rowSelection={{
          onChange: (_, rows) => {
            // 批量删除可基于选中行扩展，此处保留选择能力
          },
        }}
        pagination={{ defaultPageSize: 10 }}
      />

      {/* 新增/编辑表单 */}
      <ModalForm
        title={currentRow?.userId ? '修改用户' : '新增用户'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { sex: '0', status: '0' }}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => {
          return await handleSubmit(values);
        }}
      >
        <ProFormText
          name="loginName"
          label="登录账号"
          rules={[
            { required: true, message: '请输入登录账号' },
            {
              pattern: /^[a-zA-Z0-9_]{2,20}$/,
              message: '账号只能包含字母数字下划线，2-20位',
            },
          ]}
          disabled={!!currentRow?.userId}
        />
        <ProFormText
          name="userName"
          label="用户姓名"
          rules={[{ required: true, message: '请输入用户姓名' }]}
        />
        {!currentRow?.userId && (
          <ProFormText.Password
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 5, max: 20, message: '密码长度 5-20 位' },
            ]}
          />
        )}
        <ProFormSelect
          name="sex"
          label="性别"
          options={[
            { value: '0', label: '男' },
            { value: '1', label: '女' },
            { value: '2', label: '未知' },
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
        <ProFormText name="phonenumber" label="手机号" />
        <ProFormText name="email" label="邮箱" />
        <ProFormText name="remark" label="备注" />
      </ModalForm>

      {/* 重置密码表单 */}
      <ModalForm
        title="重置密码"
        open={pwdModalVisible}
        onOpenChange={setPwdModalVisible}
        modalProps={{ destroyOnHidden: true, width: 480 }}
        onFinish={async (values) =>
          handleResetPwd(values as { password: string })
        }
      >
        <ProFormText.Password
          name="password"
          label="新密码"
          rules={[
            { required: true, message: '请输入新密码' },
            { min: 5, max: 20, message: '密码长度 5-20 位' },
          ]}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default UserList;
