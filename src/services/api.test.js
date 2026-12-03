import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, setTokenProvider } from "./api";

describe("api", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    setTokenProvider(null);
    vi.unstubAllGlobals();
  });

  it("attaches a bearer token when a token provider is registered", async () => {
    setTokenProvider(async () => "test-token-123");
    fetch.mockResolvedValue({ ok: true, json: async () => [] });

    await api.getFacilities();

    const [, options] = fetch.mock.calls[0];
    expect(options.headers.Authorization).toBe("Bearer test-token-123");
  });

  it("sends no Authorization header when no token provider is registered", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => [] });

    await api.getFacilities();

    const [, options] = fetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });

  it("sends the request unauthenticated if the token provider throws", async () => {
    setTokenProvider(async () => {
      throw new Error("not logged in");
    });
    fetch.mockResolvedValue({ ok: true, json: async () => [] });

    await expect(api.getFacilities()).resolves.toEqual([]);
    const [, options] = fetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });

  it("throws a descriptive error on a non-ok response", async () => {
    fetch.mockResolvedValue({ ok: false, status: 404, text: async () => "Facility not found" });

    await expect(api.getFacilities()).rejects.toThrow("API error: 404 - Facility not found");
  });

  it("requests the expected URL for a simple GET", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => [] });

    await api.getFacilities();

    const [url] = fetch.mock.calls[0];
    expect(url).toMatch(/\/api\/facilities$/);
  });
});
