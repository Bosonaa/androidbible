import { Location, CreateLocationInput } from './types';

const BASE_URL = '/api/locations';

export async function fetchLocations(): Promise<Location[]> {
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error('Failed to fetch locations');
  return res.json();
}

export async function createLocation(input: CreateLocationInput): Promise<Location> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create location');
  }
  return res.json();
}

export async function updateLocation(id: number, input: Partial<CreateLocationInput>): Promise<Location> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to update location');
  }
  return res.json();
}

export async function deleteLocation(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete location');
}
