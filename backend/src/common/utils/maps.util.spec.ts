import {
  buildGoogleMapsUrl,
  haversineDistanceKm,
  isValidCoordinates,
  parseCoordinatesFromInput,
} from './maps.util';

describe('maps.util', () => {
  it('builds universal Google Maps URL without paid API', () => {
    expect(buildGoogleMapsUrl(9.9312345, 76.2673041)).toBe(
      'https://www.google.com/maps/search/?api=1&query=9.931235,76.267304',
    );
  });

  it('validates coordinate ranges', () => {
    expect(isValidCoordinates(12.9716, 77.5946)).toBe(true);
    expect(isValidCoordinates(95, 77.5946)).toBe(false);
    expect(isValidCoordinates(12.9716, -200)).toBe(false);
    expect(isValidCoordinates(NaN, 77.5946)).toBe(false);
  });

  it('parses coordinates from plain text and Google Maps URL formats', () => {
    expect(parseCoordinatesFromInput('9.9312, 76.2673')).toEqual({
      latitude: 9.9312,
      longitude: 76.2673,
    });
    expect(
      parseCoordinatesFromInput('https://www.google.com/maps/search/?api=1&query=12.9716,77.5946'),
    ).toEqual({ latitude: 12.9716, longitude: 77.5946 });
    expect(
      parseCoordinatesFromInput('https://www.google.com/maps/place/Temple/@10.5942,76.0401,17z'),
    ).toEqual({ latitude: 10.5942, longitude: 76.0401 });
    expect(
      parseCoordinatesFromInput('https://www.google.com/maps/place/X/data=!3d28.6139!4d77.2090'),
    ).toEqual({ latitude: 28.6139, longitude: 77.209 });
    expect(parseCoordinatesFromInput('not a valid url')).toBeNull();
  });

  it('computes accurate haversine distance in km', () => {
    // Kochi to nearby (~50m vs ~11km)
    expect(haversineDistanceKm(9.9312, 76.2673, 9.9314, 76.2674)).toBeLessThan(0.05);
    expect(haversineDistanceKm(9.9312, 76.2673, 10.03, 76.2673)).toBeGreaterThan(10);
  });
});
