import { DeleteOutlined, EditOutlined, ExportOutlined, PlusOutlined } from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import {
  ModalForm,
  PageContainer,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProFormTreeSelect,
  ProTable,
} from '@ant-design/pro-components';
import { App, Button, Popconfirm, Space, Switch } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import {
  addDept,
  exportDept,
  listDept,
  removeDept,
  type SysDept,
  updateDept,
} from '@/services/robbydata/system/dept';

/** 平铺列表 → 树（按 parentId 关联，root parentId=0） */
function buildDeptTree(list: SysDept[]): SysDept[] {
  const map = new Map<number, SysDept & { children?: SysDept[] }>();
  list.forEach((item) => {
    if (item.deptId == null) return;
    map.set(item.deptId, { ...item, children: [] });
  });
  const tree: SysDept[] = [];
  list.forEach((item) => {
    const parentId = item.parentId || 0;
    const parent = map.get(parentId);
    const node = item.deptId != null ? map.get(item.deptId) : undefined;
    if (!node) return;
    if (parent) {
      (parent.children as SysDept[]).push(node);
    } else {
      tree.push(node);
    }
  });
  return tree;
}

function toTreeSelectData(
  list: SysDept[],
): { title: string; value: number; children?: any[] }[] {
  return list.map((d) => ({
    title: d.deptName || '',
    value: d.deptId ?? 0,
    children: d.children?.length ? toTreeSelectData(d.children) : undefined,
  }));
}

const DeptList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysDept | undefined>();
  const [deptTree, setDeptTree] = useState<SysDept[]>([]);

  const handleSubmit = async (values: SysDept) => {
    const isEdit = !!currentRow?.deptId;
    try {
      const data = {
        ...values,
        deptId: currentRow?.deptId,
        parentId: values.parentId ?? 0,
      };
      const res = isEdit ? await updateDept(data) : await addDept(data);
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

  const handleRemove = async (deptId: number) => {
    try {
      const res = await removeDept(deptId);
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

  const columns: ProColumns<SysDept>[] = [
    { title: '部门名称', dataIndex: 'deptName', width: 200 },
    { title: '排序', dataIndex: 'orderNum', width: 70, search: false },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      search: false,
      render: (_, record) => (
        <Switch
          checked={record.status === '0'}
          checkedChildren="正常"
          unCheckedChildren="停用"
          disabled
        />
      ),
    },
    { title: '负责人', dataIndex: 'leader', width: 100, search: false },
    { title: '联系电话', dataIndex: 'phone', width: 130, search: false },
    { title: '邮箱', dataIndex: 'email', width: 180, search: false },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:dept:edit">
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
          <Auth perm="system:dept:remove">
            <Popconfirm
              key="del"
              title="确认删除该部门？"
              onConfirm={() => handleRemove(record.deptId ?? 0)}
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
      <ProTable<SysDept>
        headerTitle="部门管理"
        actionRef={actionRef}
        rowKey="deptId"
        search={{ labelWidth: 'auto' }}
        pagination={false}
        expandable={{ defaultExpandAllRows: false }}
        toolBarRender={() => [
          <Auth key="add" perm="system:dept:add">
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
          <Auth key="export" perm="system:dept:export">
            <Button icon={<ExportOutlined />} onClick={async () => {
              try {
                const res = await exportDept({});
                if (res.code === 0) message.success('导出成功');
                else message.error(res.msg || '导出失败');
              } catch { message.error('导出失败'); }
            }}>导出</Button>
          </Auth>,
        ]}
        request={async (params) => {
          try {
            const res = await listDept({ deptName: params.deptName });
            const list = Array.isArray(res) ? res : (res as any)?.rows || [];
            const tree = buildDeptTree(list);
            setDeptTree(tree);
            return { data: tree, total: list.length, success: true };
          } catch {
            return { data: [], total: 0, success: false };
          }
        }}
        columns={columns}
      />

      <ModalForm
        title={currentRow?.deptId ? '修改部门' : '新增部门'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={currentRow || { status: '0', orderNum: 0 }}
        modalProps={{ destroyOnHidden: true, width: 600 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormTreeSelect
          name="parentId"
          label="上级部门"
          placeholder="不选则为顶级"
          allowClear
          fieldProps={{
            treeData: [
              { title: '顶级', value: 0, children: toTreeSelectData(deptTree) },
            ],
            treeDefaultExpandAll: true,
            treeNodeFilterProp: 'title',
          }}
        />
        <ProFormText
          name="deptName"
          label="部门名称"
          rules={[{ required: true, message: '请输入部门名称' }]}
        />
        <ProFormDigit
          name="orderNum"
          label="显示排序"
          min={0}
          fieldProps={{ precision: 0 }}
        />
        <ProFormText name="leader" label="负责人" />
        <ProFormText name="phone" label="联系电话" />
        <ProFormText name="email" label="邮箱" />
        <ProFormSelect
          name="status"
          label="状态"
          options={[
            { value: '0', label: '正常' },
            { value: '1', label: '停用' },
          ]}
        />
      </ModalForm>
    </PageContainer>
  );
};

export default DeptList;
