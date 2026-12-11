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
export const GATEWAY_VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';

export function isOfflineLicenseKey(rawKey) {
  const normalizedKey = String(rawKey || '').trim().toUpperCase();
  return normalizedKey.startsWith('NUTRI-') || normalizedKey.startsWith('PACKCLINICO-');
}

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

export async function validateOfflineLicense(clientInput, rawKey) {
  const normalizedClient = String(clientInput || '').trim().toLowerCase();
  const normalizedKey = String(rawKey || '').trim().toUpperCase();
  if (!normalizedClient || !normalizedKey) return false;

  const [expectedNutri, expectedPack] = await Promise.all([
    computeLicenseKey('NUTRI', normalizedClient),
    computeLicenseKey('PACKCLINICO', normalizedClient),
  ]);

  return normalizedKey === expectedNutri || normalizedKey === expectedPack;
}

export async function validateGatewayLicense(rawKey) {
  const normalizedKey = String(rawKey || '').trim();
  const productId = import.meta.env?.VITE_GUMROAD_PRODUCT_ID || '';

  if (!normalizedKey) {
    return { valid: false, error: 'Ingresa una clave de licencia válida.' };
  }
  if (!productId) {
    return {
      valid: false,
      error:
        'La pasarela no está configurada (falta VITE_GUMROAD_PRODUCT_ID). Usa una clave directa NUTRI- o configura la variable de entorno.',
    };
  }

  try {
    const body = new URLSearchParams({
      product_id: productId,
      license_key: normalizedKey,
    });

    const response = await fetch(GATEWAY_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      return {
        valid: false,
        error: 'No se pudo verificar la clave en la pasarela. Verifica la clave e intenta nuevamente.',
      };
    }

    const data = await response.json();
    const isNotRefunded = data?.purchase
      ? data.purchase.refunded === false
      : data?.refunded === false;

    if (data?.success === true && isNotRefunded) {
      return { valid: true, source: 'gateway' };
    }

    return {
      valid: false,
      error: 'La licencia no es válida o fue reembolsada.',
    };
  } catch {
    return {
      valid: false,
      error: 'Sin conexión para verificar la clave de pasarela. Intenta nuevamente con internet.',
    };
  }
}

export async function validateLicense(clientInput, rawKey) {
  const cleanHolder = String(clientInput || '').trim();
  const cleanKey = String(rawKey || '').trim();
  if (!cleanHolder || !cleanKey) {
    return { valid: false, error: 'Ingresa el titular y la clave de licencia.' };
  }

  if (isOfflineLicenseKey(cleanKey)) {
    const valid = await validateOfflineLicense(cleanHolder, cleanKey);
    return valid
      ? { valid: true, source: 'offline' }
      : {
          valid: false,
          error:
            'La clave no coincide con el titular ingresado. Verifica que el correo o nombre completo y la clave coincidan exactamente.',
        };
  }

  return validateGatewayLicense(cleanKey);
}

export function loadLicense() {
  try {
    const raw = localStorage.getItem(KEYS.LICENSE);
    if (!raw) return { isPro: false, active: false, holder: '', key: '', source: '' };
    const parsed = JSON.parse(raw);
    const active = Boolean((parsed?.isPro || parsed?.active) && parsed?.holder && parsed?.key);
    return {
      isPro: active,
      active,
      holder: active ? String(parsed.holder).trim() : '',
      key: active ? String(parsed.key).trim().toUpperCase() : '',
      source: active ? String(parsed.source || (isOfflineLicenseKey(parsed.key) ? 'offline' : 'gateway')) : '',
    };
  } catch {
    return { isPro: false, active: false, holder: '', key: '', source: '' };
  }
}

export function saveLicense(holder, key, source = 'offline') {
  const cleanHolder = String(holder || '').trim();
  const normalizedKey = String(key || '').trim().toUpperCase();
  const active = Boolean(cleanHolder && normalizedKey);
  const payload = {
    isPro: active,
    active,
    holder: active ? cleanHolder : '',
    key: active ? normalizedKey : '',
    source: active ? source : '',
  };
  localStorage.setItem(KEYS.LICENSE, JSON.stringify(payload));
  return payload;
}

export function clearLicense() {
  localStorage.removeItem(KEYS.LICENSE);
  return { isPro: false, active: false, holder: '', key: '', source: '' };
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
