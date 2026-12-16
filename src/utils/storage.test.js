import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeLicenseKey, validateLicense, validateOfflineLicense } from './storage';

describe('Dual license validation (VitaKit Admin NUTRICALC SHA-256 & gateway)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('validates NUTRICALC-XXXX-XXXX-XXXX keys bound to uppercase trimmed holder', async () => {
    const key = await computeLicenseKey('Dra. Valeria Mendoza');
    expect(key).toMatch(/^NUTRICALC-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);

    await expect(validateOfflineLicense('  dra. valeria mendoza ', key)).resolves.toBe(true);
    await expect(validateOfflineLicense('DRA. VALERIA MENDOZA', key.toLowerCase())).resolves.toBe(
      true
    );
    await expect(validateOfflineLicense('otro@clinica.com', key)).resolves.toBe(false);

    const res = await validateLicense('dra. valeria mendoza', key);
    expect(res).toEqual({ valid: true, source: 'offline' });
  });

  it('rejects empty holder or invalid NUTRICALC keys', async () => {
    const key = await computeLicenseKey('Lic. Valeria Mendoza');
    const fail = await validateLicense('', key);
    expect(fail.valid).toBe(false);

    const mismatch = await validateLicense('Lic. Valeria Mendoza', 'NUTRICALC-0000-0000-0000');
    expect(mismatch.valid).toBe(false);
  });

  it('validates gateway UUID keys via POST when VITE_GUMROAD_PRODUCT_ID is configured', async () => {
    vi.stubEnv('VITE_GUMROAD_PRODUCT_ID', 'prod_test_123');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, purchase: { refunded: false } }),
      })
    );

    const res = await validateLicense('buyer@example.com', 'A1B2C3D4-E5F6-7890-ABCD-EF1234567890');
    expect(res).toEqual({ valid: true, source: 'gateway' });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('rejects refunded gateway keys', async () => {
    vi.stubEnv('VITE_GUMROAD_PRODUCT_ID', 'prod_test_123');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, purchase: { refunded: true } }),
      })
    );

    const res = await validateLicense('buyer@example.com', 'A1B2C3D4-E5F6-7890-ABCD-EF1234567890');
    expect(res.valid).toBe(false);
  });
});
