import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RoleName } from '@prisma/client';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { Response } from 'express';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { join, basename } from 'path';
import sharp from 'sharp';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/auth.decorators';
import { JwtAuthGuard } from '../common/guards/auth.guards';
import { PrismaService } from '../database/prisma.service';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

@ApiTags('Uploads')
@Controller('uploads')
export class UploadsController {
  private s3Client: S3Client | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    if (this.config.get<string>('app.uploadDriver') === 's3') {
      const endpoint = this.config.get<string>('app.s3Endpoint');
      const accessKeyId = this.config.get<string>('app.s3AccessKeyId');
      const secretAccessKey = this.config.get<string>('app.s3SecretAccessKey');
      if (endpoint && accessKeyId && secretAccessKey) {
        this.s3Client = new S3Client({
          region: this.config.get<string>('app.s3Region') || 'auto',
          endpoint,
          credentials: { accessKeyId, secretAccessKey },
        });
      }
    }
  }

  @Post('listings/:listingId/image')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 4 * 1024 * 1024 },
    }),
  )
  @ApiOperation({ summary: 'Upload an optional compressed WebP photograph for a listing' })
  async uploadListingImage(
    @Param('listingId') listingId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file) {
      throw new BadRequestException('Please select an image file to upload.');
    }
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException('Only JPEG, PNG, WebP, or AVIF images are allowed.');
    }
    const maxBytes = (this.config.get<number>('app.uploadMaxSizeMb') || 2) * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new BadRequestException(`Image must be smaller than ${Math.round(maxBytes / 1024 / 1024)} MB.`);
    }

    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
      include: { _count: { select: { images: true } } },
    });
    if (!listing || listing.deletedAt) {
      throw new NotFoundException('Listing not found.');
    }
    if (user.role !== RoleName.ADMIN && listing.createdById !== user.id) {
      throw new ForbiddenException('You can only upload images to your own listings.');
    }
    if (listing._count.images >= 3) {
      throw new BadRequestException('A maximum of 3 photographs is allowed per listing.');
    }

    // Re-encode & strip EXIF metadata via sharp for privacy, safety, and minimal bandwidth
    let optimizedBuffer: Buffer;
    let width = 0;
    let height = 0;
    try {
      const processed = await sharp(file.buffer)
        .rotate()
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer({ resolveWithObject: true });
      optimizedBuffer = processed.data;
      width = processed.info.width;
      height = processed.info.height;
    } catch {
      throw new BadRequestException('Invalid or corrupted image file.');
    }

    const filename = `${randomUUID()}.webp`;
    const storageKey = `listings/${filename}`;
    let publicUrl = '';

    if (this.s3Client && this.config.get<string>('app.s3Bucket')) {
      const bucket = this.config.get<string>('app.s3Bucket')!;
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: storageKey,
          Body: optimizedBuffer,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
      const s3Base = (this.config.get<string>('app.s3PublicUrl') || '').replace(/\/+$/, '');
      publicUrl = `${s3Base}/${storageKey}`;
    } else {
      const dir = this.config.get<string>('app.uploadLocalDir') || './uploads';
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, filename), optimizedBuffer);
      const base = (this.config.get<string>('app.uploadPublicBaseUrl') || '/api/v1/uploads').replace(/\/+$/, '');
      publicUrl = `${base}/${filename}`;
    }

    const record = await this.prisma.listingImage.create({
      data: {
        listingId,
        storageKey: this.s3Client ? storageKey : filename,
        url: publicUrl,
        altText: listing.title,
        mimeType: 'image/webp',
        sizeBytes: optimizedBuffer.length,
        width,
        height,
      },
      select: { id: true, url: true, altText: true, width: true, height: true },
    });

    return { image: record };
  }

  @Get(':filename')
  @ApiOperation({ summary: 'Serve a locally stored optimised WebP image' })
  async serveLocal(@Param('filename') filename: string, @Res() res: Response) {
    const safeName = basename(filename);
    if (!/^[a-f0-9-]+\.webp$/i.test(safeName)) {
      throw new NotFoundException('File not found.');
    }
    const dir = this.config.get<string>('app.uploadLocalDir') || './uploads';
    try {
      const data = await readFile(join(dir, safeName));
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(data);
    } catch {
      throw new NotFoundException('File not found.');
    }
  }
}
