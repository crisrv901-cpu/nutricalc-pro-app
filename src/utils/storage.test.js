import { afterEach, describe, expect, it, vi } from 'vitest';
import { computeLicenseKey, validateLicense, validateOfflineLicense } from './storage';

describe('Dual license validation (offline SHA-256 & gateway)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('validates NUTRI-XXXX-XXXX-XXXX keys bound to normalized holder (Route A)', async () => {
    const key = await computeLicenseKey('NUTRI', 'Dra. Valeria@Clinica.com');
    expect(key).toMatch(/^NUTRI-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);

    await expect(validateOfflineLicense('  DRA. VALERIA@CLINICA.COM ', key)).resolves.toBe(true);
    await expect(validateOfflineLicense('dra. valeria@clinica.com', key.toLowerCase())).resolves.toBe(true);
    await expect(validateOfflineLicense('otro@clinica.com', key)).resolves.toBe(false);

    const res = await validateLicense('dra. valeria@clinica.com', key);
    expect(res).toEqual({ valid: true, source: 'offline' });
  });

  it('validates PACKCLINICO-XXXX-XXXX-XXXX bundle keys (Route A)', async () => {
    const bundleKey = await computeLicenseKey('PACKCLINICO', 'Lic. Valeria Mendoza');
    expect(bundleKey).toMatch(/^PACKCLINICO-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);

    const ok = await validateLicense('  lic. valeria mendoza ', bundleKey);
    expect(ok).toEqual({ valid: true, source: 'offline' });

    const fail = await validateLicense('', bundleKey);
    expect(fail.valid).toBe(false);
  });

  it('validates gateway UUID keys via POST when VITE_GUMROAD_PRODUCT_ID is configured (Route B)', async () => {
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

  it('rejects refunded gateway keys (Route B)', async () => {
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
