import type { LocationGeocodedAddress, LocationGeocodedLocation } from 'expo-location';

type LocationPermissionState = 'granted' | 'denied' | 'undetermined';
type LocationPermissionResponse = { status: LocationPermissionState; canAskAgain: boolean; granted: boolean; expires: Date | null };
type LocationObject = { coords: { latitude: number; longitude: number; altitude: number | null; accuracy: number | null; altitudeAccuracy: number | null; heading: number | null; speed: number | null }; timestamp: number };
type LocationOptions = { accuracy?: 'low' | 'balanced' | 'high' | 'highest' | 'bestForNavigation'; timeInterval?: number; distanceInterval?: number; mayShowUserSettingsDialog?: boolean; };
type LocationSubscription = { remove: () => void };

const watchIdRef = { current: null as number | null };
const headingWatchIdRef = { current: null as number | null };

export const Accuracy = { Low: 'low', Balanced: 'balanced', High: 'high', Highest: 'highest', BestForNavigation: 'bestForNavigation' };

export async function getForegroundPermissionsAsync(): Promise<LocationPermissionResponse> {
  if (typeof window === 'undefined') return { status: 'undetermined', canAskAgain: true, granted: false, expires: null };
  if (!navigator.geolocation) return { status: 'denied', canAskAgain: false, granted: false, expires: null };
  try { const p = await (navigator as any).permissions?.query({ name: 'geolocation' }); if (p) return { status: p.state as LocationPermissionState, canAskAgain: p.state !== 'denied', granted: p.state === 'granted', expires: null }; } catch {}
  return { status: 'undetermined', canAskAgain: true, granted: false, expires: null };
}

export async function requestForegroundPermissionsAsync(): Promise<LocationPermissionResponse> {
  if (typeof window === 'undefined') return { status: 'undetermined', canAskAgain: true, granted: false, expires: null };
  if (!navigator.geolocation) return { status: 'denied', canAskAgain: false, granted: false, expires: null };
  return new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      () => resolve({ status: 'granted', canAskAgain: false, granted: true, expires: null }),
      (e) => resolve(e.code === e.PERMISSION_DENIED ? { status: 'denied', canAskAgain: false, granted: false, expires: null } : { status: 'undetermined', canAskAgain: true, granted: false, expires: null }),
      { timeout: 5000 }
    );
  });
}

export async function getCurrentPositionAsync(options?: LocationOptions): Promise<LocationObject> {
  if (typeof window === 'undefined') throw new Error('Geolocation not available');
  if (!navigator.geolocation) throw new Error('Geolocation not supported');
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ coords: { latitude: p.coords.latitude, longitude: p.coords.longitude, altitude: p.coords.altitude, accuracy: p.coords.accuracy, altitudeAccuracy: p.coords.altitudeAccuracy, heading: p.coords.heading, speed: p.coords.speed }, timestamp: p.timestamp }),
      reject,
      { enableHighAccuracy: options?.accuracy === 'high' || options?.accuracy === 'highest', timeout: options?.timeInterval || 10000, maximumAge: 0 }
    );
  });
}

export async function getLastKnownPositionAsync(): Promise<LocationObject | null> {
  if (typeof window === 'undefined') return null;
  if (!navigator.geolocation) return null;
  try { const c = localStorage.getItem('cached_location'); if (c) { const coords = JSON.parse(c); return { coords: { latitude: coords.latitude, longitude: coords.longitude, altitude: null, accuracy: null, altitudeAccuracy: null, heading: null, speed: null }, timestamp: Date.now() }; } } catch {}
  return null;
}

export function watchPositionAsync(options: LocationOptions, callback: (location: LocationObject) => void): Promise<LocationSubscription> {
  if (typeof window === 'undefined') return Promise.resolve({ remove: () => {} });
  if (!navigator.geolocation) return Promise.resolve({ remove: () => {} });
  const id = navigator.geolocation.watchPosition(
    (p) => callback({ coords: { latitude: p.coords.latitude, longitude: p.coords.longitude, altitude: p.coords.altitude, accuracy: p.coords.accuracy, altitudeAccuracy: p.coords.altitudeAccuracy, heading: p.coords.heading, speed: p.coords.speed }, timestamp: p.timestamp }),
    (e) => console.warn('Geolocation watch error:', e),
    { enableHighAccuracy: options.accuracy === 'high' || options.accuracy === 'highest', timeout: options.timeInterval || 10000, maximumAge: 0 }
  );
  watchIdRef.current = id;
  return Promise.resolve({ remove: () => { if (watchIdRef.current !== null) { navigator.geolocation.clearWatch(watchIdRef.current); watchIdRef.current = null; } } });
}
export async function reverseGeocodeAsync(location: { latitude: number; longitude: number }): Promise<LocationGeocodedAddress[]> {
  if (typeof window === 'undefined') return [];
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.latitude}&lon=${location.longitude}&accept-language=ar`);
    const data = await res.json();
    return [{ city: data.address?.city || data.address?.town || data.address?.village || null, district: data.address?.district || null, region: data.address?.state || null, country: data.address?.country || null, name: data.address?.road || null, street: data.address?.road || null, streetNumber: data.address?.house_number || null, formattedAddress: data.display_name || null, isoCountryCode: data.address?.country_code?.toUpperCase() || null, postalCode: data.address?.postcode || null, subregion: data.address?.county || null, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }];
  } catch { return []; }
}

export async function geocodeAsync(address: string): Promise<LocationGeocodedLocation[]> {
  if (typeof window === 'undefined') return [];
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&accept-language=ar&limit=5`);
    const data = await res.json();
    return data.map((item: any) => ({ latitude: parseFloat(item.lat), longitude: parseFloat(item.lon) }));
  } catch { return []; }
}

export function watchHeadingAsync(callback: (heading: { trueHeading: number; magHeading: number; accuracy: number; timestamp: number }) => void): Promise<LocationSubscription> {
  if (typeof window === 'undefined') return Promise.resolve({ remove: () => {} });
  const handler = (e: DeviceOrientationEvent) => { if (e.alpha !== null) callback({ trueHeading: 360 - e.alpha, magHeading: 360 - e.alpha, accuracy: 10, timestamp: Date.now() }); };
  if ('DeviceOrientationEvent' in window) {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') { (DeviceOrientationEvent as any).requestPermission().then((p: string) => { if (p === 'granted') window.addEventListener('deviceorientation', handler); }); }
    else { window.addEventListener('deviceorientation', handler); }
  }
  return Promise.resolve({ remove: () => window.removeEventListener('deviceorientation', handler) });
}

export async function getExactAlarmPermissionsAsync(): Promise<{ granted: boolean; canAskAgain: boolean }> { return { granted: false, canAskAgain: false }; }
export async function requestExactAlarmPermissionsAsync(): Promise<{ granted: boolean; canAskAgain: boolean }> { return { granted: false, canAskAgain: false }; }