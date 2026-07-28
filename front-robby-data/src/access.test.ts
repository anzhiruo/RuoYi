import { describe, expect, it } from 'vitest';
import access from './access';

describe('access', () => {
  it('should return canAdmin true when user has admin role', () => {
    const result = access({
      roles: ['admin'],
      permissions: [],
    });
    expect(result.canAdmin).toBe(true);
  });

  it('should return canAdmin true when user has *:*:* permission', () => {
    const result = access({
      roles: [],
      permissions: ['*:*:*'],
    });
    expect(result.canAdmin).toBe(true);
  });

  it('should return canAdmin false when user has non-admin role', () => {
    const result = access({
      roles: ['common'],
      permissions: ['system:user:list'],
    });
    expect(result.canAdmin).toBe(false);
  });

  it('should return canAdmin false when initialState is undefined', () => {
    const result = access(undefined);
    expect(result.canAdmin).toBeFalsy();
  });

  it('hasPerm returns true for super admin without explicit permission', () => {
    const result = access({ roles: ['admin'], permissions: [] });
    expect(result.hasPerm('system:user:list')).toBe(true);
  });

  it('hasPerm returns false when permission is missing', () => {
    const result = access({ roles: ['common'], permissions: [] });
    expect(result.hasPerm('system:user:list')).toBe(false);
  });

  it('hasPerm returns true when permission is explicitly granted', () => {
    const result = access({
      roles: ['common'],
      permissions: ['system:user:list'],
    });
    expect(result.hasPerm('system:user:list')).toBe(true);
  });
});
