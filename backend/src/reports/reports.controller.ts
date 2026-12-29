import { Body, Controller, NotFoundException, Param, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ReportReason } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { OptionalJwtAuthGuard } from '../common/guards/auth.guards';
import { PrismaService } from '../database/prisma.service';

export class CreateReportDto {
  @ApiProperty({ enum: ReportReason })
  @IsEnum(ReportReason)
  reason: ReportReason;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(600)
  details?: string;
}

@ApiTags('Reports')
@Controller('listings/:listingId/reports')
export class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Report an inaccurate, closed, paid, duplicate, or spam listing' })
  async report(
    @Param('listingId') listingId: string,
    @Body() dto: CreateReportDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing || listing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }

    const report = await this.prisma.listingReport.create({
      data: {
        listingId,
        reporterId: user?.id || null,
        reason: dto.reason,
        details: dto.details?.trim() || null,
      },
      select: { id: true, status: true, createdAt: true },
    });

    return {
      report,
      message: 'Thank you for helping keep the information accurate. An administrator will review this report.',
    };
  }
}
