import { CLINICAL_GOALS } from './clinicalCalculations';

export function buildWhatsAppUrl({ patient, metrics, specialist }) {
  const goalObj = CLINICAL_GOALS.find((g) => g.id === patient.goalId) || CLINICAL_GOALS[0];
  const goalPct = Number(patient.goalAdjustmentPct) || 0;
  const goalSign = goalPct > 0 ? `+${goalPct}%` : `${goalPct}%`;
  const formulaName =
    patient.bmrFormula === 'harris' ? 'Harris-Benedict (rev.)' : 'Mifflin-St Jeor';

  const lines = [
    `*INFORME NUTRICIONAL CLÍNICO*`,
    specialist?.name ? `Especialista: ${specialist.name}` : null,
    specialist?.specialty ? `${specialist.specialty}` : null,
    ``,
    `*Paciente:* ${patient.name || 'Sin nombre'} (${patient.age} años)`,
    `*Antropometría:* ${patient.weightKg} kg · ${patient.heightCm} cm`,
    `*IMC:* ${metrics.bmi.toFixed(1)} kg/m² (${metrics.bmiInfo.label})`,
    `*Peso saludable est.:* ${metrics.healthyWeightMin.toFixed(1)} – ${metrics.healthyWeightMax.toFixed(1)} kg`,
    metrics.waistRisk
      ? `*Cintura:* ${patient.waistCm} cm (${metrics.waistRisk.label})`
      : null,
    ``,
    `*Requerimiento Energético (${formulaName}):*`,
    `• TMB: ${metrics.activeTmb} kcal/día`,
    `• GET (${metrics.activityLabel}): ${metrics.get} kcal/día`,
    `• *Calorías Objetivo (${goalObj.label} ${goalSign}): ${metrics.targetCalories} kcal/día*`,
    ``,
    `*Distribución Diaria de Macronutrientes:*`,
    `• Carbohidratos (${metrics.macroBreakdown.carbs.pct}%): *${metrics.macroBreakdown.carbs.grams} g/día* (${metrics.macroBreakdown.carbs.gPerKg.toFixed(1)} g/kg)`,
    `• Proteínas (${metrics.macroBreakdown.protein.pct}%): *${metrics.macroBreakdown.protein.grams} g/día* (${metrics.macroBreakdown.protein.gPerKg.toFixed(1)} g/kg)`,
    `• Lípidos (${metrics.macroBreakdown.fat.pct}%): *${metrics.macroBreakdown.fat.grams} g/día* (${metrics.macroBreakdown.fat.gPerKg.toFixed(1)} g/kg)`,
    patient.notes?.trim() ? `\n*Recomendaciones:*\n${patient.notes.trim()}` : null,
  ].filter(Boolean);

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/?text=${text}`;
}
