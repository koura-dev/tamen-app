import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from '../hooks/useLocation';
import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';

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

export function useDeviceLocation() {
  const [coordinates, setCoordinates] = useState<GeoCoordinates | null>(null);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [permission, setPermission] = useState<LocationPermissionState>('loading');
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    let hasCachedCoordinates = false;
    try {
      const cached = await AsyncStorage.getItem(CACHED_LOCATION_KEY);
      if (cached) {
        try {
          const parsed: unknown = JSON.parse(cached);
          if (isCoordinates(parsed)) {
            setCoordinates(parsed);
            hasCachedCoordinates = true;
          } else {
            await AsyncStorage.removeItem(CACHED_LOCATION_KEY);
          }
        } catch (error: unknown) {
          console.warn('Ignoring invalid cached location data.', error);
          await AsyncStorage.removeItem(CACHED_LOCATION_KEY);
        }
      }

      const status = await Location.getForegroundPermissionsAsync();
      if (status.status !== 'granted') {
        setPermission('denied');
        return;
      }
      setPermission('granted');

      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        const lastCoordinates = {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        };
        setCoordinates(lastCoordinates);
        hasCachedCoordinates = true;
        await AsyncStorage.setItem(CACHED_LOCATION_KEY, JSON.stringify(lastCoordinates));
      }

      try {
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const currentCoordinates = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        };
        setCoordinates(currentCoordinates);
        await AsyncStorage.setItem(CACHED_LOCATION_KEY, JSON.stringify(currentCoordinates));
      } catch (error: unknown) {
        if (!lastKnown && !hasCachedCoordinates) {
          console.error('Unable to get the current location.', error);
          setPermission('error');
        } else {
          console.warn('Using the cached location because a fresh location is unavailable.', error);
        }
      }
    } catch (error: unknown) {
      console.error('Unable to load location settings.', error);
      setPermission('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      const current = await Location.getForegroundPermissionsAsync();
      if (!current.canAskAgain && current.status !== 'granted') {
        await Linking.openSettings();
        return;
      }
      const result =
        current.status === 'granted'
          ? current
          : await Location.requestForegroundPermissionsAsync();
      setPermission(result.status === 'granted' ? 'granted' : 'denied');
      if (result.status === 'granted') {
        await refresh();
      }
    } catch (error: unknown) {
      console.error('Unable to request location permission.', error);
      setPermission('error');
    }
  }, [refresh]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!coordinates) {
      setLocationName(null);
      return;
    }

    let active = true;
    setLocationName(null);
    void Location.reverseGeocodeAsync(coordinates)
      .then((addresses) => {
        const address = addresses[0];
        const name = [
          address?.city,
          address?.district,
          address?.subregion,
          address?.region,
        ].find((candidate) => candidate?.trim());
        if (active) {
          setLocationName(name ?? null);
        }
      })
      .catch((error: unknown) => {
        console.warn('Unable to resolve the current city name.', error);
        if (active) {
          setLocationName(null);
        }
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
