import { Link } from '@umijs/max';
import { Button, Result } from 'antd';

/**
 * 403 无权限页面
 * 当用户直接通过 URL 访问无权限的页面时展示
 */
export default () => (
  <Result
    status="403"
    title="403"
    subTitle="抱歉，您没有权限访问此页面。如需更多权限，请联系管理员。"
    extra={
      <Link to="/" prefetch>
        <Button type="primary">返回首页</Button>
      </Link>
    }
  />
);
