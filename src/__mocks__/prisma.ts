import { vi } from "vitest";

// Mock prisma client for unit tests
export const mockPrisma = {
  visit: {
    findMany: vi.fn(),
    deleteMany: vi.fn(),
  },
  stadium: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
  },
  $disconnect: vi.fn(),
};

// Replace the prisma import
vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));
