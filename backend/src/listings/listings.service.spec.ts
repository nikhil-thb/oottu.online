import { ForbiddenException } from '@nestjs/common';
import { ListingStatus, RoleName } from '@prisma/client';
import { ListingsService } from './listings.service';
import { PrismaService } from '../database/prisma.service';

describe('ListingsService authorization & privacy', () => {
  const mockPrisma = {
    listing: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  } as unknown as PrismaService;

  const service = new ListingsService(mockPrisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('prevents a contributor from deleting another contributor listing', async () => {
    (mockPrisma.listing.findUnique as jest.Mock).mockResolvedValue({
      id: 'listing-1',
      createdById: 'owner-user',
      deletedAt: null,
    });

    await expect(
      service.softDelete('listing-1', {
        id: 'other-user',
        email: 'other@example.org',
        name: 'Other',
        role: RoleName.CONTRIBUTOR,
        preferredLang: 'en',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('hides contactPhone unless contributor opted in to show it publicly', () => {
    const base = {
      id: 'l1',
      slug: 'test-listing',
      title: 'Test Kitchen',
      description: null,
      instructions: null,
      languageCode: 'en',
      listingType: 'RECURRING',
      status: ListingStatus.PUBLISHED_UNVERIFIED,
      needsReconfirmation: false,
      lastConfirmedAt: null,
      verifiedAt: null,
      updatedAt: new Date(),
      createdAt: new Date(),
      contactPhone: '+919876543210',
      showContactPhone: false,
      website: null,
      mapClickCount: 0,
      viewCount: 0,
      category: { id: 'c1', slug: 'annadanam', name: 'Annadanam' },
      organisation: null,
      location: {
        locality: 'MG Road',
        address: '123 Main Rd',
        pinCode: '682016',
        latitude: 9.9312,
        longitude: 76.2673,
        state: { id: 's1', name: 'Kerala', slug: 'kerala', code: 'KL' },
        district: { id: 'd1', name: 'Ernakulam', slug: 'ernakulam-kl' },
        city: { id: 'ci1', name: 'Kochi', slug: 'kochi' },
      },
      schedules: [],
      exceptions: [],
      images: [],
    };

    const hidden = service.serializePublicListing(base as never);
    expect(hidden.contactPhone).toBeNull();
    expect(hidden.location.googleMapsUrl).toBe(
      'https://www.google.com/maps/search/?api=1&query=9.9312,76.2673',
    );

    const visible = service.serializePublicListing({ ...base, showContactPhone: true } as never);
    expect(visible.contactPhone).toBe('+919876543210');
  });
});
