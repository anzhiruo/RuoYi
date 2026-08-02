/**
 * 组件统一出口
 * 仅导出 RuoYiData 前端使用的组件，移除 ant-design-pro 演示组件。
 */
import Footer from './Footer';
import { AvatarDropdown } from './RightContent/AvatarDropdown';

export { default as ErrorBoundary } from './ErrorBoundary';
export { default as OfflineBanner } from './OfflineBanner';

export { default as Auth } from './Auth';
export { AvatarDropdown, Footer };
