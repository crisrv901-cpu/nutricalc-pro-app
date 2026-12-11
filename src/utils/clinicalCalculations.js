export const ACTIVITY_LEVELS = [
  {
    id: 'sedentary',
    label: 'Sedentario',
    factor: 1.2,
    description: 'Trabajo de oficina, poco o ningún ejercicio',
  },
  {
    id: 'light',
    label: 'Ligero',
    factor: 1.375,
    description: 'Ejercicio suave o caminatas 1-3 días/semana',
  },
  {
    id: 'moderate',
    label: 'Moderado',
    factor: 1.55,
    description: 'Entrenamiento moderado 3-5 días/semana',
  },
  {
    id: 'active',
    label: 'Activo',
    factor: 1.725,
    description: 'Ejercicio intenso 6-7 días/semana',
  },
  {
    id: 'very_active',
    label: 'Muy Activo',
    factor: 1.9,
    description: 'Atletas o doble sesión diaria / trabajo físico',
  },
];

export const CLINICAL_GOALS = [
  {
    id: 'fat_loss',
    label: 'Pérdida de grasa',
    defaultPct: -15,
    presets: [-15, -20],
    minPct: -30,
    maxPct: -5,
    description: 'Déficit calórico controlado para preservar masa magra',
  },
  {
    id: 'maintenance',
    label: 'Mantenimiento',
    defaultPct: 0,
    presets: [0],
    minPct: 0,
    maxPct: 0,
    description: 'Balance energético neutro (normocalórico)',
  },
  {
    id: 'muscle_gain',
    label: 'Ganancia muscular',
    defaultPct: 10,
    presets: [10, 15],
    minPct: 5,
    maxPct: 25,
    description: 'Superávit calórico progresivo para hipertrofia',
  },
];

export const MACRO_PRESETS = [
  {
    id: 'balanced',
    label: 'Balanceado',
    subtitle: '50% C / 25% P / 25% G',
    carbs: 50,
    protein: 25,
    fat: 25,
  },
  {
    id: 'high_protein',
    label: 'Alto en Proteína / Déficit',
    subtitle: '40% C / 35% P / 25% G',
    carbs: 40,
    protein: 35,
    fat: 25,
  },
  {
    id: 'low_carb',
    label: 'Bajo en Carbohidratos',
    subtitle: '25% C / 35% P / 40% G',
    carbs: 25,
    protein: 35,
    fat: 40,
  },
  {
    id: 'custom',
    label: 'Personalizado',
    subtitle: 'Ajuste manual',
    carbs: null,
    protein: null,
    fat: null,
  },
];

/**
 * Clasificación OMS del IMC con código semáforo clínico.
 */
export function getBmiClassification(bmi) {
  if (!Number.isFinite(bmi) || bmi <= 0) {
    return {
      label: 'Sin datos',
      tone: 'slate',
      risk: 'Ingrese peso y talla válidos',
    };
  }
  if (bmi < 18.5) {
    return {
      label: 'Bajo peso',
      tone: 'sky',
      risk: 'Riesgo de desnutrición / déficit ponderal',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normopeso',
      tone: 'emerald',
      risk: 'Riesgo promedio saludable (OMS)',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Sobrepeso',
      tone: 'amber',
      risk: 'Riesgo cardiometabólico ligeramente aumentado',
    };
  }
  if (bmi < 35) {
    return {
      label: 'Obesidad I',
      tone: 'orange',
      risk: 'Riesgo moderado',
    };
  }
  if (bmi < 40) {
    return {
      label: 'Obesidad II',
      tone: 'rose',
      risk: 'Riesgo severo',
    };
  }
  return {
    label: 'Obesidad III',
    tone: 'rose',
    risk: 'Riesgo muy severo',
  };
}

/**
 * Riesgo cardiometabólico según circunferencia de cintura (criterios OMS / IDF).
 */
export function getWaistRisk(waistCm, sex) {
  const waist = Number(waistCm);
  if (!waist || waist <= 0) return null;

  if (sex === 'male') {
    if (waist < 94) {
      return { label: 'Riesgo bajo', tone: 'emerald', threshold: '< 94 cm' };
    }
    if (waist < 102) {
      return { label: 'Riesgo aumentado', tone: 'amber', threshold: '94 – 101.9 cm' };
    }
    return { label: 'Riesgo muy alto', tone: 'rose', threshold: '≥ 102 cm' };
  }

  // Female
  if (waist < 80) {
    return { label: 'Riesgo bajo', tone: 'emerald', threshold: '< 80 cm' };
  }
  if (waist < 88) {
    return { label: 'Riesgo aumentado', tone: 'amber', threshold: '80 – 87.9 cm' };
  }
  return { label: 'Riesgo muy alto', tone: 'rose', threshold: '≥ 88 cm' };
}

/**
 * Motor completo de cálculo clínico en tiempo real.
 */
export function calculateClinicalMetrics(patient, macros) {
  const weight = Math.max(1, Number(patient.weightKg) || 0);
  const heightCm = Math.max(50, Number(patient.heightCm) || 0);
  const heightM = heightCm / 100;
  const age = Math.max(1, Number(patient.age) || 0);
  const sex = patient.sex === 'female' ? 'female' : 'male';

  // 1. IMC & Peso saludable
  const bmi = heightM > 0 ? weight / (heightM * heightM) : 0;
  const bmiInfo = getBmiClassification(bmi);
  const healthyWeightMin = 18.5 * heightM * heightM;
  const healthyWeightMax = 24.9 * heightM * heightM;

  // 2. Riesgo por cintura (opcional)
  const waistRisk = getWaistRisk(patient.waistCm, sex);

  // 3. TMB simultánea: Mifflin-St Jeor & Harris-Benedict Revisada (Roza & Shizgal 1984)
  const tmbMifflin =
    sex === 'male'
      ? 10 * weight + 6.25 * heightCm - 5 * age + 5
      : 10 * weight + 6.25 * heightCm - 5 * age - 161;

  const tmbHarris =
    sex === 'male'
      ? 88.362 + 13.397 * weight + 4.799 * heightCm - 5.677 * age
      : 447.593 + 9.247 * weight + 3.098 * heightCm - 4.33 * age;

  const activeTmb = patient.bmrFormula === 'harris' ? tmbHarris : tmbMifflin;

  // 4. GET & Calorías Objetivo
  const activityObj =
    ACTIVITY_LEVELS.find((a) => a.id === patient.activityLevel) || ACTIVITY_LEVELS[2];
  const get = activeTmb * activityObj.factor;

  const goalPct = Number(patient.goalAdjustmentPct) || 0;
  const targetCalories = Math.max(0, Math.round(get * (1 + goalPct / 100)));

  // 5. Reparto de Macronutrientes (Carbs 4 kcal/g, Prot 4 kcal/g, Fat 9 kcal/g)
  const carbsKcal = targetCalories * (macros.carbs / 100);
  const proteinKcal = targetCalories * (macros.protein / 100);
  const fatKcal = targetCalories * (macros.fat / 100);

  const carbsGrams = carbsKcal / 4;
  const proteinGrams = proteinKcal / 4;
  const fatGrams = fatKcal / 9;

  return {
    bmi,
    bmiInfo,
    healthyWeightMin,
    healthyWeightMax,
    waistRisk,
    tmbMifflin: Math.round(tmbMifflin),
    tmbHarris: Math.round(tmbHarris),
    activeTmb: Math.round(activeTmb),
    activityFactor: activityObj.factor,
    activityLabel: activityObj.label,
    get: Math.round(get),
    targetCalories,
    kcalDelta: targetCalories - Math.round(get),
    macroBreakdown: {
      carbs: {
        pct: macros.carbs,
        kcal: Math.round(carbsKcal),
        grams: Math.round(carbsGrams),
        gPerKg: weight > 0 ? carbsGrams / weight : 0,
      },
      protein: {
        pct: macros.protein,
        kcal: Math.round(proteinKcal),
        grams: Math.round(proteinGrams),
        gPerKg: weight > 0 ? proteinGrams / weight : 0,
      },
      fat: {
        pct: macros.fat,
        kcal: Math.round(fatKcal),
        grams: Math.round(fatGrams),
        gPerKg: weight > 0 ? fatGrams / weight : 0,
      },
    },
  };
}

/**
 * Rebalancea los 3 sliders de macros para que siempre sumen exactamente 100%.
 */
export function rebalanceMacros(changedKey, rawValue, current) {
  const keys = ['carbs', 'protein', 'fat'];
  const otherKeys = keys.filter((k) => k !== changedKey);
  const clamped = Math.max(5, Math.min(90, Math.round(Number(rawValue) || 0)));
  const remaining = 100 - clamped;

  const otherA = otherKeys[0];
  const otherB = otherKeys[1];
  const currentOtherSum = current[otherA] + current[otherB];

  let nextA;
  let nextB;

  if (currentOtherSum <= 0) {
    nextA = Math.floor(remaining / 2);
    nextB = remaining - nextA;
  } else {
    nextA = Math.round((current[otherA] / currentOtherSum) * remaining);
    nextA = Math.max(5, Math.min(remaining - 5, nextA));
    nextB = remaining - nextA;
  }

  return {
    ...current,
    [changedKey]: clamped,
    [otherA]: nextA,
    [otherB]: nextB,
  };
}
