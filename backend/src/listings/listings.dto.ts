import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ExceptionType,
  ListingType,
  ScheduleFrequency,
} from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class ScheduleInputDto {
  @ApiProperty({ enum: ScheduleFrequency })
  @IsEnum(ScheduleFrequency)
  frequency: ScheduleFrequency;

  @ApiPropertyOptional({ example: [1, 3, 5], description: '0=Sun .. 6=Sat' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  daysOfWeek?: number[];

  @ApiProperty({ example: '2026-12-28' })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({ example: '2027-06-30' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ example: '12:00' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'startTime must be HH:mm format' })
  startTime: string;

  @ApiProperty({ example: '14:30' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'endTime must be HH:mm format' })
  endTime: string;

  @ApiPropertyOptional({ example: 'Lunch Annadanam' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;
}

export class CreateListingDto {
  @ApiProperty({ example: 'Temple Daily Noon Annadanam' })
  @IsString()
  @MinLength(4)
  @MaxLength(120)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(800)
  instructions?: string;

  @ApiPropertyOptional({ example: 'en' })
  @IsOptional()
  @IsString()
  @IsIn(['en', 'hi', 'ml', 'ta', 'kn', 'te', 'bn', 'mr', 'gu', 'pa', 'or'])
  languageCode?: string;

  @ApiProperty()
  @IsString()
  categoryId: string;

  @ApiProperty({ enum: ListingType })
  @IsEnum(ListingType)
  listingType: ListingType;

  @ApiProperty()
  @IsString()
  stateId: string;

  @ApiPropertyOptional({ description: 'Existing districtId or provide districtName' })
  @IsOptional()
  @IsString()
  districtId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  districtName?: string;

  @ApiPropertyOptional({ description: 'Existing cityId or provide cityName' })
  @IsOptional()
  @IsString()
  cityId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  cityName?: string;

  @ApiProperty({ example: 'MG Road' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  locality: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(300)
  address: string;

  @ApiPropertyOptional({ example: '682016' })
  @IsOptional()
  @Matches(/^[1-9]\d{5}$/, { message: 'PIN code must be a valid 6-digit Indian PIN code' })
  pinCode?: string;

  @ApiPropertyOptional({ example: 9.9312 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ example: 76.2673 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({ description: 'Optional Google Maps URL to extract coordinates from' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  googleMapsUrl?: string;

  @ApiPropertyOptional({ example: 'Sri Seva Trust' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  organisationName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  contactPhone?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  showContactPhone?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(300)
  website?: string;

  @ApiPropertyOptional({ default: false, description: 'Enable limited-meal token system' })
  @IsOptional()
  @IsBoolean()
  tokenSystemEnabled?: boolean;

  @ApiPropertyOptional({ example: 50, description: 'Total tokens available per day/event (1-5000)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5000)
  totalTokens?: number;

  @ApiProperty({ type: ScheduleInputDto })
  @ValidateNested()
  @Type(() => ScheduleInputDto)
  schedule: ScheduleInputDto;
}

export class UpdateListingDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(120)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(800)
  instructions?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ enum: ListingType })
  @IsOptional()
  @IsEnum(ListingType)
  listingType?: ListingType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  locality?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Matches(/^[1-9]\d{5}$/, { message: 'PIN code must be a valid 6-digit Indian PIN code' })
  pinCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  contactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  showContactPhone?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  tokenSystemEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5000)
  totalTokens?: number;

  @ApiPropertyOptional({ type: ScheduleInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ScheduleInputDto)
  schedule?: ScheduleInputDto;
}

export class CreateExceptionDto {
  @ApiProperty({ example: '2026-12-28' })
  @IsDateString()
  exceptionDate: string;

  @ApiProperty({ enum: ExceptionType })
  @IsEnum(ExceptionType)
  type: ExceptionType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}

export class ExtendScheduleDto {
  @ApiProperty({ example: '2027-12-31' })
  @IsDateString()
  endDate: string;
}

export class SearchListingsQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  q?: string;

  @IsOptional()
  @IsString()
  state?: string; // slug or id

  @IsOptional()
  @IsString()
  district?: string; // slug or id

  @IsOptional()
  @IsString()
  city?: string; // slug or id

  @IsOptional()
  @IsString()
  @MaxLength(120)
  locality?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  pinCode?: string;

  @IsOptional()
  @IsString()
  category?: string; // slug or id

  @IsOptional()
  @IsEnum(ListingType)
  type?: ListingType;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  time?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  today?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  daily?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  verifiedOnly?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  @Max(200)
  radiusKm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 12;

  @IsOptional()
  @IsIn(['recent', 'updated', 'distance'])
  sort?: 'recent' | 'updated' | 'distance';
}
