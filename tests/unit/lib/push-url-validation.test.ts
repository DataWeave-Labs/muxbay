import { describe, expect, it } from 'vitest';
import {
  isPrivateOrReservedIp,
  validatePushEndpointUrl,
  validatePushSubscription,
} from '@/lib/push-url-validation';

describe('push-url-validation', () => {
  it('identifies private, loopback, CGNAT, link-local, and reserved IPs', () => {
    for (const blocked of [
      '127.0.0.1',
      '10.0.0.5',
      '172.16.0.1',
      '192.168.1.1',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '224.0.0.1',
      '::1',
      '::',
      'fc00::1',
      'fd7a:115c:a1e0::1',
      'fe80::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '::ffff:169.254.169.254',
    ]) {
      expect(isPrivateOrReservedIp(blocked)).toBe(true);
    }

    for (const allowed of ['8.8.8.8', '142.250.74.14', '2606:4700::1']) {
      expect(isPrivateOrReservedIp(allowed)).toBe(false);
    }
  });

  it('validates push endpoint URLs against SSRF vectors', async () => {
    const publicLookup = async () => [{ address: '142.250.74.14' }];
    const privateLookup = async () => [{ address: '10.0.0.1' }];

    await expect(validatePushEndpointUrl('http://fcm.googleapis.com/fcm/send/abc', publicLookup)).resolves.toMatchObject({ ok: false });
    await expect(validatePushEndpointUrl('https://user:pass@fcm.googleapis.com/fcm/send/abc', publicLookup)).resolves.toMatchObject({ ok: false });
    await expect(validatePushEndpointUrl('https://fcm.googleapis.com:8443/fcm/send/abc', publicLookup)).resolves.toMatchObject({ ok: false });
    await expect(validatePushEndpointUrl('https://localhost/push', publicLookup)).resolves.toMatchObject({ ok: false });
    await expect(validatePushEndpointUrl('https://myhost.ts.net/push', publicLookup)).resolves.toMatchObject({ ok: false });
    await expect(validatePushEndpointUrl('https://169.254.169.254/latest/meta-data', publicLookup)).resolves.toMatchObject({ ok: false });
    await expect(validatePushEndpointUrl('https://internal-alias.example.com/push', privateLookup)).resolves.toMatchObject({ ok: false });

    const valid = await validatePushEndpointUrl('https://fcm.googleapis.com/fcm/send/abc123', publicLookup);
    expect(valid).toEqual({ ok: true, url: 'https://fcm.googleapis.com/fcm/send/abc123' });
  });

  it('validates full PushSubscription structure and keys', async () => {
    const publicLookup = async () => [{ address: '142.250.74.14' }];

    await expect(
      validatePushSubscription(
        { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: '', auth: 'x' } },
        publicLookup,
      ),
    ).resolves.toMatchObject({ ok: false });

    const okRes = await validatePushSubscription(
      {
        endpoint: 'https://fcm.googleapis.com/fcm/send/abc',
        expirationTime: null,
        keys: { p256dh: 'BEl62iUYgUivxIkv69yViEuiBIa', auth: 'tBHItJI5svbpez7KI4CCXg' },
      },
      publicLookup,
    );
    expect(okRes).toEqual({
      ok: true,
      subscription: {
        endpoint: 'https://fcm.googleapis.com/fcm/send/abc',
        expirationTime: null,
        keys: { p256dh: 'BEl62iUYgUivxIkv69yViEuiBIa', auth: 'tBHItJI5svbpez7KI4CCXg' },
      },
    });
  });
});
