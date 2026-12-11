export const FREE_PATIENT_LIMIT = 3;

const KEYS = {
  SPECIALIST: 'nutricalc_specialist_v1',
  PATIENTS: 'nutricalc_patients_v1',
  LICENSE: 'nutricalc_license_v1',
  THEME: 'nutricalc_theme_v1',
};

export const DEFAULT_SIGNATURE_LAYOUT = {
  sealScale: 100,
  sigScale: 100,
  sigOffsetX: 0,
  sigOffsetY: -6,
};

export const DEFAULT_SPECIALIST = {
  name: 'Lic. Valeria Mendoza',
  specialty: 'Nutricionista Clínica · CNP 6482',
  phone: '+51 987 654 321 · @nutri.valeria',
  logoBase64: '',
  sealBase64: '',
  signatureBase64: '',
  signatureLayout: DEFAULT_SIGNATURE_LAYOUT,
};

export const DEFAULT_PATIENT = {
  id: null,
  name: 'Camila Paredes',
  age: 31,
  sex: 'female',
  weightKg: 66,
  heightCm: 164,
  waistCm: 78,
  activityLevel: 'moderate',
  goalId: 'fat_loss',
  goalAdjustmentPct: -15,
  bmrFormula: 'mifflin',
  notes: '',
};

export const DEFAULT_MACROS = {
  presetId: 'high_protein',
  carbs: 40,
  protein: 35,
  fat: 25,
};

export function loadSpecialist() {
  try {
    const raw = localStorage.getItem(KEYS.SPECIALIST);
    if (!raw) return DEFAULT_SPECIALIST;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SPECIALIST,
      ...parsed,
      signatureLayout: {
        ...DEFAULT_SIGNATURE_LAYOUT,
        ...(parsed?.signatureLayout || {}),
      },
    };
  } catch {
    return DEFAULT_SPECIALIST;
  }
}

export function saveSpecialist(profile) {
  localStorage.setItem(KEYS.SPECIALIST, JSON.stringify(profile));
}

export function loadPatients() {
  try {
    const raw = localStorage.getItem(KEYS.PATIENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePatients(list) {
  localStorage.setItem(KEYS.PATIENTS, JSON.stringify(list));
}

const LICENSE_SECRET_PREFIX = 'VITAKIT-STUDIO-PERU-2026-SECRET';

async function sha256HexUpper(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export async function computeLicenseKey(prefix, clientInput) {
  const normalizedClient = String(clientInput || '').trim().toLowerCase();
  if (!normalizedClient) return '';
  const hash = await sha256HexUpper(`${LICENSE_SECRET_PREFIX}|${prefix}|${normalizedClient}`);
  return `${prefix}-${hash.slice(0, 4)}-${hash.slice(4, 8)}-${hash.slice(8, 12)}`;
}

export async function validateLicense(clientInput, rawKey) {
  const normalizedClient = String(clientInput || '').trim().toLowerCase();
  const normalizedKey = String(rawKey || '').trim().toUpperCase();
  if (!normalizedClient || !normalizedKey) return false;

  const [expectedNutri, expectedPack] = await Promise.all([
    computeLicenseKey('NUTRI', normalizedClient),
    computeLicenseKey('PACKCLINICO', normalizedClient),
  ]);

  return normalizedKey === expectedNutri || normalizedKey === expectedPack;
}

export function loadLicense() {
  try {
    const raw = localStorage.getItem(KEYS.LICENSE);
    if (!raw) return { isPro: false, active: false, holder: '', key: '' };
    const parsed = JSON.parse(raw);
    const active = Boolean((parsed?.isPro || parsed?.active) && parsed?.holder && parsed?.key);
    return {
      isPro: active,
      active,
      holder: active ? String(parsed.holder).trim() : '',
      key: active ? String(parsed.key).trim().toUpperCase() : '',
    };
  } catch {
    return { isPro: false, active: false, holder: '', key: '' };
  }
}

export function saveLicense(holder, key) {
  const cleanHolder = String(holder || '').trim();
  const normalizedKey = String(key || '').trim().toUpperCase();
  const active = Boolean(cleanHolder && normalizedKey);
  const payload = {
    isPro: active,
    active,
    holder: active ? cleanHolder : '',
    key: active ? normalizedKey : '',
  };
  localStorage.setItem(KEYS.LICENSE, JSON.stringify(payload));
  return payload;
}

export function clearLicense() {
  localStorage.removeItem(KEYS.LICENSE);
  return { isPro: false, active: false, holder: '', key: '' };
}

export function loadTheme() {
  try {
    return localStorage.getItem(KEYS.THEME) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  localStorage.setItem(KEYS.THEME, theme);
}
