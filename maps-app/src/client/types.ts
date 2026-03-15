export interface LocationAttribute {
  id: number;
  location_id: number;
  key: string;
  value: string | null;
}

export interface Location {
  id: number;
  title: string;
  description: string | null;
  category: string;
  latitude: number;
  longitude: number;
  address: string | null;
  created_at: string;
  updated_at: string;
  attributes: LocationAttribute[];
}

export interface CreateLocationInput {
  title: string;
  description?: string;
  category?: string;
  latitude: number;
  longitude: number;
  address?: string;
  attributes?: Array<{ key: string; value: string }>;
}

export const CATEGORIES = [
  'general',
  'restaurant',
  'landmark',
  'hotel',
  'park',
  'shop',
  'hospital',
  'school',
  'transport',
  'other',
] as const;

export type Category = typeof CATEGORIES[number];
