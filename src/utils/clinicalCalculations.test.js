import { describe, expect, it } from 'vitest';
import {
  calculateClinicalMetrics,
  getBmiClassification,
  getWaistRisk,
  rebalanceMacros,
} from './clinicalCalculations';

describe('getBmiClassification', () => {
  it('handles invalid or non-positive values', () => {
    expect(getBmiClassification(0).label).toBe('Sin datos');
    expect(getBmiClassification(-5).label).toBe('Sin datos');
    expect(getBmiClassification(NaN).label).toBe('Sin datos');
  });

  it('classifies WHO BMI ranges accurately', () => {
    expect(getBmiClassification(17.9).label).toBe('Bajo peso');
    expect(getBmiClassification(22.0).label).toBe('Normopeso');
    expect(getBmiClassification(27.5).label).toBe('Sobrepeso');
    expect(getBmiClassification(32.0).label).toBe('Obesidad I');
    expect(getBmiClassification(37.0).label).toBe('Obesidad II');
    expect(getBmiClassification(41.2).label).toBe('Obesidad III');
  });
});

describe('getWaistRisk', () => {
  it('returns null when waist is omitted or zero', () => {
    expect(getWaistRisk('', 'female')).toBeNull();
    expect(getWaistRisk(0, 'male')).toBeNull();
  });

  it('evaluates male thresholds', () => {
    expect(getWaistRisk(90, 'male').label).toBe('Riesgo bajo');
    expect(getWaistRisk(98, 'male').label).toBe('Riesgo aumentado');
    expect(getWaistRisk(102, 'male').label).toBe('Riesgo muy alto');
  });

  it('evaluates female thresholds', () => {
    expect(getWaistRisk(76, 'female').label).toBe('Riesgo bajo');
    expect(getWaistRisk(84, 'female').label).toBe('Riesgo aumentado');
    expect(getWaistRisk(88, 'female').label).toBe('Riesgo muy alto');
  });
});

describe('calculateClinicalMetrics', () => {
  const baseFemale = {
    age: 31,
    sex: 'female',
    weightKg: 66,
    heightCm: 164,
    waistCm: 78,
    activityLevel: 'moderate',
    goalAdjustmentPct: -15,
    bmrFormula: 'mifflin',
  };

  const baseMacros = { carbs: 40, protein: 35, fat: 25 };

  it('computes BMI, healthy weight range, BMR, GET, and target calories (Mifflin-St Jeor)', () => {
    const res = calculateClinicalMetrics(baseFemale, baseMacros);

    // BMI = 66 / (1.64^2) = 24.5389...
    expect(res.bmi).toBeCloseTo(24.54, 2);
    expect(res.bmiInfo.label).toBe('Normopeso');
    expect(res.healthyWeightMin).toBeCloseTo(49.76, 1);
    expect(res.healthyWeightMax).toBeCloseTo(66.97, 1);

    // Mifflin female: 10*66 + 6.25*164 - 5*31 - 161 = 660 + 1025 - 155 - 161 = 1369
    expect(res.tmbMifflin).toBe(1369);
    expect(res.activeTmb).toBe(1369);

    // GET = 1369 * 1.55 = 2121.95 -> 2122
    expect(res.get).toBe(2122);
    // Target = round(2121.95 * 0.85) = 1804
    expect(res.targetCalories).toBe(1804);
    expect(res.kcalDelta).toBe(1804 - 2122);
  });

  it('supports Harris-Benedict revised formula for males', () => {
    const malePatient = {
      age: 30,
      sex: 'male',
      weightKg: 80,
      heightCm: 180,
      waistCm: 90,
      activityLevel: 'active',
      goalAdjustmentPct: 10,
      bmrFormula: 'harris',
    };

    const res = calculateClinicalMetrics(malePatient, baseMacros);
    // Harris male: 88.362 + 13.397*80 + 4.799*180 - 5.677*30 = 1853.632 -> 1854
    expect(res.tmbHarris).toBe(1854);
    expect(res.activeTmb).toBe(1854);
    expect(res.activityFactor).toBe(1.725);
  });

  it('calculates macro grams, kcal, and g/kg consistently', () => {
    const res = calculateClinicalMetrics(baseFemale, baseMacros);
    const { carbs, protein, fat } = res.macroBreakdown;

    expect(carbs.pct + protein.pct + fat.pct).toBe(100);
    expect(carbs.grams).toBe(Math.round((res.targetCalories * 0.4) / 4));
    expect(protein.grams).toBe(Math.round((res.targetCalories * 0.35) / 4));
    expect(fat.grams).toBe(Math.round((res.targetCalories * 0.25) / 9));
    expect(protein.gPerKg).toBeCloseTo((res.targetCalories * 0.35) / 4 / 66, 4);
  });
});

describe('rebalanceMacros', () => {
  it('always keeps the three macro percentages summing to 100%', () => {
    const start = { carbs: 40, protein: 35, fat: 25 };
    const updated = rebalanceMacros('protein', 45, start);
    expect(updated.protein).toBe(45);
    expect(updated.carbs + updated.protein + updated.fat).toBe(100);
  });

  it('clamps extreme values between 5% and 90%', () => {
    const start = { carbs: 40, protein: 35, fat: 25 };
    const high = rebalanceMacros('carbs', 99, start);
    expect(high.carbs).toBe(90);
    expect(high.carbs + high.protein + high.fat).toBe(100);

    const low = rebalanceMacros('fat', 1, start);
    expect(low.fat).toBe(5);
    expect(low.carbs + low.protein + low.fat).toBe(100);
  });
});
