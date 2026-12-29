import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ListingStatus } from '@prisma/client';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { makeSimpleSlug } from '../common/utils/slug.util';
import { PrismaService } from '../database/prisma.service';

const PUBLIC_STATUSES = [ListingStatus.PUBLISHED_UNVERIFIED, ListingStatus.VERIFIED];

export class AddCityDto {
  @ApiProperty({ example: 'Kottayam' })
  @IsString()
  @MinLength(2, { message: 'City name must be at least 2 characters.' })
  @MaxLength(60, { message: 'City name must be 60 characters or fewer.' })
  @Matches(/^[A-Za-z][A-Za-z\s.'-]*$/, {
    message: 'City name can only contain letters, spaces, dots, hyphens, and apostrophes.',
  })
  name: string;
}

function toTitleCase(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

@ApiTags('Locations')
@Controller('locations')
export class LocationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('states')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({ summary: 'List all Indian states and union territories with published listing counts' })
  async listStates() {
    const states = await this.prisma.state.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            districts: true,
            cities: true,
          },
        },
      },
    });

    const listingTotals = await this.prisma.listing.findMany({
      where: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
      select: { location: { select: { stateId: true } } },
    });
    const map = new Map<string, number>();
    for (const row of listingTotals) {
      map.set(row.location.stateId, (map.get(row.location.stateId) || 0) + 1);
    }

    return states.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      slug: s.slug,
      isUT: s.isUT,
      districtCount: s._count.districts,
      cityCount: s._count.cities,
      listingCount: map.get(s.id) || 0,
    }));
  }

  @Get('districts')
  @Header('Cache-Control', 'public, max-age=300')
  @ApiOperation({ summary: 'List districts filtered by stateId or stateSlug' })
  async listDistricts(
    @Query('stateId') stateId?: string,
    @Query('stateSlug') stateSlug?: string,
  ) {
    return this.prisma.district.findMany({
      where: {
        ...(stateId ? { stateId } : {}),
        ...(stateSlug ? { state: { slug: stateSlug } } : {}),
      },
      orderBy: { name: 'asc' },
      include: {
        state: { select: { id: true, name: true, slug: true } },
      },
    });
  }

  @Get('cities')
  @Header('Cache-Control', 'public, max-age=60')
  @ApiOperation({ summary: 'List or autocomplete cities with optional state, district, popular, or query filters' })
  async listCities(
    @Query('stateId') stateId?: string,
    @Query('districtId') districtId?: string,
    @Query('popular') popular?: string,
    @Query('q') q?: string,
  ) {
    const trimmed = q?.trim() || '';

    const cities = await this.prisma.city.findMany({
      where: {
        ...(stateId ? { stateId } : {}),
        ...(districtId ? { districtId } : {}),
        ...(popular === 'true' ? { isPopular: true } : {}),
        ...(trimmed ? { name: { contains: trimmed, mode: 'insensitive' } } : {}),
      },
      orderBy: [{ isPopular: 'desc' }, { name: 'asc' }],
      take: trimmed ? 25 : 250,
      include: {
        state: { select: { id: true, name: true, slug: true } },
        district: { select: { id: true, name: true, slug: true } },
      },
    });

    // Prioritize prefix matches during autocomplete
    const lowerQ = trimmed.toLowerCase();
    const sorted = lowerQ
      ? [...cities]
          .sort((a, b) => {
            const aStarts = a.name.toLowerCase().startsWith(lowerQ) ? 0 : 1;
            const bStarts = b.name.toLowerCase().startsWith(lowerQ) ? 0 : 1;
            if (aStarts !== bStarts) return aStarts - bStarts;
            if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
            return a.name.localeCompare(b.name);
          })
          .slice(0, 10)
      : cities;

    const listingTotals = await this.prisma.listing.findMany({
      where: { deletedAt: null, status: { in: PUBLIC_STATUSES } },
      select: { location: { select: { cityId: true } } },
    });
    const map = new Map<string, number>();
    for (const row of listingTotals) {
      map.set(row.location.cityId, (map.get(row.location.cityId) || 0) + 1);
    }

    return sorted.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      latitude: c.latitude,
      longitude: c.longitude,
      isPopular: c.isPopular,
      isCommunityAdded: c.isCommunityAdded,
      state: c.state,
      district: c.district,
      listingCount: map.get(c.id) || 0,
    }));
  }

  @Post('cities')
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: 'Add a missing city inline from the search dropdown' })
  async addCity(@Body() dto: AddCityDto) {
    const cleanName = toTitleCase(dto.name);
    if (cleanName.length < 2) {
      throw new BadRequestException('Please enter a valid city name.');
    }

    // Check case-insensitive duplicate first
    const existing = await this.prisma.city.findFirst({
      where: { name: { equals: cleanName, mode: 'insensitive' } },
      include: {
        state: { select: { id: true, name: true, slug: true } },
        district: { select: { id: true, name: true, slug: true } },
      },
    });
    if (existing) {
      return { city: existing, created: false };
    }

    const baseSlug = makeSimpleSlug(cleanName);
    if (!baseSlug) {
      throw new BadRequestException('Please enter a valid city name.');
    }

    let slug = baseSlug;
    const slugExists = await this.prisma.city.findUnique({ where: { slug } });
    if (slugExists) {
      slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const city = await this.prisma.city.create({
      data: {
        name: cleanName,
        slug,
        isCommunityAdded: true,
      },
      include: {
        state: { select: { id: true, name: true, slug: true } },
        district: { select: { id: true, name: true, slug: true } },
      },
    });

    return { city, created: true };
  }

  @Get('states/:slug')
  @Header('Cache-Control', 'public, max-age=180')
  @ApiOperation({ summary: 'Get state details by slug with districts and cities' })
  async getState(@Param('slug') slug: string) {
    const state = await this.prisma.state.findUnique({
      where: { slug },
      include: {
        districts: { orderBy: { name: 'asc' } },
        cities: { orderBy: [{ isPopular: 'desc' }, { name: 'asc' }] },
      },
    });
    if (!state) throw new NotFoundException('State not found.');

    const listingCount = await this.prisma.listing.count({
      where: {
        deletedAt: null,
        status: { in: PUBLIC_STATUSES },
        location: { stateId: state.id },
      },
    });

    return { ...state, listingCount };
  }

  @Get('districts/:slug')
  @Header('Cache-Control', 'public, max-age=180')
  @ApiOperation({ summary: 'Get district details by slug' })
  async getDistrict(@Param('slug') slug: string) {
    const district = await this.prisma.district.findUnique({
      where: { slug },
      include: {
        state: true,
        cities: { orderBy: { name: 'asc' } },
      },
    });
    if (!district) throw new NotFoundException('District not found.');

    const listingCount = await this.prisma.listing.count({
      where: {
        deletedAt: null,
        status: { in: PUBLIC_STATUSES },
        location: { districtId: district.id },
      },
    });
    return { ...district, listingCount };
  }

  @Get('cities/:slug')
  @Header('Cache-Control', 'public, max-age=180')
  @ApiOperation({ summary: 'Get city details by slug' })
  async getCity(@Param('slug') slug: string) {
    const city = await this.prisma.city.findUnique({
      where: { slug },
      include: { state: true, district: true },
    });
    if (!city) throw new NotFoundException('City not found.');

    const listingCount = await this.prisma.listing.count({
      where: {
        deletedAt: null,
        status: { in: PUBLIC_STATUSES },
        location: { cityId: city.id },
      },
    });
    return { ...city, listingCount };
  }
}
