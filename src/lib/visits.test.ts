import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockPrisma } from "../__mocks__/prisma";
import * as visits from "@/lib/visits";

// Mock the prisma module
vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

describe("visits", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("enforceSingleVisitPerStadium", () => {
    it("should return 0 when there are no duplicate visits", async () => {
      mockPrisma.visit.findMany.mockResolvedValue([
        { id: 1, stadiumId: 1 },
        { id: 2, stadiumId: 2 },
        { id: 3, stadiumId: 3 },
      ]);

      const result = await visits.enforceSingleVisitPerStadium();

      expect(result).toBe(0);
      expect(mockPrisma.visit.deleteMany).not.toHaveBeenCalled();
    });

    it("should remove duplicate visits and return count", async () => {
      mockPrisma.visit.findMany.mockResolvedValue([
        { id: 1, stadiumId: 1 },
        { id: 2, stadiumId: 1 }, // duplicate
        { id: 3, stadiumId: 2 },
        { id: 4, stadiumId: 1 }, // another duplicate
        { id: 5, stadiumId: 2 }, // duplicate
      ]);

      mockPrisma.visit.deleteMany.mockResolvedValue({ count: 3 });

      const result = await visits.enforceSingleVisitPerStadium();

      expect(result).toBe(3);
      expect(mockPrisma.visit.deleteMany).toHaveBeenCalledWith({
        where: { id: { in: [2, 4, 5] } },
      });
    });

    it("should handle empty visits", async () => {
      mockPrisma.visit.findMany.mockResolvedValue([]);

      const result = await visits.enforceSingleVisitPerStadium();

      expect(result).toBe(0);
      expect(mockPrisma.visit.deleteMany).not.toHaveBeenCalled();
    });

    it("should maintain correct ordering when finding duplicates", async () => {
      mockPrisma.visit.findMany.mockResolvedValue([
        { id: 5, stadiumId: 1, visitedOn: new Date("2024-01-01"), createdAt: new Date("2024-01-01") },
        { id: 3, stadiumId: 1, visitedOn: new Date("2024-01-02"), createdAt: new Date("2024-01-01") },
        { id: 1, stadiumId: 1, visitedOn: new Date("2024-01-02"), createdAt: new Date("2024-01-02") },
        { id: 2, stadiumId: 2, visitedOn: new Date("2024-01-01"), createdAt: new Date("2024-01-01") },
      ]);

      mockPrisma.visit.deleteMany.mockResolvedValue({ count: 2 });

      const result = await visits.enforceSingleVisitPerStadium();

      expect(result).toBe(2);
      // Should keep id: 5 (first by ordering), remove 3 and 1
      expect(mockPrisma.visit.deleteMany).toHaveBeenCalledWith({
        where: { id: { in: [3, 1] } },
      });
    });
  });
});
