import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { RoleName } from '@prisma/client';
import { Request } from 'express';
import { PrismaService } from '../../database/prisma.service';
import { AuthenticatedUser, ROLES_KEY } from '../decorators/auth.decorators';

export interface JwtPayload {
  sub: string;
  email: string;
  role: RoleName;
  tv: number;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Authentication required.');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.config.get<string>('app.jwtSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired session.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });

    if (!user || !user.isActive || user.deletedAt || user.tokenVersion !== payload.tv) {
      throw new UnauthorizedException('Session is no longer valid.');
    }

    request.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
      preferredLang: user.preferredLang,
    };
    return true;
  }

  private extractToken(request: Request): string | null {
    const cookieName = this.config.get<string>('app.cookieName') || 'annamap_session';
    const cookieToken = request.cookies?.[cookieName];
    if (typeof cookieToken === 'string' && cookieToken.length > 0) {
      return cookieToken;
    }
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }
    return null;
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const cookieName = this.config.get<string>('app.cookieName') || 'annamap_session';
    let token: string | null =
      typeof request.cookies?.[cookieName] === 'string'
        ? request.cookies[cookieName]
        : null;
    if (!token && request.headers.authorization?.startsWith('Bearer ')) {
      token = request.headers.authorization.slice(7).trim();
    }
    if (!token) return true;

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.config.get<string>('app.jwtSecret'),
      });
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: { role: true },
      });
      if (user && user.isActive && !user.deletedAt && user.tokenVersion === payload.tv) {
        request.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role.name,
          preferredLang: user.preferredLang,
        };
      }
    } catch {
      // Ignore invalid optional token on public routes
    }
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleName[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    const user = request.user;
    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('You do not have permission to perform this action.');
    }
    return true;
  }
}
