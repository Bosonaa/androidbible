import { fetchLocations, createLocation, updateLocation, deleteLocation } from './api';
import { openModal } from './modal';
import { Location } from './types';

/// <reference types="@types/google.maps" />

const CATEGORY_COLORS: Record<string, string> = {
  general: '#4285F4',
  restaurant: '#EA4335',
  landmark: '#FBBC05',
  hotel: '#34A853',
  park: '#0F9D58',
  shop: '#FF6D00',
  hospital: '#E91E63',
  school: '#9C27B0',
  transport: '#00BCD4',
  other: '#607D8B',
};

let map: google.maps.Map;
const markerMap = new Map<number, google.maps.Marker>();
let pendingMarker: google.maps.Marker | null = null;

async function initMap(): Promise<void> {
  map = new google.maps.Map(document.getElementById('map') as HTMLElement, {
    center: { lat: -6.2, lng: 106.816 }, // Default: Jakarta, Indonesia
    zoom: 12,
    mapTypeControl: true,
    streetViewControl: true,
    fullscreenControl: true,
  });

  map.addListener('click', (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    handleMapClick(e.latLng.lat(), e.latLng.lng());
  });

  await loadAllMarkers();
}

async function loadAllMarkers(): Promise<void> {
  try {
    const locations = await fetchLocations();
    locations.forEach(addMarkerToMap);
    updateLocationCount(locations.length);
  } catch (err) {
    showToast('Failed to load locations', 'error');
  }
}

function addMarkerToMap(location: Location): google.maps.Marker {
  const color = CATEGORY_COLORS[location.category] ?? CATEGORY_COLORS.general;

  const marker = new google.maps.Marker({
    position: { lat: location.latitude, lng: location.longitude },
    map,
    title: location.title,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 10,
      fillColor: color,
      fillOpacity: 0.9,
      strokeColor: '#ffffff',
      strokeWeight: 2,
    },
    animation: google.maps.Animation.DROP,
  });

  marker.addListener('click', () => handleMarkerClick(location, marker));
  markerMap.set(location.id, marker);
  return marker;
}

async function handleMapClick(lat: number, lng: number): Promise<void> {
  // Show a temporary marker while user fills out the form
  if (pendingMarker) pendingMarker.setMap(null);
  pendingMarker = new google.maps.Marker({
    position: { lat, lng },
    map,
    icon: {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 10,
      fillColor: '#aaaaaa',
      fillOpacity: 0.6,
      strokeColor: '#333333',
      strokeWeight: 2,
    },
    animation: google.maps.Animation.BOUNCE,
  });

  const result = await openModal('create', { lat, lng });

  pendingMarker.setMap(null);
  pendingMarker = null;

  if (result.action === 'save' && result.data) {
    try {
      const created = await createLocation(result.data);
      addMarkerToMap(created);
      updateLocationCount(markerMap.size);
      showToast(`"${created.title}" added successfully!`, 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save location', 'error');
    }
  }
}

async function handleMarkerClick(location: Location, marker: google.maps.Marker): Promise<void> {
  const result = await openModal('view', { lat: location.latitude, lng: location.longitude }, location);

  if (result.action === 'delete') {
    try {
      await deleteLocation(location.id);
      marker.setMap(null);
      markerMap.delete(location.id);
      updateLocationCount(markerMap.size);
      showToast(`"${location.title}" deleted.`, 'success');
    } catch {
      showToast('Failed to delete location', 'error');
    }
  } else if (result.action === 'save' && result.data) {
    try {
      const updated = await updateLocation(location.id, result.data);
      marker.setMap(null);
      markerMap.delete(location.id);
      addMarkerToMap(updated);
      showToast(`"${updated.title}" updated.`, 'success');
    } catch {
      showToast('Failed to update location', 'error');
    }
  }
}

function updateLocationCount(count: number): void {
  const el = document.getElementById('location-count');
  if (el) el.textContent = `${count} location${count !== 1 ? 's' : ''}`;
}

function showToast(message: string, type: 'success' | 'error' = 'success'): void {
  const container = document.getElementById('toast-container')!;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => toast.classList.add('visible'));

  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Expose initMap globally for the Google Maps callback
(window as unknown as Record<string, unknown>)['initMap'] = initMap;
