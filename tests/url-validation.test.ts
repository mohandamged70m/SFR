import { describe, expect, it } from "vitest";
import { assertValidScanUrl, validateScanUrl } from "@/lib/url-validation";

describe("validateScanUrl (SPEC §10)", () => {
  it("accepts a normal https URL and strips the fragment", () => {
    expect(validateScanUrl("https://example.com/page#section")).toEqual({
      ok: true,
      url: "https://example.com/page",
    });
  });

  it("accepts a public IP literal", () => {
    expect(validateScanUrl("http://93.184.216.34/").ok).toBe(true);
  });

  it.each([
    ["empty", ""],
    ["not a URL", "not a url"],
    ["ftp scheme", "ftp://example.com/file"],
    ["embedded credentials", "https://user:pass@example.com/"],
    ["username only", "https://user@example.com/"],
    ["localhost", "http://localhost:3000/"],
    ["subdomain of localhost", "http://app.localhost/"],
    ["IPv6 loopback", "http://[::1]/"],
    ["loopback IPv4", "http://127.0.0.1/admin"],
    ["private 10/8", "http://10.0.0.5/"],
    ["private 172.16/12", "http://172.31.0.5/"],
    ["private 192.168/16", "http://192.168.1.1/"],
    ["link-local 169.254/16", "http://169.254.169.254/latest/meta-data/"],
    ["CGNAT 100.64/10", "http://100.100.0.1/"],
    ["IPv6 unique-local", "http://[fd00::1]/"],
    ["IPv6 link-local", "http://[fe80::1]/"],
    ["IPv4-mapped private IPv6", "http://[::ffff:192.168.0.1]/"],
    ["bare intranet hostname", "http://intranet/"],
    ["unspecified address", "http://0.0.0.0/"],
  ])("rejects %s", (_label, url) => {
    const result = validateScanUrl(url);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason.length).toBeGreaterThan(0);
  });

  it("assertValidScanUrl throws a readable TypeError", () => {
    expect(() => assertValidScanUrl("http://127.0.0.1/")).toThrow(TypeError);
  });
});
