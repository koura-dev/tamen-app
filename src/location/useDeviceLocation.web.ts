import { useCallback, useEffect, useState } from 'react';

export type GeoCoordinates = {
  latitude: number;
  longitude: number;
};

export type LocationPermissionState = 'loading' | 'granted' | 'denied' | 'error';

export const CACHED_LOCATION_KEY = 'cached_location';

function isCoordinates(value: unknown): value is GeoCoordinates {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.latitude === 'number' &&
    typeof candidate.longitude === 'number' &&
    Number.isFinite(candidate.latitude) &&
    Number.isFinite(candidate.longitude) &&
    candidate.latitude >= -90 &&
    candidate.latitude <= 90 &&
    candidate.longitude >= -180 &&
    candidate.longitude <= 180
  );
}

function getStoredLocation(): GeoCoordinates | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(CACHED_LOCATION_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (isCoordinates(parsed)) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function setStoredLocation(coords: GeoCoordinates): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CACHED_LOCATION_KEY, JSON.stringify(coords));
  } catch {
    // ignore
  }
}

export function useDeviceLocation() {
  const [coordinates, setCoordinates] = useState<GeoCoordinates | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [permission, setPermission] = useState<LocationPermissionState>('loading');
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Try to get cached location first
      const cached = getStoredLocation();
      if (cached) {
        setCoordinates(cached);
      }

      // Check if geolocation is available
      if (!navigator.geolocation) {
        setPermission('error');
        return;
      }

      // Request permission and get current position
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const currentCoordinates = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCoordinates(currentCoordinates);
          setStoredLocation(currentCoordinates);
          setPermission('granted');
          
          // Try to get city name via reverse geocoding (using a free API)
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${currentCoordinates.latitude}&lon=${currentCoordinates.longitude}&accept-language=ar`)
            .then(res => res.json())
            .then(data => {
              const name = data.address?.city || data.address?.town || data.address?.village || data.address?.county || data.address?.state;
              if (name) setLocationName(name);
            })
            .catch(() => {
              // Ignore geocoding errors
            });
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setPermission('denied');
          } else {
            setPermission('error');
          }
          // If we have cached coordinates, keep them
          if (!cached) {
            setCoordinates(null);
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    } catch (error) {
      console.error('Unable to load location settings.', error);
      setPermission('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!navigator.geolocation) {
      setPermission('error');
      return;
    }
    // Trigger permission prompt by trying to get position
    await refresh();
  }, [refresh]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!coordinates) {
      setLocationName(null);
      return;
    }

    // Reverse geocode for location name
    let active = true;
    setLocationName(null);
    
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coordinates.latitude}&lon=${coordinates.longitude}&accept-language=ar`)
      .then(res => res.json())
      .then(data => {
        if (active) {
          const name = data.address?.city || data.address?.town || data.address?.village || data.address?.county || data.address?.state;
          setLocationName(name ?? null);
        }
      })
      .catch(() => {
        if (active) setLocationName(null);
      });

    return () => {
      active = false;
    };
  }, [coordinates]);

  return {
    coordinates,
    locationName,
    permission,
    refreshing,
    refresh,
    requestPermission,
  };
}