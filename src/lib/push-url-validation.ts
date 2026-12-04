import dns from 'node:dns/promises';
import net from 'node:net';
import type { PushSubscription } from 'web-push';

const MAX_ENDPOINT_LENGTH = 2048;
const MAX_KEY_LENGTH = 512;

const BLOCKED_HOST_SUFFIXES = ['.localhost', '.local', '.internal', '.ts.net'] as const;

const parseIpv4Bytes = (ip: string): [number, number, number, number] | null => {
  if (net.isIP(ip) !== 4) return null;
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return [parts[0], parts[1], parts[2], parts[3]];
};

const isBlockedIpv4Bytes = ([a, b, c]: [number, number, number, number]): boolean => {
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT / Tailscale
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // 224.0.0.0/4 multicast & 240.0.0.0/4 reserved/broadcast
  return false;
};

const parseIpv6Bytes = (raw: string): Buffer | null => {
  const zoneIdx = raw.indexOf('%');
  const clean = (zoneIdx >= 0 ? raw.slice(0, zoneIdx) : raw).toLowerCase();
  if (net.isIP(clean) !== 6) return null;

  let v4Tail: [number, number, number, number] | null = null;
  let head = clean;
  const lastColon = clean.lastIndexOf(':');
  const tail = lastColon >= 0 ? clean.slice(lastColon + 1) : '';
  if (tail.includes('.')) {
    v4Tail = parseIpv4Bytes(tail);
    if (!v4Tail) return null;
    head = clean.slice(0, lastColon);
  }

  const doubleIdx = head.indexOf('::');
  const expectedGroups = v4Tail ? 6 : 8;
  let groups: string[];
  if (doubleIdx >= 0) {
    const before = head.slice(0, doubleIdx) ? head.slice(0, doubleIdx).split(':') : [];
    const after = head.slice(doubleIdx + 2) ? head.slice(doubleIdx + 2).split(':') : [];
    const fill = expectedGroups - before.length - after.length;
    if (fill < 0) return null;
    groups = [...before, ...Array(fill).fill('0'), ...after];
  } else {
    groups = head ? head.split(':') : [];
  }

  if (groups.length !== expectedGroups) return null;

  const buf = Buffer.alloc(16);
  for (let i = 0; i < groups.length; i++) {
    const n = parseInt(groups[i], 16);
    if (!Number.isFinite(n) || n < 0 || n > 0xffff) return null;
    buf.writeUInt16BE(n, i * 2);
  }
  if (v4Tail) {
    buf[12] = v4Tail[0];
    buf[13] = v4Tail[1];
    buf[14] = v4Tail[2];
    buf[15] = v4Tail[3];
  }
  return buf;
};

export const isPrivateOrReservedIp = (ip: string): boolean => {
  const stripped = ip.trim().replace(/^\[|\]$/g, '');
  const zoneIdx = stripped.indexOf('%');
  const clean = zoneIdx >= 0 ? stripped.slice(0, zoneIdx) : stripped;

  const v4 = parseIpv4Bytes(clean);
  if (v4) return isBlockedIpv4Bytes(v4);

  const v6 = parseIpv6Bytes(clean);
  if (!v6) return true;

  // ::/128 (unspecified) and ::1/128 (loopback)
  const first15Zero = v6.subarray(0, 15).every((b) => b === 0);
  if (first15Zero && (v6[15] === 0 || v6[15] === 1)) return true;

  // ::ffff:0:0/96 (IPv4-mapped IPv6)
  const isV4Mapped =
    v6.subarray(0, 10).every((b) => b === 0) &&
    v6[10] === 0xff &&
    v6[11] === 0xff;
  if (isV4Mapped) {
    return isBlockedIpv4Bytes([v6[12], v6[13], v6[14], v6[15]]);
  }

  // fc00::/7 (ULA, including Tailscale fd7a::)
  if ((v6[0] & 0xfe) === 0xfc) return true;

  // fe80::/10 (link-local)
  if (v6[0] === 0xfe && (v6[1] & 0xc0) === 0x80) return true;

  // ff00::/8 (multicast)
  if (v6[0] === 0xff) return true;

  // 2001:db8::/32 (documentation)
  if (v6[0] === 0x20 && v6[1] === 0x01 && v6[2] === 0x0d && v6[3] === 0xb8) return true;

  return false;
};

export type TLookupFn = (host: string) => Promise<Array<{ address: string }>>;

export const validatePushEndpointUrl = async (
  rawEndpoint: unknown,
  lookupFn?: TLookupFn,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> => {
  if (typeof rawEndpoint !== 'string') {
    return { ok: false, error: 'Push endpoint must be a string' };
  }
  const trimmed = rawEndpoint.trim();
  if (!trimmed || trimmed.length > MAX_ENDPOINT_LENGTH) {
    return { ok: false, error: 'Invalid push endpoint length' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid push endpoint URL' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, error: 'Push endpoint must use HTTPS' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'Push endpoint must not include credentials' };
  }
  if (parsed.port !== '' && parsed.port !== '443') {
    return { ok: false, error: 'Push endpoint port is not allowed' };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    BLOCKED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    return { ok: false, error: 'Push endpoint host is not allowed' };
  }

  if (net.isIP(host) !== 0) {
    if (isPrivateOrReservedIp(host)) {
      return { ok: false, error: 'Push endpoint IP address is not allowed' };
    }
    return { ok: true, url: parsed.toString() };
  }

  const resolver: TLookupFn = lookupFn ?? ((h) => dns.lookup(h, { all: true }));
  let records: Array<{ address: string }>;
  try {
    records = await resolver(host);
  } catch {
    return { ok: false, error: 'Unable to resolve push endpoint host' };
  }

  if (!Array.isArray(records) || records.length === 0) {
    return { ok: false, error: 'Push endpoint host did not resolve' };
  }
  if (records.some((r) => isPrivateOrReservedIp(r.address))) {
    return { ok: false, error: 'Push endpoint resolved to a restricted IP address' };
  }

  return { ok: true, url: parsed.toString() };
};

export const validatePushSubscription = async (
  raw: unknown,
  lookupFn?: TLookupFn,
): Promise<{ ok: true; subscription: PushSubscription } | { ok: false; error: string }> => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid subscription' };
  }
  const obj = raw as {
    endpoint?: unknown;
    expirationTime?: unknown;
    keys?: unknown;
  };

  const urlCheck = await validatePushEndpointUrl(obj.endpoint, lookupFn);
  if (!urlCheck.ok) {
    return urlCheck;
  }

  if (!obj.keys || typeof obj.keys !== 'object' || Array.isArray(obj.keys)) {
    return { ok: false, error: 'Invalid subscription keys' };
  }
  const keys = obj.keys as { p256dh?: unknown; auth?: unknown };
  if (
    typeof keys.p256dh !== 'string' ||
    !keys.p256dh.trim() ||
    keys.p256dh.length > MAX_KEY_LENGTH ||
    typeof keys.auth !== 'string' ||
    !keys.auth.trim() ||
    keys.auth.length > MAX_KEY_LENGTH
  ) {
    return { ok: false, error: 'Invalid subscription keys' };
  }

  if (
    obj.expirationTime !== undefined &&
    obj.expirationTime !== null &&
    (typeof obj.expirationTime !== 'number' || !Number.isFinite(obj.expirationTime))
  ) {
    return { ok: false, error: 'Invalid subscription expirationTime' };
  }

  const subscription: PushSubscription = {
    endpoint: urlCheck.url,
    ...(obj.expirationTime !== undefined ? { expirationTime: obj.expirationTime } : {}),
    keys: {
      p256dh: keys.p256dh,
      auth: keys.auth,
    },
  };

  return { ok: true, subscription };
};
