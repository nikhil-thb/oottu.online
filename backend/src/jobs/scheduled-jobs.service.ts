import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ListingStatus, ListingType, ReportStatus } from '@prisma/client';
import { getLocalParts, INDIA_TZ, isOneTimeListingExpired } from '../common/utils/schedule.util';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ScheduledJobsService {
  private readonly logger = new Logger(ScheduledJobsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Idempotent hourly job: expires one-time events whose Asia/Kolkata date/time has passed.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async expireOneTimeListings(): Promise<number> {
    const candidates = await this.prisma.listing.findMany({
      where: {
        deletedAt: null,
        listingType: ListingType.ONE_TIME,
        status: { in: [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED] },
      },
      include: { schedules: { where: { isActive: true } } },
      take: 500,
    });

    const now = new Date();
    const toExpireIds = candidates
      .filter((l) => isOneTimeListingExpired(l.schedules, now, INDIA_TZ))
      .map((l) => l.id);

    if (toExpireIds.length === 0) return 0;

    await this.prisma.listing.updateMany({
      where: { id: { in: toExpireIds } },
      data: { status: ListingStatus.EXPIRED },
    });

    this.logger.log(`Expired ${toExpireIds.length} completed one-time listings.`);
    return toExpireIds.length;
  }

  /**
   * Daily job: marks recurring listings not confirmed in the last 30 days as needing reconfirmation.
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async flagStaleRecurringListings(): Promise<number> {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await this.prisma.listing.updateMany({
      where: {
        deletedAt: null,
        listingType: ListingType.RECURRING,
        needsReconfirmation: false,
        status: { in: [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED] },
        OR: [{ lastConfirmedAt: { lt: cutoff } }, { lastConfirmedAt: null, createdAt: { lt: cutoff } }],
      },
      data: { needsReconfirmation: true },
    });
    if (result.count > 0) {
      this.logger.log(`Flagged ${result.count} recurring listings for reconfirmation.`);
    }
    return result.count;
  }

  /**
   * Daily job: generates privacy-conscious aggregate analytics snapshot.
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async generateDailySummary(): Promise<void> {
    const local = getLocalParts(new Date(), INDIA_TZ);
    const summaryDate = new Date(local.dateStr);
    const dayStart = new Date(`${local.dateStr}T00:00:00+05:30`);

    const [activeListings, verifiedCount, expiredCount, openReports, newSubmissions, mapAgg] =
      await Promise.all([
        this.prisma.listing.count({
          where: {
            deletedAt: null,
            status: { in: [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED] },
          },
        }),
        this.prisma.listing.count({ where: { deletedAt: null, status: ListingStatus.VERIFIED } }),
        this.prisma.listing.count({ where: { deletedAt: null, status: ListingStatus.EXPIRED } }),
        this.prisma.listingReport.count({ where: { status: ReportStatus.OPEN } }),
        this.prisma.listing.count({ where: { createdAt: { gte: dayStart } } }),
        this.prisma.listing.aggregate({
          where: { deletedAt: null },
          _sum: { mapClickCount: true },
        }),
      ]);

    await this.prisma.analyticsSummary.upsert({
      where: { summaryDate },
      update: {
        activeListings,
        verifiedCount,
        expiredCount,
        openReports,
        newSubmissions,
        totalMapClicks: mapAgg._sum.mapClickCount || 0,
      },
      create: {
        summaryDate,
        activeListings,
        verifiedCount,
        expiredCount,
        openReports,
        newSubmissions,
        totalMapClicks: mapAgg._sum.mapClickCount || 0,
      },
    });
  }
}
