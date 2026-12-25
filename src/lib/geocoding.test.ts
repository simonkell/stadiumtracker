import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock environment variables
const originalEnv = process.env;

beforeEach(() => {
  process.env = { ...originalEnv };
  vi.clearAllMocks();
  delete process.env.NOMINATIM_BASE_URL;
  delete process.env.NOMINATIM_EMAIL;
  delete process.env.NOMINATIM_USER_AGENT;
});

describe("geocoding", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("lookupCoordinatesForStadium", () => {
    it("should return coordinates for a stadium", async () => {
      // Mock successful Nominatim response
      const mockResponse = [
        {
          lat: "51.45",
          lon: "7.01",
          type: "stadium",
          name: "Veltins Arena",
          display_name: "Veltins Arena, Gelsenkirchen, Germany",
          importance: 0.5,
        },
      ];

      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockResponse),
        }),
      ) as unknown as typeof fetch;

      const geocoding = await import("@/lib/geocoding");

      const result = await geocoding.lookupCoordinatesForStadium({
        name: "Veltins Arena",
        city: "Gelsenkirchen",
        country: "Germany",
      });

      expect(result).toEqual({ latitude: 51.45, longitude: 7.01 });
      expect(fetch).toHaveBeenCalled();
    });

    it("should return null when no coordinates found", async () => {
      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        }),
      ) as unknown as typeof fetch;

      const geocoding = await import("@/lib/geocoding");

      const result = await geocoding.lookupCoordinatesForStadium({
        name: "Unknown Stadium",
        city: "Unknown City",
        country: "Unknown Country",
      });

      expect(result).toBeNull();
    });

    it("should handle invalid latitude/longitude", async () => {
      const mockResponse = [
        {
          lat: "invalid",
          lon: "also-invalid",
          type: "stadium",
        },
      ];

      global.fetch = vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockResponse),
        }),
      ) as unknown as typeof fetch;

      const geocoding = await import("@/lib/geocoding");

      const result = await geocoding.lookupCoordinatesForStadium({
        name: "Test Stadium",
        city: "Test City",
        country: "Test Country",
      });

      expect(result).toBeNull();
    });
  });
});
