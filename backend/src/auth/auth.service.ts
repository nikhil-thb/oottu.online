import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RoleName } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../database/prisma.service';
import { LoginDto, RegisterDto } from './auth.dto';
import { JwtPayload } from '../common/guards/auth.guards';

export interface SafeUserResponse {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  preferredLang: string;
  createdAt: Date;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<{ user: SafeUserResponse; token: string }> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing && !existing.deletedAt) {
      throw new ConflictException('An account with this email already exists.');
    }

    const contributorRole = await this.prisma.role.findUnique({
      where: { name: RoleName.CONTRIBUTOR },
    });
    if (!contributorRole) {
      throw new Error('CONTRIBUTOR role missing from database. Please run seed.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = existing
      ? await this.prisma.user.update({
          where: { id: existing.id },
          data: {
            name: dto.name.trim(),
            passwordHash,
            preferredLang: dto.preferredLang || 'en',
            roleId: contributorRole.id,
            isActive: true,
            deletedAt: null,
            tokenVersion: { increment: 1 },
            lastLoginAt: new Date(),
          },
          include: { role: true },
        })
      : await this.prisma.user.create({
          data: {
            email,
            name: dto.name.trim(),
            passwordHash,
            preferredLang: dto.preferredLang || 'en',
            roleId: contributorRole.id,
            lastLoginAt: new Date(),
          },
          include: { role: true },
        });

    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'USER_REGISTERED',
        entityType: 'user',
        entityId: user.id,
      },
    });

    const token = await this.signToken(user.id, user.email, user.role.name, user.tokenVersion);
    return { user: this.toSafeUser(user), token };
  }

  async login(dto: LoginDto): Promise<{ user: SafeUserResponse; token: string }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.isActive || user.deletedAt || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await this.signToken(user.id, user.email, user.role.name, user.tokenVersion);
    return { user: this.toSafeUser(user), token };
  }

  async findOrCreateGoogleUser(profile: {
    googleId: string;
    email: string;
    name: string;
  }): Promise<{ user: SafeUserResponse; token: string }> {
    const email = profile.email.trim().toLowerCase();
    let user = await this.prisma.user.findFirst({
      where: {
        OR: [{ googleId: profile.googleId }, { email }],
      },
      include: { role: true },
    });

    if (user && (!user.isActive || user.deletedAt)) {
      throw new UnauthorizedException('Account is deactivated.');
    }

    if (!user) {
      const contributorRole = await this.prisma.role.findUnique({
        where: { name: RoleName.CONTRIBUTOR },
      });
      if (!contributorRole) {
        throw new Error('CONTRIBUTOR role missing from database.');
      }
      user = await this.prisma.user.create({
        data: {
          email,
          name: profile.name.trim().slice(0, 80) || 'Contributor',
          googleId: profile.googleId,
          emailVerified: true,
          roleId: contributorRole.id,
          lastLoginAt: new Date(),
        },
        include: { role: true },
      });
    } else {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || profile.googleId,
          emailVerified: true,
          lastLoginAt: new Date(),
        },
        include: { role: true },
      });
    }

    const token = await this.signToken(user.id, user.email, user.role.name, user.tokenVersion);
    return { user: this.toSafeUser(user), token };
  }

  async getMe(userId: string): Promise<SafeUserResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException('User not found.');
    }
    return this.toSafeUser(user);
  }

  isGoogleOAuthEnabled(): boolean {
    return Boolean(
      this.config.get<string>('app.googleClientId') &&
        this.config.get<string>('app.googleClientSecret'),
    );
  }

  private async signToken(
    userId: string,
    email: string,
    role: RoleName,
    tokenVersion: number,
  ): Promise<string> {
    const payload: JwtPayload = { sub: userId, email, role, tv: tokenVersion };
    return this.jwtService.signAsync(payload, {
      secret: this.config.get<string>('app.jwtSecret'),
      expiresIn: this.config.get<string>('app.jwtExpiresIn') || '7d',
    });
  }

  private toSafeUser(user: {
    id: string;
    email: string;
    name: string;
    preferredLang: string;
    createdAt: Date;
    role: { name: RoleName };
  }): SafeUserResponse {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
      preferredLang: user.preferredLang,
      createdAt: user.createdAt,
    };
  }
}
