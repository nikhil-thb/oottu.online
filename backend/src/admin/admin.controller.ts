import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListingStatus, ReportStatus, RoleName } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { AuthenticatedUser, CurrentUser, Roles } from '../common/decorators/auth.decorators';
import { JwtAuthGuard, RolesGuard } from '../common/guards/auth.guards';
import { makeSimpleSlug } from '../common/utils/slug.util';
import { PrismaService } from '../database/prisma.service';

export class ModerateListingDto {
  @IsEnum(ListingStatus)
  status: ListingStatus;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  reason?: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  verificationNotes?: string;
}

export class UpdateReportDto {
  @IsEnum(ReportStatus)
  status: ReportStatus;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  resolvedNote?: string;
}

export class UpdateUserAdminDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(RoleName)
  role?: RoleName;
}

export class CategoryUpsertDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get admin dashboard overview counts and recent activity' })
  async overview() {
    const [
      totalListings,
      pendingCount,
      verifiedCount,
      unverifiedCount,
      expiredCount,
      reconfirmationCount,
      openReports,
      totalUsers,
      mapClickAgg,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.listing.count({ where: { deletedAt: null } }),
      this.prisma.listing.count({ where: { deletedAt: null, status: ListingStatus.PENDING } }),
      this.prisma.listing.count({ where: { deletedAt: null, status: ListingStatus.VERIFIED } }),
      this.prisma.listing.count({
        where: { deletedAt: null, status: ListingStatus.PUBLISHED_UNVERIFIED },
      }),
      this.prisma.listing.count({ where: { deletedAt: null, status: ListingStatus.EXPIRED } }),
      this.prisma.listing.count({
        where: { deletedAt: null, needsReconfirmation: true, status: { in: [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED] } },
      }),
      this.prisma.listingReport.count({ where: { status: ReportStatus.OPEN } }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.listing.aggregate({
        where: { deletedAt: null },
        _sum: { mapClickCount: true, viewCount: true },
      }),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: { actor: { select: { name: true, email: true } } },
      }),
    ]);

    return {
      metrics: {
        totalListings,
        pendingCount,
        verifiedCount,
        unverifiedCount,
        expiredCount,
        reconfirmationCount,
        openReports,
        totalUsers,
        totalMapClicks: mapClickAgg._sum.mapClickCount || 0,
        totalViews: mapClickAgg._sum.viewCount || 0,
      },
      recentAuditLogs,
    };
  }

  @Get('listings')
  @ApiOperation({ summary: 'List all listings for moderation with status/search filters' })
  async listListings(
    @Query('status') status?: ListingStatus,
    @Query('q') q?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    const p = Math.max(1, parseInt(page, 10) || 1);
    const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const where = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(q?.trim()
        ? {
            OR: [
              { title: { contains: q.trim(), mode: 'insensitive' as const } },
              { location: { locality: { contains: q.trim(), mode: 'insensitive' as const } } },
              { location: { city: { name: { contains: q.trim(), mode: 'insensitive' as const } } } },
            ],
          }
        : {}),
    };

    const [total, items] = await this.prisma.$transaction([
      this.prisma.listing.count({ where }),
      this.prisma.listing.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (p - 1) * take,
        take,
        include: {
          category: { select: { name: true } },
          createdBy: { select: { id: true, name: true, email: true } },
          location: {
            select: {
              locality: true,
              city: { select: { name: true } },
              state: { select: { name: true } },
            },
          },
          _count: { select: { reports: { where: { status: ReportStatus.OPEN } } } },
        },
      }),
    ]);

    return { items, total, page: p, limit: take, totalPages: Math.ceil(total / take) };
  }

  @Patch('listings/:id/moderate')
  @ApiOperation({ summary: 'Verify, approve, reject, suspend, or expire a listing' })
  async moderateListing(
    @Param('id') id: string,
    @Body() dto: ModerateListingDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    const existing = await this.prisma.listing.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const listing = await tx.listing.update({
        where: { id },
        data: {
          status: dto.status,
          moderationReason: dto.reason?.trim() || null,
          ...(dto.status === ListingStatus.VERIFIED
            ? {
                verifiedById: admin.id,
                verifiedAt: new Date(),
                verificationNotes: dto.verificationNotes?.trim() || null,
                lastConfirmedAt: new Date(),
                needsReconfirmation: false,
              }
            : {}),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: `LISTING_STATUS_${dto.status}`,
          entityType: 'listing',
          entityId: id,
          metadata: { previousStatus: existing.status, reason: dto.reason || null },
        },
      });
      return listing;
    });

    return { listing: updated };
  }

  @Get('reports')
  @ApiOperation({ summary: 'List user-submitted reports for moderation' })
  async listReports(@Query('status') status?: ReportStatus) {
    return this.prisma.listingReport.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        listing: {
          select: { id: true, slug: true, title: true, status: true },
        },
        reporter: { select: { name: true, email: true } },
      },
    });
  }

  @Patch('reports/:id')
  @ApiOperation({ summary: 'Resolve or dismiss a listing report' })
  async updateReport(
    @Param('id') id: string,
    @Body() dto: UpdateReportDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    const report = await this.prisma.listingReport.update({
      where: { id },
      data: {
        status: dto.status,
        resolvedNote: dto.resolvedNote?.trim() || null,
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: `REPORT_${dto.status}`,
        entityType: 'report',
        entityId: id,
      },
    });
    return { report };
  }

  @Get('users')
  @ApiOperation({ summary: 'List registered contributor and admin accounts' })
  async listUsers(@Query('page') page = '1', @Query('limit') limit = '20') {
    const p = Math.max(1, parseInt(page, 10) || 1);
    const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const [total, items] = await this.prisma.$transaction([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        skip: (p - 1) * take,
        take,
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true,
          preferredLang: true,
          lastLoginAt: true,
          createdAt: true,
          role: { select: { name: true } },
          _count: { select: { listings: { where: { deletedAt: null } } } },
        },
      }),
    ]);

    return { items, total, page: p, limit: take, totalPages: Math.ceil(total / take) };
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Activate/deactivate a user or update their role' })
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserAdminDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    const data: Record<string, unknown> = {};
    if (dto.isActive !== undefined) {
      data.isActive = dto.isActive;
      if (!dto.isActive) data.tokenVersion = { increment: 1 };
    }
    if (dto.role) {
      const role = await this.prisma.role.findUniqueOrThrow({ where: { name: dto.role } });
      data.roleId = role.id;
      data.tokenVersion = { increment: 1 };
    }
    const updated = await this.prisma.user.update({
      where: { id },
      data,
      select: { id: true, email: true, name: true, isActive: true, role: { select: { name: true } } },
    });
    await this.prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: 'USER_UPDATED_BY_ADMIN',
        entityType: 'user',
        entityId: id,
        metadata: { isActive: dto.isActive, role: dto.role },
      },
    });
    return { user: updated };
  }

  @Get('categories')
  @ApiOperation({ summary: 'List all categories including inactive ones' })
  listCategories() {
    return this.prisma.category.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { listings: { where: { deletedAt: null } } } } },
    });
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a new food distribution category' })
  async createCategory(
    @Body() dto: CategoryUpsertDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    const slug = makeSimpleSlug(dto.name);
    const cat = await this.prisma.category.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description?.trim() || null,
        displayOrder: dto.displayOrder ?? 10,
        isActive: dto.isActive ?? true,
      },
    });
    await this.prisma.auditLog.create({
      data: { actorId: admin.id, action: 'CATEGORY_CREATED', entityType: 'category', entityId: cat.id },
    });
    return { category: cat };
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update a food distribution category' })
  async updateCategory(
    @Param('id') id: string,
    @Body() dto: CategoryUpsertDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    const cat = await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
    await this.prisma.auditLog.create({
      data: { actorId: admin.id, action: 'CATEGORY_UPDATED', entityType: 'category', entityId: id },
    });
    return { category: cat };
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get aggregate privacy-conscious platform analytics' })
  async analytics() {
    const [summaries, byCategory, byStateRows] = await Promise.all([
      this.prisma.analyticsSummary.findMany({
        orderBy: { summaryDate: 'desc' },
        take: 30,
      }),
      this.prisma.category.findMany({
        select: {
          name: true,
          slug: true,
          _count: {
            select: {
              listings: {
                where: {
                  deletedAt: null,
                  status: { in: [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED] },
                },
              },
            },
          },
        },
      }),
      this.prisma.listing.findMany({
        where: {
          deletedAt: null,
          status: { in: [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED] },
        },
        select: { location: { select: { city: { select: { name: true, slug: true } }, state: { select: { name: true } } } } },
      }),
    ]);

    const cityCounts = new Map<string, { name: string; slug: string; state: string; count: number }>();
    for (const row of byStateRows) {
      const slug = row.location.city.slug;
      const cur = cityCounts.get(slug) || {
        name: row.location.city.name,
        slug,
        state: row.location.state.name,
        count: 0,
      };
      cur.count += 1;
      cityCounts.set(slug, cur);
    }

    const topCities = Array.from(cityCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      dailySummaries: summaries,
      byCategory: byCategory.map((c) => ({ name: c.name, slug: c.slug, count: c._count.listings })),
      topCities,
    };
  }
}
