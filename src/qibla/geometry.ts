import { tokens } from '../theme/tokens';

export const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
} as const;

function toRadians(degrees: number): number {
  return (degrees * Math.PI * 2) / tokens.geometry.degreesInCircle;
}

export function normalizeDegrees(degrees: number): number {
  return ((degrees % tokens.geometry.degreesInCircle) + tokens.geometry.degreesInCircle) %
    tokens.geometry.degreesInCircle;
}

export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const originLatitude = toRadians(latitude);
  const destinationLatitude = toRadians(KAABA_COORDINATES.latitude);
  const longitudeDelta = toRadians(KAABA_COORDINATES.longitude - longitude);
  const y = Math.sin(longitudeDelta) * Math.cos(destinationLatitude);
  const x =
    Math.cos(originLatitude) * Math.sin(destinationLatitude) -
    Math.sin(originLatitude) * Math.cos(destinationLatitude) * Math.cos(longitudeDelta);
  return normalizeDegrees((Math.atan2(y, x) * tokens.geometry.degreesInCircle) / (Math.PI * 2));
}

export function distanceToKaabaKm(latitude: number, longitude: number): number {
  const originLatitude = toRadians(latitude);
  const destinationLatitude = toRadians(KAABA_COORDINATES.latitude);
  const latitudeDelta = destinationLatitude - originLatitude;
  const longitudeDelta = toRadians(KAABA_COORDINATES.longitude - longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return (
    tokens.geometry.earthRadiusKm *
    2 *
    Math.asin(Math.sqrt(haversine))
  );
}

export function angularDifference(first: number, second: number): number {
  const difference = normalizeDegrees(first - second);
  return Math.min(difference, tokens.geometry.degreesInCircle - difference);
}
