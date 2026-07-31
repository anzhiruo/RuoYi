import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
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
import { App, Button, Form, Popconfirm, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import { Auth } from '@/components';
import IconSelector, { renderIcon } from '@/components/IconSelector';
import {
  addMenu,
  listMenu,
  removeMenu,
  type SysMenu,
  updateMenu,
} from '@/services/robbydata/system/menu';

const MENU_TYPE_MAP: Record<string, { text: string; color: string }> = {
  M: { text: '目录', color: 'blue' },
  C: { text: '菜单', color: 'green' },
  F: { text: '按钮', color: 'orange' },
};

/** 平铺列表 → 树（按 parentId 关联，root parentId=0） */
function buildTree<T extends { menuId?: number; parentId?: number }>(
  list: T[],
): T[] {
  const map = new Map<number, T & { children?: T[] }>();
  list.forEach((item) => {
    if (item.menuId == null) return;
    map.set(item.menuId, { ...item, children: [] });
  });
  const tree: T[] = [];
  list.forEach((item) => {
    const parentId = item.parentId || 0;
    const parent = map.get(parentId);
    const node = item.menuId != null ? map.get(item.menuId) : undefined;
    if (!node) return;
    if (parent) {
      (parent.children as T[]).push(node);
    } else {
      tree.push(node);
    }
  });
  return tree;
}

/** 菜单树 → TreeSelect 数据格式 {title, value, children} */
function toTreeSelectData(
  list: SysMenu[],
): { title: string; value: number; children?: any[] }[] {
  return list.map((m) => ({
    title: m.menuName || '',
    value: m.menuId ?? 0,
    children: m.children?.length ? toTreeSelectData(m.children) : undefined,
  }));
}

const MenuList: React.FC = () => {
  const actionRef = useRef<ActionType>(null);
  const { message } = App.useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentRow, setCurrentRow] = useState<SysMenu | undefined>();
  const [menuTree, setMenuTree] = useState<SysMenu[]>([]);

  /** 加载菜单列表（平铺）并构建树 */
  const fetchMenuTree = async (): Promise<SysMenu[]> => {
    try {
      const res = await listMenu();
      const list = Array.isArray(res) ? res : (res as any)?.rows || [];
      const tree = buildTree(list);
      return tree;
    } catch {
      return [];
    }
  };

  const handleSubmit = async (values: SysMenu) => {
    const isEdit = !!currentRow?.menuId;
    try {
      const data = {
        ...values,
        menuId: currentRow?.menuId,
        parentId: values.parentId ?? 0,
      };
      const res = isEdit ? await updateMenu(data) : await addMenu(data);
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

  const handleRemove = async (menuId: number) => {
    try {
      const res = await removeMenu(menuId);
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

  const columns: ProColumns<SysMenu>[] = [
    { title: '菜单名称', dataIndex: 'menuName', width: 200 },
    {
      title: '图标',
      dataIndex: 'icon',
      width: 80,
      search: false,
      render: (_, r) => renderIcon(r.icon) || '-',
    },
    { title: '排序', dataIndex: 'orderNum', width: 70, search: false },
    {
      title: '类型',
      dataIndex: 'menuType',
      width: 80,
      search: false,
      render: (_, r) => {
        const t = MENU_TYPE_MAP[r.menuType || ''];
        return t ? <Tag color={t.color}>{t.text}</Tag> : '-';
      },
    },
    {
      title: '权限标识',
      dataIndex: 'perms',
      width: 200,
      search: false,
      render: (_, r) => r.perms || '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 160,
      valueType: 'option',
      render: (_, record) => (
        <Space>
          <Auth perm="system:menu:edit">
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
          <Auth perm="system:menu:remove">
            <Popconfirm
              key="del"
              title="确认删除该菜单？"
              onConfirm={() => handleRemove(record.menuId ?? 0)}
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
      <ProTable<SysMenu>
        headerTitle="菜单管理"
        actionRef={actionRef}
        rowKey="menuId"
        search={false}
        pagination={false}
        expandable={{ defaultExpandAllRows: false }}
        toolBarRender={() => [
          <Auth key="add" perm="system:menu:add">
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
        request={async () => {
          const tree = await fetchMenuTree();
          setMenuTree(tree);
          return { data: tree, success: true };
        }}
        columns={columns}
      />

      <ModalForm
        title={currentRow?.menuId ? '修改菜单' : '新增菜单'}
        open={modalVisible}
        onOpenChange={setModalVisible}
        initialValues={
          currentRow || {
            menuType: 'C',
            status: '0',
            visible: '0',
            orderNum: 0,
            isFrame: false,
          }
        }
        modalProps={{ destroyOnHidden: true, width: 640 }}
        onFinish={async (values) => handleSubmit(values)}
      >
        <ProFormTreeSelect
          name="parentId"
          label="上级菜单"
          placeholder="不选则为顶级"
          allowClear
          fieldProps={{
            treeData: [
              {
                title: '主类目',
                value: 0,
                children: toTreeSelectData(menuTree),
              },
            ],
            treeDefaultExpandAll: true,
            treeNodeFilterProp: 'title',
          }}
        />
        <ProFormSelect
          name="menuType"
          label="菜单类型"
          rules={[{ required: true, message: '请选择菜单类型' }]}
          options={[
            { value: 'M', label: '目录' },
            { value: 'C', label: '菜单' },
            { value: 'F', label: '按钮' },
          ]}
        />
        <ProFormText
          name="menuName"
          label="菜单名称"
          rules={[{ required: true, message: '请输入菜单名称' }]}
        />
        <ProFormDigit
          name="orderNum"
          label="显示排序"
          min={0}
          fieldProps={{ precision: 0 }}
        />
        <ProFormText
          name="perms"
          label="权限标识"
          placeholder="如 system:user:list"
        />
        <Form.Item
          name="icon"
          label="菜单图标"
          getValueFromEvent={(val: string) => val}
        >
          <IconSelector />
        </Form.Item>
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

export default MenuList;
