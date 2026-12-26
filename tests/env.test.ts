import { describe, expect, it } from "vitest";
import { getServerEnv } from "@/lib/env";

const complete = {
  PSI_API_KEY: "test-key",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SECRET_KEY: "test-secret",
  SCAN_TOKEN: "test-token",
  APP_URL: "http://localhost:3000",
};

describe("getServerEnv", () => {
  it("returns all values when complete", () => {
    expect(getServerEnv(complete).APP_URL).toBe("http://localhost:3000");
  });

  it("names every missing variable", () => {
    expect(() => getServerEnv({ SUPABASE_URL: complete.SUPABASE_URL })).toThrow(
      /PSI_API_KEY.*SUPABASE_SECRET_KEY.*SCAN_TOKEN.*APP_URL/s,
    );
  });

  it("treats blank values as missing", () => {
    expect(() => getServerEnv({ ...complete, SCAN_TOKEN: "  " })).toThrow(/SCAN_TOKEN/);
  });

  it("rejects malformed URLs by name", () => {
    expect(() => getServerEnv({ ...complete, APP_URL: "not-a-url" })).toThrow(/APP_URL/);
  });
});
