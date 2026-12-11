import { describe, expect, it } from 'vitest';
import { computeLicenseKey, validateLicense } from './storage';

describe('SHA-256 offline license validation', () => {
  it('validates NUTRI-XXXX-XXXX-XXXX keys bound to normalized holder', async () => {
    const key = await computeLicenseKey('NUTRI', 'Dra. Valeria@Clinica.com');
    expect(key).toMatch(/^NUTRI-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);

    await expect(validateLicense('  DRA. VALERIA@CLINICA.COM ', key)).resolves.toBe(true);
    await expect(validateLicense('dra. valeria@clinica.com', key.toLowerCase())).resolves.toBe(true);
    await expect(validateLicense('otro@clinica.com', key)).resolves.toBe(false);
  });

  it('validates PACKCLINICO-XXXX-XXXX-XXXX bundle keys', async () => {
    const bundleKey = await computeLicenseKey('PACKCLINICO', 'Lic. Valeria Mendoza');
    expect(bundleKey).toMatch(/^PACKCLINICO-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);

    await expect(validateLicense('  lic. valeria mendoza ', bundleKey)).resolves.toBe(true);
    await expect(validateLicense('', bundleKey)).resolves.toBe(false);
  });
});
