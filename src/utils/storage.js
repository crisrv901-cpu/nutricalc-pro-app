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

export function validateLicenseKey(rawKey) {
  const normalized = String(rawKey || '').trim().toUpperCase();
  if (!normalized) return false;
  if (normalized === 'VITAKIT-PRO-2026') return true;
  if (/^NUTRI-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) return true;
  return false;
}

export function loadLicense() {
  try {
    const raw = localStorage.getItem(KEYS.LICENSE);
    if (!raw) return { active: false, key: '' };
    const parsed = JSON.parse(raw);
    return {
      active: Boolean(parsed?.active && validateLicenseKey(parsed?.key)),
      key: parsed?.key || '',
    };
  } catch {
    return { active: false, key: '' };
  }
}

export function saveLicense(key) {
  const normalized = String(key || '').trim().toUpperCase();
  const active = validateLicenseKey(normalized);
  const payload = { active, key: active ? normalized : '' };
  localStorage.setItem(KEYS.LICENSE, JSON.stringify(payload));
  return payload;
}

export function clearLicense() {
  localStorage.removeItem(KEYS.LICENSE);
  return { active: false, key: '' };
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
