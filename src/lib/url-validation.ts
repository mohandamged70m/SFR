/**
 * URL validation for scan targets (SPEC §10).
 *
 * String/IP-literal checks only: this rejects embedded credentials,
 * non-http(s) schemes, localhost, and private/link-local/reserved IP
 * literals. It does NOT resolve DNS, so a public hostname that resolves
 * (or redirects) to a private address is a residual SSRF risk — the fetch
 * is performed by Google's PageSpeed service, not by this server.
 */

export type UrlValidationResult =
  | { ok: true; url: string }
  | { ok: false; reason: string };

function parseIpv4(host: string): number[] | null {
  const parts = host.split(".");
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function isPrivateOrReservedIpv4([a, b]: number[]): boolean {
  return (
    a === 0 || // 0.0.0.0/8 "this" network
    a === 10 || // private
    a === 127 || // loopback
    (a === 100 && b >= 64 && b <= 127) || // CGNAT 100.64.0.0/10
    (a === 169 && b === 254) || // link-local
    (a === 172 && b >= 16 && b <= 31) || // private
    (a === 192 && b === 168) || // private
    (a === 192 && b === 0) || // 192.0.0.0/24 protocol assignments
    (a === 198 && (b === 18 || b === 19)) || // benchmarking 198.18.0.0/15
    a >= 224 // multicast + reserved (incl. broadcast 255.255.255.255)
  );
}

function isPrivateOrReservedIpv6(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "::1" || h === "::") return true;

  // IPv4-mapped ::ffff:a.b.c.d — apply the IPv4 rules to the embedded
  // address. URL parsers often normalise this to hex (::ffff:c0a8:1),
  // so accept both forms.
  const mappedDots = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mappedDots) {
    const v4 = parseIpv4(mappedDots[1]);
    return v4 ? isPrivateOrReservedIpv4(v4) : true;
  }
  const mappedHex = h.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16);
    const lo = parseInt(mappedHex[2], 16);
    return isPrivateOrReservedIpv4([hi >> 8, hi & 0xff, lo >> 8, lo & 0xff]);
  }

  const first = parseInt(h.split(":")[0] || "ffff", 16);
  if (Number.isNaN(first)) return true;
  if ((first & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7 unique-local
  return false;
}

export function validateScanUrl(input: string): UrlValidationResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, reason: "URL is empty." };

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, reason: "URL could not be parsed." };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, reason: "Only http and https URLs are accepted." };
  }
  if (url.username || url.password) {
    return { ok: false, reason: "URLs containing a username or password are rejected." };
  }

  const host = url.hostname.toLowerCase();
  if (!host) return { ok: false, reason: "URL has no host." };
  if (host === "localhost" || host.endsWith(".localhost")) {
    return { ok: false, reason: "Localhost URLs are rejected." };
  }

  const ipv4 = parseIpv4(host);
  if (ipv4) {
    if (isPrivateOrReservedIpv4(ipv4)) {
      return { ok: false, reason: "Private, loopback or link-local IP addresses are rejected." };
    }
  } else if (host.includes(":") || host.startsWith("[")) {
    if (isPrivateOrReservedIpv6(host)) {
      return { ok: false, reason: "Private, loopback or link-local IP addresses are rejected." };
    }
  } else if (!host.includes(".")) {
    return { ok: false, reason: "Host must be a public domain or IP address." };
  }

  url.hash = "";
  return { ok: true, url: url.toString() };
}

export function assertValidScanUrl(input: string): string {
  const result = validateScanUrl(input);
  if (!result.ok) throw new TypeError(result.reason);
  return result.url;
}
