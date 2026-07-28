import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock all heavy dependencies before importing app
const mockReplace = vi.fn();
const mockHistory = {
  location: {
    pathname: '/welcome',
    search: '',
    hash: '',
  },
  replace: mockReplace,
};

const mockGetInfo = vi.fn();

vi.mock('@umijs/max', () => ({
  history: mockHistory,
  Link: ({ children }: any) => children,
}));

vi.mock('@/services/robbydata/login', () => ({
  getInfo: (...args: unknown[]) => mockGetInfo(...args),
}));

vi.mock('@/components', () => ({
  AvatarDropdown: () => null,
  ErrorBoundary: ({ children }: any) => children,
  Footer: () => null,
  OfflineBanner: () => null,
}));

vi.mock('@ant-design/pro-components', () => ({
  SettingDrawer: () => null,
}));

vi.mock('@ant-design/icons', () => ({
  LinkOutlined: () => null,
}));

vi.mock('./requestErrorConfig', () => ({
  errorConfig: {},
}));

vi.mock('../config/defaultSettings', () => ({
  default: { navTheme: 'light' },
}));

describe('app getInitialState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHistory.location = {
      pathname: '/welcome',
      search: '',
      hash: '',
    };
  });

  it('should fetch currentUser via getInfo when not on login page', async () => {
    const { getInitialState } = await import('./app');
    const user = { userId: 1, loginName: 'admin', userName: 'Test' };
    mockGetInfo.mockResolvedValue({
      code: 0,
      user,
      roles: ['admin'],
      permissions: ['*:*:*'],
    });

    const state = await getInitialState();

    expect(mockGetInfo).toHaveBeenCalled();
    expect(state.currentUser).toEqual(user);
    expect(state.roles).toEqual(['admin']);
    expect(state.permissions).toEqual(['*:*:*']);
    expect(state.settingDrawerOpen).toBe(false);
    expect(state.fetchUserInfo).toBeDefined();
  });

  it('should redirect to login when getInfo throws (401)', async () => {
    const { getInitialState } = await import('./app');
    mockGetInfo.mockRejectedValue(new Error('401 Unauthorized'));

    const state = await getInitialState();

    expect(mockReplace).toHaveBeenCalledWith(
      expect.stringContaining('/user/login?redirect='),
    );
    expect(state.currentUser).toBeUndefined();
  });

  it('should not fetch currentUser on login page', async () => {
    const { getInitialState } = await import('./app');
    mockHistory.location = {
      pathname: '/user/login',
      search: '',
      hash: '',
    };

    const state = await getInitialState();

    expect(mockGetInfo).not.toHaveBeenCalled();
    expect(state.currentUser).toBeUndefined();
    expect(state.fetchUserInfo).toBeDefined();
  });

  it('should encode redirect path correctly on 401', async () => {
    const { getInitialState } = await import('./app');
    mockHistory.location = {
      pathname: '/admin/users',
      search: '?page=2',
      hash: '#section',
    };
    mockGetInfo.mockRejectedValue(new Error('401'));

    await getInitialState();

    expect(mockReplace).toHaveBeenCalledWith(
      `/user/login?redirect=${encodeURIComponent('/admin/users?page=2#section')}`,
    );
  });

  it('should include default settings in initial state', async () => {
    const { getInitialState } = await import('./app');
    mockGetInfo.mockResolvedValue({
      code: 0,
      user: { userId: 1, userName: 'User' },
      roles: [],
      permissions: [],
    });

    const state = await getInitialState();

    expect(state.settings).toEqual({ navTheme: 'light' });
  });

  it('fetchUserInfo should return user data on success', async () => {
    const { getInitialState } = await import('./app');
    const user = { userId: 2, loginName: 'fetched', userName: 'Fetched' };
    mockGetInfo.mockResolvedValue({
      code: 0,
      user,
      roles: ['user'],
      permissions: [],
    });

    const state = await getInitialState();

    const result = await state.fetchUserInfo?.();
    expect(result).toEqual(user);
  });
});
