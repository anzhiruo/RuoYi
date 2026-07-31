import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  ExportOutlined,
  ImportOutlined,
  KeyOutlined,
  PlusOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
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
  Modal,
  Popconfirm,
  Row,
  Space,
  Switch,
  Tag,
  Tree,
  Upload,
} from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { Auth } from '@/components';
import type { SysDept } from '@/services/robbydata/system/dept';
import { listDept } from '@/services/robbydata/system/dept';
import type { SysRole } from '@/services/robbydata/system/role';
import { listRole } from '@/services/robbydata/system/role';
import {
  addUser,
  changeUserStatus,
  downloadUserTemplate,
  exportUser,
  importUser,
  insertUserAuthRole,
  listUser,
  removeUser,
  resetUserPwd,
  type SysUser,
  updateUser,
} from '@/services/robbydata/system/user';
import { downloadBlob } from '@/utils/download';

/** 性别映射 */
const SEX_MAP = { '0': '男', '1': '女', '2': '未知' };
/** 状态映射 */
const STATUS_MAP = {
  '0': { text: '正常', status: 'Success' as const },
  '1': { text: '停用', status: 'Error' as const },
};

/** 将平铺部门列表转为 Ant Design Tree 的 treeData */
function buildDeptTreeData(list: SysDept[]): { key: string; title: string; children?: ReturnType<typeof buildDeptTreeData> }[] {
  return list
    .filter((d) => d.parentId === 0 || !d.parentId)
    .map((d) => ({
      key: String(d.deptId),
      title: d.deptName || '',
      children: list
        .filter((c) => c.parentId === d.deptId)
        .map((c) => ({
          key: String(c.deptId),
          title: c.deptName || '',
          children: list
            .filter((gc) => gc.parentId === c.deptId)
            .map((gc) => ({ key: String(gc.deptId), title: gc.deptName || '' })),
        })),
    }));
}

const UserList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysUser | undefined>();
  const [pwdModalVisible, setPwdModalVisible] = useState(false);
  const [pwdUserId, setPwdUserId] = useState<number>();
  // 分配角色
  const [authRoleVisible, setAuthRoleVisible] = useState(false);
  const [authRoleUser, setAuthRoleUser] = useState<SysUser | undefined>();
  const [allRoles, setAllRoles] = useState<SysRole[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [authRoleLoading, setAuthRoleLoading] = useState(false);
  // 详情抽屉
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailUser, setDetailUser] = useState<SysUser | undefined>();
  // 部门树筛选
  const [deptTree, setDeptTree] = useState<ReturnType<typeof buildDeptTreeData>>([]);
  const [filterDeptId, setFilterDeptId] = useState<number | undefined>();

  // 加载部门树
  useEffect(() => {
    listDept().then((list) => {
      if (Array.isArray(list)) {
        setDeptTree(buildDeptTreeData(list));
      }
    }).catch(() => {});
  }, []);

  /** 新增/编辑提交 */
  const handleSubmit = async (values: SysUser) => {
    const isEdit = !!currentRow?.userId;
    try {
      const data = { ...values, userId: currentRow?.userId, deptId: currentRow?.deptId };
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
    try {
      const res = await changeUserStatus(user.userId ?? 0, checked ? '0' : '1');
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

  /** 打开分配角色弹窗 */
  const handleOpenAuthRole = async (record: SysUser) => {
    setAuthRoleUser(record);
    setSelectedRoleIds(record.roleIds || []);
    setAuthRoleVisible(true);
    setAuthRoleLoading(true);
    try {
      const res = await listRole({ pageSize: 100 });
      if (Array.isArray(res)) {
        setAllRoles(res);
      } else if ((res as any)?.rows) {
        setAllRoles((res as any).rows);
      } else {
        setAllRoles([]);
      }
    } catch {
      setAllRoles([]);
    } finally {
      setAuthRoleLoading(false);
    }
  };

  /** 提交分配角色 */
  const handleAuthRoleSubmit = async () => {
    if (!authRoleUser?.userId) return;
    try {
      const res = await insertUserAuthRole(authRoleUser.userId, selectedRoleIds);
      if (res.code === 0) {
        message.success('角色分配成功');
        setAuthRoleVisible(false);
      } else {
        message.error(res.msg || '角色分配失败');
      }
    } catch {
      message.error('角色分配失败');
    }
  };

  /** 导入 */
  const handleImport = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await importUser(formData);
      if (res.code === 0) {
        message.success(res.msg || '导入成功');
        actionRef.current?.reload();
      } else {
        message.error(res.msg || '导入失败');
      }
    } catch {
      message.error('导入失败');
    }
    return false; // 阻止默认上传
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
        <Auth perm="system:user:edit" fallback={
          <Tag color={record.status === '0' ? 'success' : 'error'}>
            {record.status === '0' ? '正常' : '停用'}
          </Tag>
        }>
          <Switch
            checked={record.status === '0'}
            checkedChildren="正常"
            unCheckedChildren="停用"
            onChange={(checked) => handleStatusChange(record, checked)}
          />
        </Auth>
      ),
    },
    { title: '创建时间', dataIndex: 'createTime', width: 160, search: false },
    {
      title: '操作',
      key: 'option',
      width: 300,
      valueType: 'option',
      render: (_, record) => (
        <Space size="small" wrap>
          <Auth perm="system:user:list">
            <a key="view" onClick={() => { setDetailUser(record); setDetailVisible(true); }}>
              <EyeOutlined /> 详情
            </a>
          </Auth>
          <Auth perm="system:user:edit">
            <a key="edit" onClick={() => { setCurrentRow(record); setModalVisible(true); }}>
              <EditOutlined /> 修改
            </a>
          </Auth>
          <Auth perm="system:user:edit">
            <a key="authRole" onClick={() => handleOpenAuthRole(record)}>
              <SafetyOutlined /> 分配角色
            </a>
          </Auth>
          <Auth perm="system:user:resetPwd">
            <a key="pwd" onClick={() => { setPwdUserId(record.userId); setPwdModalVisible(true); }}>
              <KeyOutlined /> 重置密码
            </a>
          </Auth>
          <Auth perm="system:user:remove">
            <Popconfirm key="del" title="确认删除该用户？" onConfirm={() => handleRemove(String(record.userId))}>
              <a style={{ color: '#ff4d4f' }}><DeleteOutlined /> 删除</a>
            </Popconfirm>
          </Auth>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <Row gutter={16}>
        {/* 左侧部门树 */}
        <Col xs={0} sm={0} md={6} lg={5} xl={4}>
          <Card
            size="small"
            title="部门"
            styles={{ body: { padding: '8px 4px' } }}
          >
            <div style={{ marginBottom: 8 }}>
              <a
                style={{ color: filterDeptId == null ? '#1677ff' : undefined }}
                onClick={() => {
                  setFilterDeptId(undefined);
                  actionRef.current?.reload?.();
                }}
              >
                📂 全部部门
              </a>
            </div>
            {deptTree.length > 0 && (
              <Tree
                defaultExpandAll
                treeData={deptTree}
                selectedKeys={filterDeptId ? [String(filterDeptId)] : []}
                onSelect={(keys) => {
                  const id = keys[0] ? Number(keys[0]) : undefined;
                  setFilterDeptId(id);
                  actionRef.current?.reload?.();
                }}
                style={{ fontSize: 13 }}
              />
            )}
            {deptTree.length === 0 && (
              <div style={{ textAlign: 'center', color: '#999', fontSize: 13, padding: 16 }}>
                暂无部门数据
              </div>
            )}
          </Card>
        </Col>
        {/* 右侧表格 */}
        <Col xs={24} sm={24} md={18} lg={19} xl={20}>
          <ProTable<SysUser>
            headerTitle="用户管理"
            actionRef={actionRef}
            rowKey="userId"
            search={{ labelWidth: 'auto' }}
            toolBarRender={() => [
              <Auth key="add" perm="system:user:add">
                <Button type="primary" icon={<PlusOutlined />} onClick={() => { setCurrentRow(undefined); setModalVisible(true); }}>
                  新增
                </Button>
              </Auth>,
              <Auth key="import" perm="system:user:add">
                <Upload accept=".xls,.xlsx" showUploadList={false} beforeUpload={handleImport}>
                  <Button icon={<ImportOutlined />}>导入</Button>
                </Upload>
              </Auth>,
              <Auth key="export" perm="system:user:export">
                <Button icon={<ExportOutlined />} onClick={async () => {
                  try {
                    const blob = await exportUser({});
                    await downloadBlob(blob, '用户数据.xlsx');
                    message.success('导出成功');
                  } catch (e: any) { message.error(e?.message || '导出失败'); }
                }}>导出</Button>
              </Auth>,
              <Auth key="template" perm="system:user:add">
                <Button onClick={async () => {
                  try {
                    const blob = await downloadUserTemplate();
                    const url = window.URL.createObjectURL(blob as unknown as Blob);
                    const a = document.createElement('a');
                    a.href = url; a.download = '用户导入模板.xlsx'; a.click();
                    window.URL.revokeObjectURL(url);
                  } catch { message.error('下载失败'); }
                }}>下载模板</Button>
              </Auth>,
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
                  deptId: filterDeptId,
                });
                return { data: res.rows || [], total: res.total || 0, success: res.code === 0 };
              } catch {
                return { data: [], total: 0, success: false };
              }
            }}
            columns={columns}
            pagination={{ defaultPageSize: 10 }}
          />
        </Col>
      </Row>

      {/* 新增/编辑表单 */}
      <ModalForm
        title={currentRow?.userId ? '修改用户' : '新增用户'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { sex: '0', status: '0' }}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormText name="loginName" label="登录账号"
          rules={[{ required: true, message: '请输入登录账号' }, { pattern: /^[a-zA-Z0-9_]{2,20}$/, message: '账号只能包含字母数字下划线，2-20位' }]}
          disabled={!!currentRow?.userId}
        />
        <ProFormText name="userName" label="用户姓名" rules={[{ required: true, message: '请输入用户姓名' }]} />
        {!currentRow?.userId && (
          <ProFormText.Password name="password" label="密码" rules={[{ required: true, message: '请输入密码' }, { min: 5, max: 20, message: '密码长度 5-20 位' }]} />
        )}
        <ProFormSelect name="sex" label="性别"
          options={[{ value: '0', label: '男' }, { value: '1', label: '女' }, { value: '2', label: '未知' }]}
        />
        <ProFormSelect name="status" label="状态"
          options={[{ value: '0', label: '正常' }, { value: '1', label: '停用' }]}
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
        onFinish={async (values) => handleResetPwd(values as { password: string })}
      >
        <ProFormText.Password name="password" label="新密码"
          rules={[{ required: true, message: '请输入新密码' }, { min: 5, max: 20, message: '密码长度 5-20 位' }]}
        />
      </ModalForm>

      {/* 分配角色弹窗 */}
      <Modal
        title={`分配角色 — ${authRoleUser?.userName || ''}`}
        open={authRoleVisible}
        onCancel={() => setAuthRoleVisible(false)}
        onOk={handleAuthRoleSubmit}
        width={480}
        confirmLoading={authRoleLoading}
      >
        <div style={{ maxHeight: 400, overflow: 'auto', padding: 8 }}>
          {allRoles.map((role) => (
            <div key={role.roleId} style={{ padding: '6px 0' }}>
              <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  style={{ marginRight: 8 }}
                  checked={selectedRoleIds.includes(role.roleId ?? 0)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedRoleIds([...selectedRoleIds, role.roleId ?? 0]);
                    } else {
                      setSelectedRoleIds(selectedRoleIds.filter((id) => id !== role.roleId));
                    }
                  }}
                />
                <span>{role.roleName}</span>
                <span style={{ marginLeft: 12, color: '#999', fontSize: 12 }}>{role.roleKey}</span>
              </label>
            </div>
          ))}
          {allRoles.length === 0 && (
            <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>暂无可分配角色</div>
          )}
        </div>
      </Modal>

      {/* 用户详情抽屉 */}
      <Drawer title="用户详情" open={detailVisible} onClose={() => setDetailVisible(false)} width={520}>
        {detailUser ? (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="登录账号">{detailUser.loginName}</Descriptions.Item>
            <Descriptions.Item label="用户姓名">{detailUser.userName}</Descriptions.Item>
            <Descriptions.Item label="部门">{detailUser.dept?.deptName || '-'}</Descriptions.Item>
            <Descriptions.Item label="性别">{SEX_MAP[detailUser.sex as keyof typeof SEX_MAP] || '-'}</Descriptions.Item>
            <Descriptions.Item label="手机号">{detailUser.phonenumber || '-'}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{detailUser.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={detailUser.status === '0' ? 'success' : 'error'}>
                {detailUser.status === '0' ? '正常' : '停用'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{detailUser.createTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>{detailUser.remark || '-'}</Descriptions.Item>
          </Descriptions>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>暂无数据</div>
        )}
      </Drawer>
    </PageContainer>
  );
};

export default UserList;
