import { Button, Space, Switch, Tree } from 'antd';
import type { TreeDataNode } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { menuTreeData, roleMenuTreeData, type Ztree } from '@/services/ruoyi/system/menu';

interface MenuTreeProps {
  /** 编辑角色时传入，新增时不传 */
  roleId?: number;
  /** 勾选的菜单ID变化回调 */
  onChange?: (ids: number[]) => void;
}

/**
 * 将后端 Ztree[] 转换为 antd Tree 的 treeData，并收集已勾选节点。
 * 对应旧前端 $.tree.init 的 ztree 数据结构（id / pId / name / checked / nocheck）。
 */
const buildTree = (
  list: Ztree[],
): { treeData: TreeDataNode[]; checked: number[] } => {
  const map = new Map<number, TreeDataNode>();
  const checked: number[] = [];
  list.forEach((z) => {
    map.set(z.id, {
      key: z.id,
      // 后端对父菜单（目录类）会拼接 HTML：<font color="#888">&nbsp;&nbsp;&nbsp;{权限标识}</font>
      // antd Tree 的 title 接收 ReactNode，需用 dangerouslySetInnerHTML 渲染富文本，否则会原样输出源码。
      title: (
        <span dangerouslySetInnerHTML={{ __html: z.name }} />
      ),
      children: [],
      // 旧前端 nocheck 的节点隐藏勾选框（如按钮节点）
      checkable: z.nocheck ? false : undefined,
    });
    if (z.checked) checked.push(z.id);
  });

  const roots: TreeDataNode[] = [];
  list.forEach((z) => {
    const node = map.get(z.id)!;
    const parent =
      z.pId != null && z.pId !== 0 ? map.get(z.pId) : undefined;
    if (parent) {
      (parent.children as TreeDataNode[]).push(node);
    } else {
      roots.push(node);
    }
  });

  return { treeData: roots, checked };
};

const RoleMenuTree: React.FC<MenuTreeProps> = ({ roleId, onChange }) => {
  const [treeData, setTreeData] = useState<TreeDataNode[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<number[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  // 父子联动：默认开启（与旧前端 check.box value=3 默认勾选一致）
  const [linked, setLinked] = useState(true);

  useEffect(() => {
    let canceled = false;
    const req = roleId != null ? roleMenuTreeData(roleId) : menuTreeData();
    Promise.resolve(req)
      .then((list) => {
        if (canceled) return;
        const { treeData, checked } = buildTree(list as Ztree[]);
        setTreeData(treeData);
        setCheckedKeys(checked);
        onChange?.(checked);
      })
      .catch(() => {
        if (!canceled) {
          setTreeData([]);
          setCheckedKeys([]);
        }
      });
    return () => {
      canceled = true;
    };
  }, [roleId, onChange]);

  // 仅统计可勾选节点
  const selectableKeys = useMemo(() => {
    const walk = (nodes: TreeDataNode[]): React.Key[] =>
      nodes.flatMap((n) =>
        (n.checkable === false
          ? []
          : [n.key, ...walk((n.children as TreeDataNode[]) || [])]),
      );
    return walk(treeData);
  }, [treeData]);

  const handleExpandToggle = () => {
    setExpandedKeys(expandedKeys.length ? [] : selectableKeys);
  };

  const handleSelectAllToggle = () => {
    const next = checkedKeys.length
      ? []
      : selectableKeys.map(Number);
    setCheckedKeys(next);
    onChange?.(next);
  };

  const handleCheck = (
    checked: React.Key[] | { checked: React.Key[]; halfChecked: React.Key[] },
  ) => {
    const keys = Array.isArray(checked)
      ? checked
      : (checked as { checked: React.Key[] }).checked;
    const nums = keys.map(Number);
    setCheckedKeys(nums);
    onChange?.(nums);
  };

  return (
    <div>
      <Space style={{ marginBottom: 8 }} size={4} wrap>
        <Button size="small" onClick={handleExpandToggle}>
          展开/折叠
        </Button>
        <Button size="small" onClick={handleSelectAllToggle}>
          全选/全不选
        </Button>
        <span style={{ marginLeft: 8 }}>父子联动</span>
        <Switch size="small" checked={linked} onChange={setLinked} />
      </Space>
      <div
        style={{
          border: '1px solid #d9d9d9',
          borderRadius: 6,
          padding: 8,
          maxHeight: 320,
          overflow: 'auto',
        }}
      >
        <Tree
          checkable
          // 关闭联动时各节点独立勾选
          checkStrictly={!linked}
          treeData={treeData}
          checkedKeys={checkedKeys}
          expandedKeys={expandedKeys}
          onCheck={handleCheck}
          onExpand={(keys) => setExpandedKeys(keys)}
          selectable={false}
        />
      </div>
    </div>
  );
};

export default RoleMenuTree;
