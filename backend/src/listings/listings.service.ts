import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import {
  ListingStatus,
  ListingType,
  Prisma,
  RoleName,
  ScheduleFrequency,
} from '@prisma/client';
import { AuthenticatedUser } from '../common/decorators/auth.decorators';
import {
  buildGoogleMapsUrl,
  haversineDistanceKm,
  isValidCoordinates,
  parseCoordinatesFromInput,
} from '../common/utils/maps.util';
import {
  computeListingAvailability,
  getLocalParts,
  INDIA_TZ,
  isTimeInRange,
  matchesScheduleOnDate,
} from '../common/utils/schedule.util';
import { makeSimpleSlug, makeUniqueSlug } from '../common/utils/slug.util';
import { PrismaService } from '../database/prisma.service';
import {
  CreateExceptionDto,
  CreateListingDto,
  ExtendScheduleDto,
  SearchListingsQueryDto,
  UpdateListingDto,
} from './listings.dto';

const PUBLIC_STATUSES = [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED];

const LISTING_INCLUDE = {
  category: { select: { id: true, slug: true, name: true } },
  organisation: { select: { id: true, name: true, slug: true, isVerified: true } },
  location: {
    select: {
      id: true,
      locality: true,
      address: true,
      pinCode: true,
      latitude: true,
      longitude: true,
      state: { select: { id: true, name: true, slug: true, code: true } },
      district: { select: { id: true, name: true, slug: true } },
      city: { select: { id: true, name: true, slug: true } },
    },
  },
  schedules: {
    where: { isActive: true },
    orderBy: { startDate: 'asc' as const },
  },
  exceptions: {
    orderBy: { exceptionDate: 'asc' as const },
  },
  images: {
    orderBy: { createdAt: 'asc' as const },
    select: { id: true, url: true, altText: true, width: true, height: true },
  },
};

type ListingWithRelations = Prisma.ListingGetPayload<{
  include: typeof LISTING_INCLUDE;
}>;

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  async searchPublic(query: SearchListingsQueryDto) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(50, Math.max(1, query.limit || 12));

    let nearbyIds: string[] | null = null;
    const distanceMap = new Map<string, number>();

    // Use PostGIS geography index for radius search when lat & lng are supplied
    if (query.lat !== undefined && query.lng !== undefined) {
      if (!isValidCoordinates(query.lat, query.lng)) {
        throw new BadRequestException('Invalid latitude or longitude.');
      }
      const radiusMeters = (query.radiusKm || 15) * 1000;
      const geoRows = await this.prisma.$queryRaw<
        Array<{ listing_id: string; distance_km: number }>
      >`
        SELECT l.id AS listing_id,
               ROUND((ST_Distance(loc.geo_point, ST_SetSRID(ST_MakePoint(${query.lng}, ${query.lat}), 4326)::geography) / 1000.0)::numeric, 2)::float8 AS distance_km
        FROM listings l
        INNER JOIN listing_locations loc ON loc.id = l.location_id
        WHERE l.deleted_at IS NULL
          AND l.status IN ('PUBLISHED_UNVERIFIED', 'VERIFIED')
          AND loc.geo_point IS NOT NULL
          AND ST_DWithin(loc.geo_point, ST_SetSRID(ST_MakePoint(${query.lng}, ${query.lat}), 4326)::geography, ${radiusMeters})
        ORDER BY distance_km ASC
        LIMIT 300
      `;
      nearbyIds = geoRows.map((r) => r.listing_id);
      for (const r of geoRows) {
        distanceMap.set(r.listing_id, r.distance_km);
      }
      if (nearbyIds.length === 0) {
        return {
          items: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
        };
      }
    }

    const where: Prisma.ListingWhereInput = {
      deletedAt: null,
      status: query.verifiedOnly
        ? ListingStatus.VERIFIED
        : { in: PUBLIC_STATUSES },
      ...(nearbyIds ? { id: { in: nearbyIds } } : {}),
    };

    if (query.category) {
      where.category = this.isUuid(query.category)
        ? { id: query.category }
        : { slug: query.category };
    }

    if (query.type) {
      where.listingType = query.type;
    }

    if (query.daily) {
      where.schedules = {
        some: { isActive: true, frequency: ScheduleFrequency.DAILY },
      };
    }

    const locationWhere: Prisma.ListingLocationWhereInput = {};
    if (query.state) {
      locationWhere.state = this.isUuid(query.state)
        ? { id: query.state }
        : { slug: query.state };
    }
    if (query.district) {
      locationWhere.district = this.isUuid(query.district)
        ? { id: query.district }
        : { slug: query.district };
    }
    if (query.city) {
      locationWhere.city = this.isUuid(query.city)
        ? { id: query.city }
        : { slug: query.city };
    }
    if (query.locality) {
      locationWhere.locality = { contains: query.locality.trim(), mode: 'insensitive' };
    }
    if (query.pinCode) {
      locationWhere.pinCode = { startsWith: query.pinCode.trim() };
    }
    if (Object.keys(locationWhere).length > 0) {
      where.location = locationWhere;
    }

    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { location: { locality: { contains: q, mode: 'insensitive' } } },
        { location: { address: { contains: q, mode: 'insensitive' } } },
        { location: { pinCode: { contains: q, mode: 'insensitive' } } },
        { location: { city: { name: { contains: q, mode: 'insensitive' } } } },
        { location: { district: { name: { contains: q, mode: 'insensitive' } } } },
        { location: { state: { name: { contains: q, mode: 'insensitive' } } } },
        { organisation: { name: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const orderBy: Prisma.ListingOrderByWithRelationInput =
      query.sort === 'updated'
        ? { updatedAt: 'desc' }
        : { createdAt: 'desc' };

    const needsScheduleFilter = Boolean(query.today || query.date || query.time);

    if (!needsScheduleFilter && query.sort !== 'distance') {
      const [total, rows] = await this.prisma.$transaction([
        this.prisma.listing.count({ where }),
        this.prisma.listing.findMany({
          where,
          include: LISTING_INCLUDE,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
        }),
      ]);

      const tokenCounts = await this.loadIssuedTokenCounts(rows);
      return {
        items: rows.map((row) =>
          this.serializePublicListing(row, distanceMap.get(row.id), tokenCounts.get(row.id) ?? 0),
        ),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }

    // Fetch candidate rows and filter accurately by Asia/Kolkata schedule/date/time rules
    const candidates = await this.prisma.listing.findMany({
      where,
      include: LISTING_INCLUDE,
      orderBy,
      take: 400,
    });

    const localNow = getLocalParts(new Date(), INDIA_TZ);
    const targetDate = query.today ? localNow.dateStr : query.date || null;

    let filtered = candidates;
    if (targetDate || query.time) {
      filtered = candidates.filter((listing) => {
        const checkDate = targetDate || localNow.dateStr;
        return listing.schedules.some((s) => {
          const match = matchesScheduleOnDate(s, checkDate, listing.exceptions);
          if (!match.active) return false;
          if (query.time) {
            return isTimeInRange(query.time, match.startTime, match.endTime);
          }
          return true;
        });
      });
    }

    if (query.sort === 'distance' || (nearbyIds && !query.sort)) {
      filtered = filtered.sort(
        (a, b) => (distanceMap.get(a.id) ?? 999999) - (distanceMap.get(b.id) ?? 999999),
      );
    }

    const total = filtered.length;
    const paged = filtered.slice((page - 1) * limit, page * limit);
    const tokenCounts = await this.loadIssuedTokenCounts(paged);
    return {
      items: paged.map((row) =>
        this.serializePublicListing(row, distanceMap.get(row.id), tokenCounts.get(row.id) ?? 0),
      ),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getHomepageData() {
    const localNow = getLocalParts(new Date(), INDIA_TZ);
    const [recentRows, categories, states, popularCities] = await Promise.all([
      this.prisma.listing.findMany({
        where: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
        include: LISTING_INCLUDE,
        orderBy: { createdAt: 'desc' },
        take: 40,
      }),
      this.prisma.category.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
      }),
      this.prisma.state.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true, slug: true, code: true, isUT: true },
      }),
      this.prisma.city.findMany({
        where: { isPopular: true },
        orderBy: { name: 'asc' },
        include: { state: { select: { name: true, slug: true } } },
        take: 12,
      }),
    ]);

    const tokenCounts = await this.loadIssuedTokenCounts(recentRows);

    const todayItems = recentRows
      .filter((l) =>
        l.schedules.some((s) => matchesScheduleOnDate(s, localNow.dateStr, l.exceptions).active),
      )
      .slice(0, 6)
      .map((l) => this.serializePublicListing(l, undefined, tokenCounts.get(l.id) ?? 0));

    const dailyItems = recentRows
      .filter((l) => l.schedules.some((s) => s.frequency === ScheduleFrequency.DAILY))
      .slice(0, 6)
      .map((l) => this.serializePublicListing(l, undefined, tokenCounts.get(l.id) ?? 0));

    const recentlyAdded = recentRows
      .slice(0, 6)
      .map((l) => this.serializePublicListing(l, undefined, tokenCounts.get(l.id) ?? 0));

    const activeCount = await this.prisma.listing.count({
      where: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
    });

    return {
      dateIst: localNow.dateStr,
      activeListingCount: activeCount,
      today: todayItems,
      daily: dailyItems,
      recent: recentlyAdded,
      categories,
      popularCities,
      states,
    };
  }

  async getBySlug(slug: string, viewer?: AuthenticatedUser) {
    const listing = await this.prisma.listing.findUnique({
      where: { slug },
      include: {
        ...LISTING_INCLUDE,
        confirmations: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, source: true, note: true, createdAt: true },
        },
      },
    });

    if (!listing || listing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }

    const isPublic =
      PUBLIC_STATUSES.includes(listing.status as 'PUBLISHED_UNVERIFIED' | 'VERIFIED') ||
      listing.status === ListingStatus.EXPIRED;
    const isOwnerOrAdmin =
      viewer && (viewer.role === RoleName.ADMIN || viewer.id === listing.createdById);

    if (!isPublic && !isOwnerOrAdmin) {
      throw new NotFoundException('Listing not found.');
    }

    // Best-effort lightweight view counter increment
    this.prisma.listing
      .update({
        where: { id: listing.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => {});

    const tokenCounts = await this.loadIssuedTokenCounts([listing]);
    const serialized = this.serializePublicListing(
      listing,
      undefined,
      tokenCounts.get(listing.id) ?? 0,
    );
    return {
      ...serialized,
      confirmations: listing.confirmations,
      canEdit: Boolean(isOwnerOrAdmin),
    };
  }

  async issueToken(id: string) {
    if (!this.isUuid(id)) {
      throw new BadRequestException('Invalid listing ID.');
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the listing row to guarantee strictly sequential, race-free token issuance
      const locked = await tx.$queryRaw<
        Array<{
          id: string;
          status: ListingStatus;
          listing_type: ListingType;
          token_system_enabled: boolean;
          total_tokens: number | null;
        }>
      >`
        SELECT id, status, listing_type, token_system_enabled, total_tokens
        FROM listings
        WHERE id = ${id}::uuid AND deleted_at IS NULL
        FOR UPDATE
      `;

      if (locked.length === 0) {
        throw new NotFoundException('Listing not found.');
      }
      const row = locked[0];
      if (!row.token_system_enabled || !row.total_tokens || row.total_tokens < 1) {
        throw new BadRequestException('This listing does not use a token system.');
      }
      if (!PUBLIC_STATUSES.includes(row.status as 'PUBLISHED_UNVERIFIED' | 'VERIFIED')) {
        throw new BadRequestException('Tokens are not currently available for this listing.');
      }

      const listing = await tx.listing.findUniqueOrThrow({
        where: { id },
        include: LISTING_INCLUDE,
      });

      const localNow = getLocalParts(new Date(), INDIA_TZ);
      const tokenDateStr = this.getActiveTokenDate(listing, localNow.dateStr);
      const tokenDate = new Date(`${tokenDateStr}T00:00:00.000Z`);

      const availability = computeListingAvailability(
        listing.status,
        listing.schedules,
        listing.exceptions,
        new Date(),
        INDIA_TZ,
      );

      if (listing.listingType === ListingType.ONE_TIME) {
        if (availability.label === 'EXPIRED' || availability.label === 'UNAVAILABLE') {
          throw new BadRequestException('This event has ended. Tokens are no longer available.');
        }
        // Check if today's event window has already passed
        if (availability.label === 'SCHEDULED') {
          throw new BadRequestException(
            'Serving time for this event has already ended for today.',
          );
        }
      } else {
        if (!availability.isAvailableToday) {
          throw new BadRequestException(
            'This meal is not scheduled for today. Please check back on the next serving day.',
          );
        }
        if (availability.label === 'SCHEDULED') {
          throw new BadRequestException(
            'Today’s meal serving window has ended. Please try again tomorrow.',
          );
        }
      }

      const issuedCount = await tx.listingToken.count({
        where: { listingId: id, tokenDate },
      });

      if (issuedCount >= row.total_tokens) {
        throw new ConflictException(
          'All tokens for this meal have been claimed. Please check back next time.',
        );
      }

      const tokenNumber = issuedCount + 1;
      const dateTag = tokenDateStr.slice(2).replace(/-/g, '');
      const randTag = randomBytes(2).toString('hex').toUpperCase();
      const tokenCode = `OT-${dateTag}-${randTag}-${String(tokenNumber).padStart(2, '0')}`;

      const token = await tx.listingToken.create({
        data: {
          listingId: id,
          tokenDate,
          tokenNumber,
          tokenCode,
        },
      });

      const schedule =
        availability.todayWindow ||
        (listing.schedules[0]
          ? { startTime: listing.schedules[0].startTime, endTime: listing.schedules[0].endTime }
          : null);

      return {
        token: {
          id: token.id,
          tokenNumber: token.tokenNumber,
          tokenCode: token.tokenCode,
          totalTokens: row.total_tokens,
          remainingTokens: Math.max(0, row.total_tokens - tokenNumber),
          tokenDate: tokenDateStr,
          issuedAt: token.createdAt,
          listingTitle: listing.title,
          categoryName: listing.category.name,
          locality: listing.location.locality,
          cityName: listing.location.city.name,
          address: listing.location.address,
          startTime: schedule?.startTime || '',
          endTime: schedule?.endTime || '',
        },
      };
    });
  }

  async recordMapClick(id: string) {
    await this.prisma.listing.updateMany({
      where: { id, deletedAt: null },
      data: { mapClickCount: { increment: 1 } },
    });
    return { success: true };
  }

  async getSitemapEntries() {
    const [listings, stateRows, cityRows] = await Promise.all([
      this.prisma.listing.findMany({
        where: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
        take: 5000,
      }),
      this.prisma.state.findMany({
        where: {
          locations: {
            some: {
              listings: {
                some: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
              },
            },
          },
        },
        select: { slug: true },
      }),
      this.prisma.city.findMany({
        where: {
          locations: {
            some: {
              listings: {
                some: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
              },
            },
          },
        },
        select: { slug: true },
      }),
    ]);

    return {
      listings,
      states: stateRows,
      cities: cityRows,
    };
  }

  async findMine(userId: string, page = 1, limit = 20) {
    const take = Math.min(50, Math.max(1, limit));
    const skip = (Math.max(1, page) - 1) * take;
    const where: Prisma.ListingWhereInput = { createdById: userId, deletedAt: null };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.listing.count({ where }),
      this.prisma.listing.findMany({
        where,
        include: LISTING_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
    ]);
    return {
      items: rows.map((row) => ({
        ...this.serializePublicListing(row),
        moderationReason: row.moderationReason,
        verificationNotes: row.verificationNotes,
      })),
      total,
      page,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async create(dto: CreateListingDto, user: AuthenticatedUser) {
    // 1. Validate & extract coordinates (supports direct lat/lng or pasted Google Maps URL)
    let latitude = dto.latitude;
    let longitude = dto.longitude;

    if ((latitude === undefined || longitude === undefined) && dto.googleMapsUrl) {
      const parsed = parseCoordinatesFromInput(dto.googleMapsUrl);
      if (parsed) {
        latitude = parsed.latitude;
        longitude = parsed.longitude;
      }
    }

    if (latitude === undefined || longitude === undefined || !isValidCoordinates(latitude, longitude)) {
      throw new BadRequestException(
        'Valid latitude and longitude are required. You can enter coordinates directly or paste a Google Maps location URL.',
      );
    }

    // 2. Validate category & state
    const [category, state] = await Promise.all([
      this.prisma.category.findUnique({ where: { id: dto.categoryId } }),
      this.prisma.state.findUnique({ where: { id: dto.stateId } }),
    ]);
    if (!category || !category.isActive) {
      throw new BadRequestException('Selected food category does not exist.');
    }
    if (!state) {
      throw new BadRequestException('Selected state does not exist.');
    }

    // 3. Resolve or create district & city
    const districtId = await this.resolveDistrict(state.id, dto.districtId, dto.districtName);
    const cityId = await this.resolveCity(state.id, districtId, dto.cityId, dto.cityName, latitude, longitude);

    // 4. Optional organisation
    let organisationId: string | null = null;
    if (dto.organisationName?.trim()) {
      const orgName = dto.organisationName.trim();
      const orgSlug = makeSimpleSlug(orgName);
      const org = await this.prisma.organisation.upsert({
        where: { slug: orgSlug },
        update: {},
        create: {
          name: orgName,
          slug: orgSlug,
          members: { create: { userId: user.id, memberRole: 'OWNER' } },
        },
      });
      organisationId = org.id;
    }

    // 5. Anti-spam & duplicate detection (same title in city or very close location in same category)
    const duplicates = await this.detectPossibleDuplicates({
      title: dto.title,
      cityId,
      categoryId: category.id,
      latitude,
      longitude,
    });

    // Basic anti-spam: check if user submitted too many listings in the last hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentByUser = await this.prisma.listing.count({
      where: { createdById: user.id, createdAt: { gte: oneHourAgo } },
    });
    if (recentByUser >= 10 && user.role !== RoleName.ADMIN) {
      throw new BadRequestException('Submission rate limit reached. Please try again later.');
    }

    // Eligible submissions publish immediately as PUBLISHED_UNVERIFIED (flagged PENDING if likely duplicate)
    const initialStatus =
      duplicates.length > 0 ? ListingStatus.PENDING : ListingStatus.PUBLISHED_UNVERIFIED;

    const scheduleFrequency =
      dto.listingType === ListingType.ONE_TIME
        ? ScheduleFrequency.ONE_TIME
        : dto.schedule.frequency;

    const created = await this.prisma.$transaction(async (tx) => {
      const location = await tx.listingLocation.create({
        data: {
          organisationId,
          stateId: state.id,
          districtId,
          cityId,
          locality: dto.locality.trim(),
          address: dto.address.trim(),
          pinCode: dto.pinCode?.trim() || null,
          latitude,
          longitude,
        },
      });

      const tokenSystemEnabled = Boolean(dto.tokenSystemEnabled);
      const totalTokens = tokenSystemEnabled ? dto.totalTokens ?? null : null;
      if (tokenSystemEnabled && (!totalTokens || totalTokens < 1)) {
        throw new BadRequestException(
          'Please enter the number of available tokens (between 1 and 5000).',
        );
      }

      const listing = await tx.listing.create({
        data: {
          slug: makeUniqueSlug(`${dto.title} ${dto.locality}`),
          title: dto.title.trim(),
          description: dto.description?.trim() || null,
          instructions: dto.instructions?.trim() || null,
          languageCode: dto.languageCode || 'en',
          categoryId: category.id,
          locationId: location.id,
          organisationId,
          createdById: user.id,
          listingType: dto.listingType,
          status: initialStatus,
          contactPhone: dto.contactPhone?.trim() || null,
          showContactPhone: Boolean(dto.showContactPhone && dto.contactPhone?.trim()),
          website: dto.website?.trim() || null,
          tokenSystemEnabled,
          totalTokens,
          lastConfirmedAt: new Date(),
          duplicateOfId: duplicates[0]?.id || null,
          schedules: {
            create: {
              frequency: scheduleFrequency,
              daysOfWeek: dto.schedule.daysOfWeek || [],
              startDate: new Date(dto.schedule.startDate),
              endDate: dto.schedule.endDate ? new Date(dto.schedule.endDate) : null,
              startTime: dto.schedule.startTime,
              endTime: dto.schedule.endTime,
              timezone: INDIA_TZ,
              label: dto.schedule.label?.trim() || null,
            },
          },
          confirmations: {
            create: {
              confirmedById: user.id,
              source: 'contributor',
              note: 'Initial submission',
            },
          },
        },
        include: LISTING_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'LISTING_CREATED',
          entityType: 'listing',
          entityId: listing.id,
          metadata: { status: initialStatus, possibleDuplicates: duplicates.length },
        },
      });

      return listing;
    });

    return {
      listing: this.serializePublicListing(created),
      possibleDuplicates: duplicates,
      message:
        initialStatus === ListingStatus.PENDING
          ? 'Your listing was saved and queued for review because a similar listing already exists nearby.'
          : 'Your listing is now publicly visible as Published (Unverified). Administrators may verify it after review.',
    };
  }

  async update(id: string, dto: UpdateListingDto, user: AuthenticatedUser) {
    const existing = await this.prisma.listing.findUnique({
      where: { id },
      include: { location: true, schedules: { where: { isActive: true } } },
    });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }
    this.assertOwnerOrAdmin(existing.createdById, user);

    if (
      (dto.latitude !== undefined || dto.longitude !== undefined) &&
      !isValidCoordinates(
        dto.latitude ?? existing.location.latitude,
        dto.longitude ?? existing.location.longitude,
      )
    ) {
      throw new BadRequestException('Invalid coordinates.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (
        dto.locality !== undefined ||
        dto.address !== undefined ||
        dto.pinCode !== undefined ||
        dto.latitude !== undefined ||
        dto.longitude !== undefined
      ) {
        await tx.listingLocation.update({
          where: { id: existing.locationId },
          data: {
            ...(dto.locality !== undefined ? { locality: dto.locality.trim() } : {}),
            ...(dto.address !== undefined ? { address: dto.address.trim() } : {}),
            ...(dto.pinCode !== undefined ? { pinCode: dto.pinCode?.trim() || null } : {}),
            ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
            ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
          },
        });
      }

      if (dto.schedule) {
        const primarySchedule = existing.schedules[0];
        if (primarySchedule) {
          await tx.listingSchedule.update({
            where: { id: primarySchedule.id },
            data: {
              frequency: dto.schedule.frequency,
              daysOfWeek: dto.schedule.daysOfWeek ?? primarySchedule.daysOfWeek,
              startDate: new Date(dto.schedule.startDate),
              endDate: dto.schedule.endDate ? new Date(dto.schedule.endDate) : null,
              startTime: dto.schedule.startTime,
              endTime: dto.schedule.endTime,
              label: dto.schedule.label?.trim() || null,
            },
          });
        }
      }

      const listing = await tx.listing.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.description !== undefined ? { description: dto.description?.trim() || null } : {}),
          ...(dto.instructions !== undefined ? { instructions: dto.instructions?.trim() || null } : {}),
          ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
          ...(dto.listingType !== undefined ? { listingType: dto.listingType } : {}),
          ...(dto.contactPhone !== undefined ? { contactPhone: dto.contactPhone?.trim() || null } : {}),
          ...(dto.showContactPhone !== undefined ? { showContactPhone: dto.showContactPhone } : {}),
          ...(dto.website !== undefined ? { website: dto.website?.trim() || null } : {}),
          ...(dto.tokenSystemEnabled !== undefined
            ? {
                tokenSystemEnabled: dto.tokenSystemEnabled,
                totalTokens: dto.tokenSystemEnabled
                  ? dto.totalTokens ?? existing.totalTokens
                  : null,
              }
            : dto.totalTokens !== undefined
              ? { totalTokens: dto.totalTokens }
              : {}),
        },
        include: LISTING_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'LISTING_UPDATED',
          entityType: 'listing',
          entityId: id,
        },
      });

      return listing;
    });

    return { listing: this.serializePublicListing(updated) };
  }

  async softDelete(id: string, user: AuthenticatedUser) {
    const existing = await this.prisma.listing.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }
    this.assertOwnerOrAdmin(existing.createdById, user);

    await this.prisma.$transaction([
      this.prisma.listing.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
      this.prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: 'LISTING_DELETED',
          entityType: 'listing',
          entityId: id,
        },
      }),
    ]);
    return { success: true };
  }

  async confirmListing(id: string, user: AuthenticatedUser, note?: string) {
    const existing = await this.prisma.listing.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }
    this.assertOwnerOrAdmin(existing.createdById, user);

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.listingConfirmation.create({
        data: {
          listingId: id,
          confirmedById: user.id,
          source: user.role === RoleName.ADMIN ? 'admin' : 'contributor',
          note: note?.trim() || 'Availability confirmed',
        },
      });
      return tx.listing.update({
        where: { id },
        data: {
          lastConfirmedAt: now,
          needsReconfirmation: false,
        },
        include: LISTING_INCLUDE,
      });
    });

    return { listing: this.serializePublicListing(updated) };
  }

  async markException(id: string, dto: CreateExceptionDto, user: AuthenticatedUser) {
    const existing = await this.prisma.listing.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }
    this.assertOwnerOrAdmin(existing.createdById, user);

    const exception = await this.prisma.listingException.upsert({
      where: {
        listingId_exceptionDate: {
          listingId: id,
          exceptionDate: new Date(dto.exceptionDate),
        },
      },
      update: { type: dto.type, note: dto.note?.trim() || null },
      create: {
        listingId: id,
        exceptionDate: new Date(dto.exceptionDate),
        type: dto.type,
        note: dto.note?.trim() || null,
      },
    });

    if (existing.listingType === ListingType.ONE_TIME && dto.type === 'COMPLETED') {
      await this.prisma.listing.update({
        where: { id },
        data: { status: ListingStatus.EXPIRED },
      });
    }

    return { exception };
  }

  async extendSchedule(id: string, dto: ExtendScheduleDto, user: AuthenticatedUser) {
    const existing = await this.prisma.listing.findUnique({
      where: { id },
      include: { schedules: { where: { isActive: true }, orderBy: { startDate: 'desc' } } },
    });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }
    this.assertOwnerOrAdmin(existing.createdById, user);
    const schedule = existing.schedules[0];
    if (!schedule) {
      throw new BadRequestException('No active schedule found for this listing.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.listingSchedule.update({
        where: { id: schedule.id },
        data: { endDate: new Date(dto.endDate) },
      });
      if (existing.status === ListingStatus.EXPIRED) {
        await tx.listing.update({
          where: { id },
          data: { status: ListingStatus.PUBLISHED_UNVERIFIED, lastConfirmedAt: new Date() },
        });
      }
      return tx.listing.findUniqueOrThrow({ where: { id }, include: LISTING_INCLUDE });
    });

    return { listing: this.serializePublicListing(updated) };
  }

  async detectPossibleDuplicates(input: {
    title: string;
    cityId: string;
    categoryId: string;
    latitude: number;
    longitude: number;
  }) {
    const candidates = await this.prisma.listing.findMany({
      where: {
        deletedAt: null,
        status: { in: [...PUBLIC_STATUSES, ListingStatus.PENDING] },
        categoryId: input.categoryId,
        location: { cityId: input.cityId },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        location: { select: { latitude: true, longitude: true, locality: true } },
      },
      take: 50,
    });

    const normalizedTitle = input.title.trim().toLowerCase();
    return candidates
      .filter((c) => {
        const dist = haversineDistanceKm(
          input.latitude,
          input.longitude,
          c.location.latitude,
          c.location.longitude,
        );
        const sameTitle = c.title.trim().toLowerCase() === normalizedTitle;
        return sameTitle || dist <= 0.1; // within 100 meters in same category & city
      })
      .map((c) => ({ id: c.id, slug: c.slug, title: c.title, locality: c.location.locality }));
  }

  private getActiveTokenDate(
    listing: { listingType: ListingType; schedules: Array<{ startDate: Date | string }> },
    todayIst?: string,
  ): string {
    if (listing.listingType === ListingType.ONE_TIME && listing.schedules[0]) {
      const sd = listing.schedules[0].startDate;
      return typeof sd === 'string' ? sd.slice(0, 10) : sd.toISOString().slice(0, 10);
    }
    return todayIst || getLocalParts(new Date(), INDIA_TZ).dateStr;
  }

  private async loadIssuedTokenCounts(
    listings: Array<{
      id: string;
      tokenSystemEnabled?: boolean;
      totalTokens?: number | null;
      listingType: ListingType;
      schedules: Array<{ startDate: Date | string }>;
    }>,
  ): Promise<Map<string, number>> {
    const result = new Map<string, number>();
    const tokenListings = listings.filter((l) => l.tokenSystemEnabled && l.totalTokens);
    if (tokenListings.length === 0) return result;

    const todayIst = getLocalParts(new Date(), INDIA_TZ).dateStr;
    const dateByListing = new Map<string, string>();
    const uniqueDates = new Set<string>();
    for (const l of tokenListings) {
      const d = this.getActiveTokenDate(l, todayIst);
      dateByListing.set(l.id, d);
      uniqueDates.add(d);
    }

    const counts = await this.prisma.listingToken.groupBy({
      by: ['listingId', 'tokenDate'],
      where: {
        listingId: { in: tokenListings.map((l) => l.id) },
        tokenDate: { in: Array.from(uniqueDates).map((d) => new Date(`${d}T00:00:00.000Z`)) },
      },
      _count: { id: true },
    });

    for (const c of counts) {
      const dStr = c.tokenDate.toISOString().slice(0, 10);
      if (dateByListing.get(c.listingId) === dStr) {
        result.set(c.listingId, c._count.id);
      }
    }
    return result;
  }

  serializePublicListing(
    listing: ListingWithRelations,
    distanceKm?: number,
    issuedTokenCount = 0,
  ) {
    const availability = computeListingAvailability(
      listing.status,
      listing.schedules,
      listing.exceptions,
      new Date(),
      INDIA_TZ,
    );

    const tokenEnabled = Boolean(listing.tokenSystemEnabled && listing.totalTokens);
    const activeTokenDate = tokenEnabled ? this.getActiveTokenDate(listing) : null;
    const totalTokens = tokenEnabled ? listing.totalTokens! : 0;
    const canClaimNow =
      tokenEnabled &&
      availability.label !== 'EXPIRED' &&
      availability.label !== 'UNAVAILABLE' &&
      availability.label !== 'SCHEDULED' &&
      (listing.listingType === ListingType.ONE_TIME || availability.isAvailableToday) &&
      issuedTokenCount < totalTokens;

    return {
      id: listing.id,
      slug: listing.slug,
      title: listing.title,
      description: listing.description,
      instructions: listing.instructions,
      languageCode: listing.languageCode,
      listingType: listing.listingType,
      status: listing.status,
      isVerified: listing.status === ListingStatus.VERIFIED,
      needsReconfirmation: listing.needsReconfirmation,
      lastConfirmedAt: listing.lastConfirmedAt,
      verifiedAt: listing.verifiedAt,
      updatedAt: listing.updatedAt,
      createdAt: listing.createdAt,
      // Privacy: only expose contactPhone if contributor explicitly opted in
      contactPhone: listing.showContactPhone ? listing.contactPhone : null,
      website: listing.website,
      mapClickCount: listing.mapClickCount,
      viewCount: listing.viewCount,
      tokenSystem: tokenEnabled
        ? {
            enabled: true,
            totalTokens,
            issuedCount: issuedTokenCount,
            remainingTokens: Math.max(0, totalTokens - issuedTokenCount),
            tokenDate: activeTokenDate,
            isExhausted: issuedTokenCount >= totalTokens,
            canClaimNow,
          }
        : { enabled: false },
      category: listing.category,
      organisation: listing.organisation,
      location: {
        locality: listing.location.locality,
        address: listing.location.address,
        pinCode: listing.location.pinCode,
        latitude: listing.location.latitude,
        longitude: listing.location.longitude,
        state: listing.location.state,
        district: listing.location.district,
        city: listing.location.city,
        googleMapsUrl: buildGoogleMapsUrl(
          listing.location.latitude,
          listing.location.longitude,
        ),
      },
      schedules: listing.schedules.map((s) => ({
        id: s.id,
        frequency: s.frequency,
        daysOfWeek: s.daysOfWeek,
        startDate: s.startDate.toISOString().slice(0, 10),
        endDate: s.endDate ? s.endDate.toISOString().slice(0, 10) : null,
        startTime: s.startTime,
        endTime: s.endTime,
        timezone: s.timezone,
        label: s.label,
      })),
      images: listing.images,
      availability,
      ...(distanceKm !== undefined ? { distanceKm } : {}),
    };
  }

  private assertOwnerOrAdmin(ownerId: string, user: AuthenticatedUser) {
    if (user.role !== RoleName.ADMIN && ownerId !== user.id) {
      throw new ForbiddenException('You can only modify your own listings.');
    }
  }

  private async resolveDistrict(
    stateId: string,
    districtId?: string,
    districtName?: string,
  ): Promise<string> {
    if (districtId) {
      const existing = await this.prisma.district.findFirst({
        where: { id: districtId, stateId },
      });
      if (!existing) throw new BadRequestException('Selected district does not belong to this state.');
      return existing.id;
    }
    if (!districtName?.trim()) {
      throw new BadRequestException('Please select a district or provide a district name.');
    }
    const name = districtName.trim();
    const state = await this.prisma.state.findUniqueOrThrow({ where: { id: stateId } });
    const slug = makeSimpleSlug(`${name}-${state.code}`);
    const district = await this.prisma.district.upsert({
      where: { slug },
      update: {},
      create: { stateId, name, slug },
    });
    return district.id;
  }

  private async resolveCity(
    stateId: string,
    districtId: string,
    cityId: string | undefined,
    cityName: string | undefined,
    latitude: number,
    longitude: number,
  ): Promise<string> {
    if (cityId) {
      const existing = await this.prisma.city.findFirst({
        where: { id: cityId, stateId },
      });
      if (!existing) throw new BadRequestException('Selected city does not belong to this state.');
      return existing.id;
    }
    if (!cityName?.trim()) {
      throw new BadRequestException('Please select a city or provide a city name.');
    }
    const name = cityName.trim();
    const existingByName = await this.prisma.city.findFirst({
      where: { districtId, name: { equals: name, mode: 'insensitive' } },
    });
    if (existingByName) return existingByName.id;

    const slug = makeSimpleSlug(`${name}-${districtId.slice(0, 4)}`);
    const city = await this.prisma.city.create({
      data: { stateId, districtId, name, slug, latitude, longitude },
    });
    return city.id;
  }

  private isUuid(val: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
  }
}
