import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import { RolesGuard } from './auth.guards';

describe('RolesGuard', () => {
  const makeContext = (role?: RoleName): ExecutionContext =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: role ? { id: 'u1', email: 'a@b.c', name: 'A', role } : undefined }),
      }),
    }) as unknown as ExecutionContext;

  it('allows access when no roles metadata is required', () => {
    const reflector = { getAllAndOverride: () => undefined } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(makeContext(RoleName.CONTRIBUTOR))).toBe(true);
  });

  it('blocks normal contributors from admin routes', () => {
    const reflector = { getAllAndOverride: () => [RoleName.ADMIN] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(() => guard.canActivate(makeContext(RoleName.CONTRIBUTOR))).toThrow(ForbiddenException);
  });

  it('blocks unauthenticated requests from role-protected routes', () => {
    const reflector = { getAllAndOverride: () => [RoleName.ADMIN] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(() => guard.canActivate(makeContext(undefined))).toThrow(ForbiddenException);
  });

  it('allows administrators on admin routes', () => {
    const reflector = { getAllAndOverride: () => [RoleName.ADMIN] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(makeContext(RoleName.ADMIN))).toBe(true);
  });
});
