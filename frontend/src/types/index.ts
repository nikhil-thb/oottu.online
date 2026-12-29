export type RoleName = 'CONTRIBUTOR' | 'ADMIN';

export type ListingStatus =
  | 'PENDING'
  | 'PUBLISHED_UNVERIFIED'
  | 'VERIFIED'
  | 'EXPIRED'
  | 'REJECTED'
  | 'SUSPENDED';

export type ListingType = 'ONE_TIME' | 'RECURRING';
export type ScheduleFrequency = 'ONE_TIME' | 'DAILY' | 'WEEKDAYS' | 'WEEKLY' | 'CUSTOM';

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  preferredLang: string;
  createdAt?: string;
  listingCount?: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  displayOrder: number;
  listingCount?: number;
}

export interface StateItem {
  id: string;
  code: string;
  name: string;
  slug: string;
  isUT: boolean;
  districtCount?: number;
  cityCount?: number;
  listingCount?: number;
}

export interface CityItem {
  id: string;
  name: string;
  slug: string;
  latitude?: number | null;
  longitude?: number | null;
  isPopular?: boolean;
  isCommunityAdded?: boolean;
  listingCount?: number;
  state?: { id?: string; name: string; slug: string } | null;
  district?: { id?: string; name: string; slug: string } | null;
}

export interface DistrictItem {
  id: string;
  name: string;
  slug: string;
  stateId: string;
  state?: { id?: string; name: string; slug: string };
}

export interface ListingSchedule {
  id: string;
  frequency: ScheduleFrequency;
  daysOfWeek: number[];
  startDate: string;
  endDate: string | null;
  startTime: string;
  endTime: string;
  timezone: string;
  label?: string | null;
}

export interface TokenSystemInfo {
  enabled: boolean;
  totalTokens?: number;
  issuedCount?: number;
  remainingTokens?: number;
  tokenDate?: string | null;
  isExhausted?: boolean;
  canClaimNow?: boolean;
}

export interface IssuedToken {
  id: string;
  tokenNumber: number;
  tokenCode: string;
  totalTokens: number;
  remainingTokens: number;
  tokenDate: string;
  issuedAt: string;
  listingTitle: string;
  categoryName: string;
  locality: string;
  cityName: string;
  address: string;
  startTime: string;
  endTime: string;
}

export interface ListingItem {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  instructions?: string | null;
  languageCode: string;
  listingType: ListingType;
  status: ListingStatus;
  isVerified: boolean;
  needsReconfirmation: boolean;
  lastConfirmedAt?: string | null;
  verifiedAt?: string | null;
  updatedAt: string;
  createdAt: string;
  contactPhone?: string | null;
  website?: string | null;
  mapClickCount?: number;
  viewCount?: number;
  tokenSystem?: TokenSystemInfo;
  moderationReason?: string | null;
  verificationNotes?: string | null;
  distanceKm?: number;
  canEdit?: boolean;
  category: { id: string; slug: string; name: string };
  organisation?: { id: string; name: string; slug: string; isVerified: boolean } | null;
  location: {
    locality: string;
    address: string;
    pinCode?: string | null;
    latitude: number;
    longitude: number;
    state: { id: string; name: string; slug: string; code: string };
    district: { id: string; name: string; slug: string };
    city: { id: string; name: string; slug: string };
    googleMapsUrl: string;
  };
  schedules: ListingSchedule[];
  images: { id: string; url: string; altText?: string | null }[];
  availability: {
    label: 'AVAILABLE_NOW' | 'AVAILABLE_TODAY' | 'UPCOMING' | 'SCHEDULED' | 'EXPIRED' | 'UNAVAILABLE';
    isAvailableToday: boolean;
    isAvailableNow: boolean;
    todayWindow: { startTime: string; endTime: string } | null;
  };
  confirmations?: { id: string; source: string; note?: string | null; createdAt: string }[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface HomepageData {
  dateIst: string;
  activeListingCount: number;
  today: ListingItem[];
  daily: ListingItem[];
  recent: ListingItem[];
  categories: Category[];
  popularCities: CityItem[];
  states: StateItem[];
}
