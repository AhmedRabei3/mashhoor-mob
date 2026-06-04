export type ItemType =
  | "PROPERTY"
  | "NEW_CAR"
  | "USED_CAR"
  | "HOME_FURNITURE"
  | "MEDICAL_DEVICE"
  | "OTHER";

export type ItemLocation = {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  country?: string;
} | null;

export type ItemImage = { url: string };

export type ListingItem = {
  id: string;
  type: ItemType;
  category?: { id?: string; name?: string; type?: ItemType } | null;
  location?: ItemLocation;
  images?: ItemImage[];
  reviewsCount?: number;
  averageRating?: number | null;
  createdAt?: string | null;
  isFeatured?: boolean;
  title?: string;
  name?: string;
  brand?: string | null;
  model?: string | null;
  year?: number;
  price?: number;
  sellOrRent?: string;
  rentType?: string | null;
  status?: string;
  description?: string | null;
  // Property-specific
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  floor?: number;
  furnished?: boolean;
  // Car-specific
  color?: string | null;
  fuelType?: string | null;
  gearType?: string | null;
  mileage?: number;
};

export type ItemSearchResponse = {
  success: true;
  page: number;
  limit: number;
  totalCount: number;
  items: ListingItem[];
};

export type ItemSearchQuery = {
  q?: string;
  type?: ItemType | null;
  city?: string;
  catName?: string;
  action?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
};
