import { PageContainer, ProCard } from '@ant-design/pro-components';
import { useModel } from '@umijs/max';
import { Card, Col, Row, Statistic, Typography } from 'antd';
import React from 'react';

const Welcome: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const { currentUser, roles } = initialState ?? {};

  return (
    <PageContainer>
      <ProCard>
        <Typography.Title level={3}>欢迎使用若依管理系统</Typography.Title>
        <Typography.Paragraph type="secondary">
          {currentUser?.userName
            ? `你好，${currentUser.userName}！这是基于 Ant Design Pro 重建的若依前端。`
            : '这是基于 Ant Design Pro 重建的若依前端。'}
        </Typography.Paragraph>
      </ProCard>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="当前用户"
              value={currentUser?.userName || '-'}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="登录账号" value={currentUser?.loginName || '-'} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="所属部门"
              value={currentUser?.dept?.deptName || '-'}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="角色"
              value={roles?.length ? roles.join('，') : '-'}
            />
          </Card>
        </Col>
      </Row>

      <ProCard
        title="系统说明"
        style={{ marginTop: 16 }}
        headerBordered
        collapsible
      >
        <Typography.Paragraph>
          本前端基于 <Typography.Text code>Ant Design Pro</Typography.Text>{' '}
          （@umijs/max + React + Antd）构建，对接 RuoYi 后端（Spring Boot +
          Shiro + MyBatis）。
        </Typography.Paragraph>
        <Typography.Paragraph>
          - 鉴权：Shiro Session + Cookie，登录后通过{' '}
          <Typography.Text code>/getInfo</Typography.Text> 获取用户与权限码。
        </Typography.Paragraph>
        <Typography.Paragraph>
          - 权限：基于权限码 <Typography.Text code>module:entity:action</Typography.Text>{' '}
          实现按钮级控制。
        </Typography.Paragraph>
        <Typography.Paragraph>
          - 已实现模块：登录、首页、用户管理。后续将逐步补齐角色、菜单、部门、岗位、字典、参数、公告及系统监控。
        </Typography.Paragraph>
      </ProCard>
    </PageContainer>
  );
};

export default Welcome;
