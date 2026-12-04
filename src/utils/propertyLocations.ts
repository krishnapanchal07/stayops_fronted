import type { DiscoveryBounds, DiscoveryLocation } from '@/types/discovery';

export function isValidCoordinate(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 85.05112878 &&
    Math.abs(longitude) <= 180
  );
}

export function locationWithinBounds(
  location: DiscoveryLocation | null,
  bounds: DiscoveryBounds,
): boolean {
  if (!location || !isValidCoordinate(location.latitude, location.longitude)) return false;
  const longitudeMatches =
    bounds.west <= bounds.east
      ? location.longitude >= bounds.west && location.longitude <= bounds.east
      : location.longitude >= bounds.west || location.longitude <= bounds.east;
  return location.latitude >= bounds.south && location.latitude <= bounds.north && longitudeMatches;
}

export function parseDiscoveryBounds(raw: string | null): DiscoveryBounds | null {
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length !== 4 || parts.some((part) => !part.trim())) return null;
  const [south, west, north, east] = parts.map(Number);
  if (!isValidCoordinate(south, west) || !isValidCoordinate(north, east) || south > north)
    return null;
  return { south, west, north, east };
}
