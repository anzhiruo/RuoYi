import {
  ApartmentOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  EyeOutlined,
  PlusOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProTable,
} from '@ant-design/pro-components';
import {
  App,
  Button,
  Card,
  Col,
  Descriptions,
  Drawer,
  Form,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Space,
  Switch,
  Table,
  Tag,
  Tree,
} from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import type { Ztree } from '@/services/robbydata/system/menu';
import {
  addRole,
  allocatedUserList,
  cancelAuthUserAll,
  changeRoleStatus,
  exportRole,
  getRoleDeptTree,
  listRole,
  removeRole,
  type SysRole,
  saveRoleDataScope,
  selectAuthUserAll,
  unallocatedUserList,
  updateRole,
} from '@/services/robbydata/system/role';
import { downloadBlob } from '@/utils/download';
import RoleMenuTree from './components/MenuTree';

const STATUS_MAP = {
  '0': { text: '正常', status: 'Success' as const },
  '1': { text: '停用', status: 'Error' as const },
};
const DATA_SCOPE_MAP: Record<string, string> = {
  '1': '全部数据权限',
  '2': '自定义数据权限',
  '3': '本部门数据权限',
  '4': '本部门及以下数据权限',
  '5': '仅本人数据权限',
};

/** 将 Ztree 列表转为树结构 */
function buildTree(list: Ztree[]): Ztree[] {
  const map = new Map<number, Ztree>();
  const roots: Ztree[] = [];
  list.forEach((node) => { map.set(node.id, { ...node, children: [] }); });
  list.forEach((node) => {
    const mapped = map.get(node.id);
    if (!mapped) return;
    if (node.pId === 0 || !map.has(node.pId)) {
      roots.push(mapped);
    } else {
      const parent = map.get(node.pId);
      if (!parent) return;
      if (!parent.children) parent.children = [];
      parent.children.push(mapped);
    }
  });
  return roots;
}

const RoleList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysRole | undefined>();
  const [checkedMenuIds, setCheckedMenuIds] = useState<number[]>([]);
  // 数据权限弹窗
  const [dataScopeVisible, setDataScopeVisible] = useState(false);
  const [dataScopeRole, setDataScopeRole] = useState<SysRole | undefined>();
  const [dataScopeValue, setDataScopeValue] = useState<string>('1');
  const [dataScopeDeptTree, setDataScopeDeptTree] = useState<Ztree[]>([]);
  const [dataScopeCheckedDepts, setDataScopeCheckedDepts] = useState<number[]>([]);
  // 分配用户弹窗
  const [authUserVisible, setAuthUserVisible] = useState(false);
  const [authUserRole, setAuthUserRole] = useState<SysRole | undefined>();
  const [allocatedUsers, setAllocatedUsers] = useState<any[]>([]);
  const [unallocatedUsers, setUnallocatedUsers] = useState<any[]>([]);
  const [selectedAllocatedKeys, setSelectedAllocatedKeys] = useState<string[]>([]);
  const [selectedUnallocatedKeys, setSelectedUnallocatedKeys] = useState<string[]>([]);
  const [authUserLoading, setAuthUserLoading] = useState(false);
  // 详情抽屉
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailRole, setDetailRole] = useState<SysRole | undefined>();

  const handleSubmit = async (values: SysRole) => {
    const isEdit = !!currentRow?.roleId;
    try {
      const data = {
        ...values,
        roleId: currentRow?.roleId,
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
      const res = await changeRoleStatus(role.roleId ?? 0, checked ? '0' : '1');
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

  /** 打开数据权限弹窗 */
  const handleOpenDataScope = async (record: SysRole) => {
    setDataScopeRole(record);
    setDataScopeValue(record.dataScope || '1');
    setDataScopeCheckedDepts(record.deptIds || []);
    setDataScopeVisible(true);
    try {
      const tree = await getRoleDeptTree(record.roleId ?? 0);
      setDataScopeDeptTree(buildTree(tree));
    } catch {
      setDataScopeDeptTree([]);
    }
  };

  /** 提交数据权限 */
  const handleSaveDataScope = async () => {
    if (!dataScopeRole?.roleId) return;
    try {
      const res = await saveRoleDataScope({
        roleId: dataScopeRole.roleId,
        dataScope: dataScopeValue,
        deptIds: dataScopeValue === '2' ? dataScopeCheckedDepts.join(',') : undefined,
      });
      if (res.code === 0) {
        message.success('数据权限保存成功');
        setDataScopeVisible(false);
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '保存失败');
      }
    } catch {
      message.error('保存失败');
    }
  };

  /** 打开分配用户弹窗 */
  const handleOpenAuthUser = async (record: SysRole) => {
    setAuthUserRole(record);
    setAuthUserVisible(true);
    setSelectedAllocatedKeys([]);
    setSelectedUnallocatedKeys([]);
    setAuthUserLoading(true);
    try {
      const [allocatedRes, unallocatedRes] = await Promise.all([
        allocatedUserList({ pageNum: 1, pageSize: 100, roleId: record.roleId }),
        unallocatedUserList({ pageNum: 1, pageSize: 100, roleId: record.roleId }),
      ]);
      setAllocatedUsers(allocatedRes.rows || []);
      setUnallocatedUsers(unallocatedRes.rows || []);
    } catch {
      setAllocatedUsers([]);
      setUnallocatedUsers([]);
    } finally {
      setAuthUserLoading(false);
    }
  };

  /** 移除已分配用户 */
  const handleRemoveAllocated = async () => {
    if (!authUserRole?.roleId || selectedAllocatedKeys.length === 0) return;
    try {
      const res = await cancelAuthUserAll(authUserRole.roleId, selectedAllocatedKeys.join(','));
      if (res.code === 0) {
        message.success('取消授权成功');
        handleOpenAuthUser(authUserRole);
      } else {
        message.error(res.msg || '取消授权失败');
      }
    } catch {
      message.error('取消授权失败');
    }
  };

  /** 批量添加用户 */
  const handleAddUnallocated = async () => {
    if (!authUserRole?.roleId || selectedUnallocatedKeys.length === 0) return;
    try {
      const res = await selectAuthUserAll(authUserRole.roleId, selectedUnallocatedKeys.join(','));
      if (res.code === 0) {
        message.success('授权成功');
        handleOpenAuthUser(authUserRole);
      } else {
        message.error(res.msg || '授权失败');
      }
    } catch {
      message.error('授权失败');
    }
  };

  const allocatedColumns = [
    { title: '登录名称', dataIndex: 'loginName', width: 120 },
    { title: '用户姓名', dataIndex: 'userName', width: 120 },
    { title: '手机号', dataIndex: 'phonenumber', width: 130 },
    { title: '部门', dataIndex: ['dept', 'deptName'], width: 100, render: (_: any, r: any) => r.dept?.deptName || '-' },
  ];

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
        <Auth perm="system:role:edit" fallback={
          <Tag color={record.status === '0' ? 'success' : 'error'}>
            {record.status === '0' ? '正常' : '停用'}
          </Tag>
        }>
          <Switch checked={record.status === '0'} checkedChildren="正常" unCheckedChildren="停用"
            onChange={(checked) => handleStatusChange(record, checked)}
          />
        </Auth>
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', width: 160, search: false, render: (_, r) => r.createTime || '-' },
    {
      title: '操作',
      key: 'option',
      width: 300,
      valueType: 'option',
      render: (_, record) => (
        <Space size="small" wrap>
          <Auth perm="system:role:list">
            <a key="view" onClick={() => { setDetailRole(record); setDetailVisible(true); }}>
              <EyeOutlined /> 详情
            </a>
          </Auth>
          <Auth perm="system:role:edit">
            <a key="edit" onClick={() => { setCurrentRow(record); setCheckedMenuIds([]); setModalVisible(true); }}>
              <EditOutlined /> 修改
            </a>
          </Auth>
          <Auth perm="system:role:edit">
            <a key="dataScope" onClick={() => handleOpenDataScope(record)}>
              <ApartmentOutlined /> 数据权限
            </a>
          </Auth>
          <Auth perm="system:role:edit">
            <a key="authUser" onClick={() => handleOpenAuthUser(record)}>
              <TeamOutlined /> 分配用户
            </a>
          </Auth>
          <Auth perm="system:role:remove">
            <Popconfirm key="del" title="确认删除该角色？" onConfirm={() => handleRemove(String(record.roleId))}>
              <a style={{ color: '#ff4d4f' }}><DeleteOutlined /> 删除</a>
            </Popconfirm>
          </Auth>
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
          <Auth key="add" perm="system:role:add">
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setCurrentRow(undefined); setCheckedMenuIds([]); setModalVisible(true); }}>
              新增
            </Button>
          </Auth>,
          <Auth key="export" perm="system:role:export">
            <Button icon={<ExportOutlined />} onClick={async () => {
              try {
                const blob = await exportRole({});
                await downloadBlob(blob, '角色数据.xlsx');
                message.success('导出成功');
              } catch (e: any) { message.error(e?.message || '导出失败'); }
            }}>导出</Button>
          </Auth>,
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
            return { data: res.rows || [], total: res.total || 0, success: res.code === 0 };
          } catch {
            return { data: [], total: 0, success: false };
          }
        }}
        columns={columns}
        pagination={{ defaultPageSize: 10 }}
      />

      {/* 新增/编辑表单 */}
      <ModalForm
        title={currentRow?.roleId ? '修改角色' : '新增角色'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0', roleSort: 0 }}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText name="roleName" label="角色名称" rules={[{ required: true, message: '请输入角色名称' }]} />
        <ProFormText name="roleKey" label="权限字符" placeholder="如 admin、common" rules={[{ required: true, message: '请输入权限字符' }]} />
        <ProFormDigit name="roleSort" label="显示顺序" min={0} fieldProps={{ precision: 0 }} />
        <ProFormSelect name="status" label="状态" options={[{ value: '0', label: '正常' }, { value: '1', label: '停用' }]} />
        <ProFormText name="remark" label="备注" />
        <Form.Item label="菜单权限" tooltip="勾选该角色可访问的菜单">
          <RoleMenuTree roleId={currentRow?.roleId} onChange={setCheckedMenuIds} />
        </Form.Item>
      </ModalForm>

      {/* 数据权限弹窗 */}
      <Modal
        title={`数据权限 — ${dataScopeRole?.roleName || ''}`}
        open={dataScopeVisible}
        onCancel={() => setDataScopeVisible(false)}
        onOk={handleSaveDataScope}
        width={520}
      >
        <div style={{ padding: '8px 0' }}>
          <Radio.Group
            value={dataScopeValue}
            onChange={(e) => setDataScopeValue(e.target.value)}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            {Object.entries(DATA_SCOPE_MAP).map(([val, label]) => (
              <Radio key={val} value={val}>{label}</Radio>
            ))}
          </Radio.Group>
          {dataScopeValue === '2' && (
            <Card size="small" title="选择部门" style={{ marginTop: 16, maxHeight: 300, overflow: 'auto' }}>
              {dataScopeDeptTree.length > 0 ? (
                <Tree
                  checkable
                  defaultExpandAll
                  treeData={dataScopeDeptTree.map((node) => ({
                    key: node.id,
                    title: node.name,
                    children: node.children?.map((c) => ({
                      key: c.id,
                      title: c.name,
                      children: c.children?.map((gc) => ({ key: gc.id, title: gc.name })),
                    })),
                  }))}
                  checkedKeys={dataScopeCheckedDepts}
                  onCheck={(checked) => setDataScopeCheckedDepts(checked as number[])}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#999', padding: 16 }}>暂无部门数据</div>
              )}
            </Card>
          )}
        </div>
      </Modal>

      {/* 分配用户弹窗 */}
      <Modal
        title={`分配用户 — ${authUserRole?.roleName || ''}`}
        open={authUserVisible}
        onCancel={() => setAuthUserVisible(false)}
        width={900}
        footer={null}
      >
        <Row gutter={16} style={{ marginTop: 8 }}>
          {/* 未分配用户列表 */}
          <Col span={12}>
            <Card size="small" title="未分配用户" extra={
              <Button size="small" type="link" disabled={selectedUnallocatedKeys.length === 0} onClick={handleAddUnallocated}>
                添加 &gt;&gt;
              </Button>
            }>
              <Table
                rowKey="userId"
                size="small"
                loading={authUserLoading}
                columns={allocatedColumns}
                dataSource={unallocatedUsers}
                pagination={false}
                scroll={{ y: 300 }}
                rowSelection={{
                  selectedRowKeys: selectedUnallocatedKeys,
                  onChange: (keys) => setSelectedUnallocatedKeys(keys as string[]),
                }}
              />
            </Card>
          </Col>
          {/* 已分配用户列表 */}
          <Col span={12}>
            <Card size="small" title="已分配用户" extra={
              <Button size="small" type="link" danger disabled={selectedAllocatedKeys.length === 0} onClick={handleRemoveAllocated}>
                &lt;&lt; 移除
              </Button>
            }>
              <Table
                rowKey="userId"
                size="small"
                loading={authUserLoading}
                columns={allocatedColumns}
                dataSource={allocatedUsers}
                pagination={false}
                scroll={{ y: 300 }}
                rowSelection={{
                  selectedRowKeys: selectedAllocatedKeys,
                  onChange: (keys) => setSelectedAllocatedKeys(keys as string[]),
                }}
              />
            </Card>
          </Col>
        </Row>
      </Modal>

      {/* 角色详情抽屉 */}
      <Drawer title="角色详情" open={detailVisible} onClose={() => setDetailVisible(false)} width={520}>
        {detailRole ? (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="角色名称">{detailRole.roleName}</Descriptions.Item>
            <Descriptions.Item label="权限字符">{detailRole.roleKey}</Descriptions.Item>
            <Descriptions.Item label="显示顺序">{detailRole.roleSort}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={detailRole.status === '0' ? 'success' : 'error'}>
                {detailRole.status === '0' ? '正常' : '停用'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="数据权限" span={2}>
              {DATA_SCOPE_MAP[detailRole.dataScope || '1'] || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{detailRole.createTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="备注">{detailRole.remark || '-'}</Descriptions.Item>
          </Descriptions>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>暂无数据</div>
        )}
      </Drawer>
    </PageContainer>
  );
};

export default RoleList;
