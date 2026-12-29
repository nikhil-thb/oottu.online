import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../common/guards/auth.guards';
import { parseCoordinatesFromInput } from '../common/utils/maps.util';
import {
  CreateExceptionDto,
  CreateListingDto,
  ExtendScheduleDto,
  SearchListingsQueryDto,
  UpdateListingDto,
} from './listings.dto';
import { ListingsService } from './listings.service';

@ApiTags('Listings')
@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=30, stale-while-revalidate=60')
  @ApiOperation({ summary: 'Search and filter public free food listings with pagination' })
  search(@Query() query: SearchListingsQueryDto) {
    return this.listingsService.searchPublic(query);
  }

  @Get('homepage')
  @Header('Cache-Control', 'public, max-age=60, stale-while-revalidate=120')
  @ApiOperation({ summary: 'Get aggregated homepage sections (today, daily, recent, cities, states)' })
  homepage() {
    return this.listingsService.getHomepageData();
  }

  @Get('sitemap-data')
  @Header('Cache-Control', 'public, max-age=300')
  @ApiOperation({ summary: 'Get indexable URLs (only states/cities/listings with real active content)' })
  sitemapData() {
    return this.listingsService.getSitemapEntries();
  }

  @Get('parse-maps-url')
  @ApiOperation({ summary: 'Extract latitude and longitude from a pasted Google Maps URL' })
  parseMapsUrl(@Query('url') url: string) {
    const coords = parseCoordinatesFromInput(url || '');
    return coords ? { ok: true, ...coords } : { ok: false, message: 'Could not extract coordinates from input.' };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List listings submitted by the authenticated contributor' })
  mine(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.listingsService.findMine(
      user.id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get(':slug')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get full public listing details by slug' })
  getBySlug(
    @Param('slug') slug: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    return this.listingsService.getBySlug(slug, user);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit a new free food distribution listing' })
  create(
    @Body() dto: CreateListingDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.listingsService.create(dto, user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update own listing (or any listing as admin)' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateListingDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.listingsService.update(id, dto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete own listing (or any listing as admin)' })
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.listingsService.softDelete(id, user);
  }

  @Post(':id/confirm')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reconfirm that a listing is still actively operating' })
  confirm(
    @Param('id') id: string,
    @Body('note') note: string | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.listingsService.confirmListing(id, user, note);
  }

  @Post(':id/exceptions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark a specific date as completed/cancelled/extra' })
  markException(
    @Param('id') id: string,
    @Body() dto: CreateExceptionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.listingsService.markException(id, dto, user);
  }

  @Post(':id/extend')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Extend end date of a recurring schedule' })
  extend(
    @Param('id') id: string,
    @Body() dto: ExtendScheduleDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.listingsService.extendSchedule(id, dto, user);
  }

  @Post(':id/token')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Claim a meal token for a limited-food listing (public, concurrency-safe)' })
  claimToken(@Param('id') id: string) {
    return this.listingsService.issueToken(id);
  }

  @Post(':id/map-click')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @ApiOperation({ summary: 'Increment anonymous Google Maps navigation click metric' })
  mapClick(@Param('id') id: string) {
    return this.listingsService.recordMapClick(id);
  }
}
