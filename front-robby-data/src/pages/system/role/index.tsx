import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProForm,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import { App, Button, Form, Popconfirm, Space, Switch, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import {
  addRole,
  changeRoleStatus,
  listRole,
  removeRole,
  type SysRole,
  updateRole,
} from '@/services/robbydata/system/role';
import RoleMenuTree from './components/MenuTree';

const STATUS_MAP = {
  '0': { text: '正常', status: 'Success' },
  '1': { text: '停用', status: 'Error' },
};

const RoleList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysRole | undefined>();
  // 菜单权限分配：当前勾选的菜单ID
  const [checkedMenuIds, setCheckedMenuIds] = useState<number[]>([]);

  const handleSubmit = async (values: SysRole) => {
    const isEdit = !!currentRow?.roleId;
    try {
      const data = {
        ...values,
        roleId: currentRow?.roleId,
        // 分配菜单权限：逗号分隔的菜单ID，随角色一并提交
        menuIds: checkedMenuIds.join(','),
      } as SysRole;
      const res = isEdit ? await updateRole(data) : await addRole(data);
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
      const res = await removeRole(ids);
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

  const handleStatusChange = async (role: SysRole, checked: boolean) => {
    try {
      const res = await changeRoleStatus(role.roleId!, checked ? '0' : '1');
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

  const columns: ProColumns<SysRole>[] = [
    { title: '角色名称', dataIndex: 'roleName', width: 140 },
    { title: '权限字符', dataIndex: 'roleKey', width: 140 },
    { title: '显示顺序', dataIndex: 'roleSort', width: 90, search: false },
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
      render: (_, r) => r.createTime || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <a
            key="edit"
            onClick={() => {
              setCurrentRow(record);
              setCheckedMenuIds([]);
              setModalVisible(true);
            }}
          >
            <EditOutlined /> 修改
          </a>
          <Popconfirm
            key="del"
            title="确认删除该角色？"
            onConfirm={() => handleRemove(String(record.roleId))}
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
      <ProTable<SysRole>
        headerTitle="角色管理"
        actionRef={actionRef}
        rowKey="roleId"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentRow(undefined);
              setCheckedMenuIds([]);
              setModalVisible(true);
            }}
          >
            新增
          </Button>,
        ]}
        request={async (params) => {
          try {
            const res = await listRole({
              pageNum: params.current,
              pageSize: params.pageSize,
              roleName: params.roleName,
              roleKey: params.roleKey,
              status: params.status,
            });
            // 兼容分页 TableDataInfo 与数组
            const rows = (res as any)?.rows || (Array.isArray(res) ? res : []);
            const total = (res as any)?.total ?? rows.length;
            return {
              data: rows,
              total,
              success: (res as any)?.code === 0 || Array.isArray(res),
            };
          } catch {
            return { data: [], total: 0, success: false };
          }
        }}
        columns={columns}
        pagination={{ defaultPageSize: 10 }}
      />

      <ModalForm
        title={currentRow?.roleId ? '修改角色' : '新增角色'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0', roleSort: 0 }}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText
          name="roleName"
          label="角色名称"
          rules={[{ required: true, message: '请输入角色名称' }]}
        />
        <ProFormText
          name="roleKey"
          label="权限字符"
          placeholder="如 admin、common"
          rules={[{ required: true, message: '请输入权限字符' }]}
        />
        <ProFormDigit
          name="roleSort"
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
        <Form.Item
          label="菜单权限"
          tooltip="勾选该角色可访问的菜单，对应旧前端角色编辑页的「菜单权限」"
        >
          <RoleMenuTree
            roleId={currentRow?.roleId}
            onChange={setCheckedMenuIds}
          />
        </Form.Item>
      </ModalForm>
    </PageContainer>
  );
};

export default RoleList;
