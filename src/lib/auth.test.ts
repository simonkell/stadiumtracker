import { describe, it, expect, vi, beforeEach } from "vitest";
import * as auth from "@/lib/auth";

// Mock Next.js cookies
const mockCookieStore = {
  cookies: new Map<string, { value: string }>(),
  get: vi.fn((name: string) => {
    const cookie = mockCookieStore.cookies.get(name);
    return cookie ? { value: cookie.value } : undefined;
  }),
  set: vi.fn((name: string, value: string) => {
    mockCookieStore.cookies.set(name, { value });
  }),
  delete: vi.fn((name: string) => {
    mockCookieStore.cookies.delete(name);
  }),
};

// Mock cookies function
vi.mock("next/headers", () => ({
  cookies: vi.fn(() => Promise.resolve(mockCookieStore)),
}));

// Mock crypto functions
vi.mock("node:crypto", () => ({
  createHmac: vi.fn((algorithm: string, secret: string) => ({
    update: vi.fn((data: string) => ({
      digest: vi.fn(() => `mock-${data}-${secret}`),
    })),
  })),
  timingSafeEqual: vi.fn((a: Buffer, b: Buffer) => {
    return a.toString() === b.toString();
  }),
}));

// Mock environment variables
const originalEnv = process.env;

beforeEach(() => {
  process.env = { ...originalEnv };
  mockCookieStore.cookies.clear();
  vi.clearAllMocks();
});

describe("auth", () => {
  describe("isAdminAuthenticated", () => {
    it("should return false when ADMIN_PASSWORD is not set", async () => {
      delete process.env.ADMIN_PASSWORD;
      delete process.env.AUTH_SECRET;

      const result = await auth.isAdminAuthenticated();
      expect(result).toBe(false);
    });

    it("should return false when AUTH_SECRET is not set", async () => {
      process.env.ADMIN_PASSWORD = "password123";
      delete process.env.AUTH_SECRET;

      const result = await auth.isAdminAuthenticated();
      expect(result).toBe(false);
    });

    it("should return true when correct token is in cookie", async () => {
      process.env.ADMIN_PASSWORD = "password123";
      process.env.AUTH_SECRET = "my-secret";

      const token = auth.createAdminToken();
      if (token) {
        mockCookieStore.cookies.set("stadiumtracker-admin", { value: token });
      }

      const result = await auth.isAdminAuthenticated();
      expect(result).toBe(true);
    });

    it("should return false when wrong token is in cookie", async () => {
      process.env.ADMIN_PASSWORD = "password123";
      process.env.AUTH_SECRET = "my-secret";

      mockCookieStore.cookies.set("stadiumtracker-admin", {
        value: "wrong-token",
      });

      const result = await auth.isAdminAuthenticated();
      expect(result).toBe(false);
    });
  });

  describe("requireAdminAccess", () => {
    it("should throw error when not authenticated", async () => {
      process.env.ADMIN_PASSWORD = "password123";
      process.env.AUTH_SECRET = "my-secret";
      // Don't set correct token

      const result = auth.requireAdminAccess();

      await expect(result).rejects.toThrow("Nicht autorisiert");
    });
  });

  describe("loginWithPassword", () => {
    it("should return false when ADMIN_PASSWORD is not set", async () => {
      delete process.env.ADMIN_PASSWORD;
      delete process.env.AUTH_SECRET;

      const result = await auth.loginWithPassword("password123");
      expect(result).toBe(false);
    });

    it("should return false when password is incorrect", async () => {
      process.env.ADMIN_PASSWORD = "correct-password";
      process.env.AUTH_SECRET = "my-secret";

      const result = await auth.loginWithPassword("wrong-password");
      expect(result).toBe(false);
    });

    it("should return true and set cookie when password is correct", async () => {
      process.env.ADMIN_PASSWORD = "password123";
      process.env.AUTH_SECRET = "my-secret";

      const token = auth.createAdminToken();
      const result = await auth.loginWithPassword("password123");

      expect(result).toBe(true);
      expect(mockCookieStore.set).toHaveBeenCalledWith(
        "stadiumtracker-admin",
        token,
        expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 30,
        }),
      );
    });
  });

  describe("logoutAdmin", () => {
    it("should delete the admin cookie", async () => {
      await auth.logoutAdmin();

      expect(mockCookieStore.delete).toHaveBeenCalledWith("stadiumtracker-admin");
    });
  });
});
