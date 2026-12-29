import { Controller, Get, Header } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListingStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
  @ApiOperation({ summary: 'List active food distribution categories with published counts' })
  async listActive() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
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
    });

    return categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      displayOrder: c.displayOrder,
      listingCount: c._count.listings,
    }));
  }
}
