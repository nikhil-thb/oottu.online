import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Response } from 'express';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../common/guards/auth.guards';
import { PrismaService } from '../database/prisma.service';

export class UpdateProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsIn(['en', 'hi', 'ml'])
  preferredLang?: string;
}

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current contributor profile' })
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    const dbUser = await this.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        preferredLang: true,
        createdAt: true,
        role: { select: { name: true } },
        _count: { select: { listings: { where: { deletedAt: null } } } },
      },
    });
    return {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      preferredLang: dbUser.preferredLang,
      role: dbUser.role.name,
      listingCount: dbUser._count.listings,
      createdAt: dbUser.createdAt,
    };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update contributor profile' })
  async updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        ...(dto.name ? { name: dto.name.trim() } : {}),
        ...(dto.preferredLang ? { preferredLang: dto.preferredLang } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        preferredLang: true,
        role: { select: { name: true } },
      },
    });
    return {
      user: {
        ...updated,
        role: updated.role.name,
      },
    };
  }

  @Delete('me')
  @ApiOperation({ summary: 'Soft-delete and anonymise current user account' })
  async deleteMe(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const anonEmail = `deleted_${user.id}@anonymised.invalid`;
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          email: anonEmail,
          name: 'Deleted User',
          passwordHash: null,
          googleId: null,
          isActive: false,
          deletedAt: new Date(),
          tokenVersion: { increment: 1 },
        },
      }),
      this.prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: 'USER_SELF_DELETED',
          entityType: 'user',
          entityId: user.id,
        },
      }),
    ]);

    const cookieName = this.config.get<string>('app.cookieName') || 'annamap_session';
    res.clearCookie(cookieName, { path: '/' });
    return { success: true };
  }
}
