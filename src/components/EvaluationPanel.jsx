import React from 'react';
import {
  Activity,
  Calculator,
  Flame,
  RotateCcw,
  Save,
  Sliders,
  Target,
  User,
} from 'lucide-react';
import {
  ACTIVITY_LEVELS,
  CLINICAL_GOALS,
  MACRO_PRESETS,
  rebalanceMacros,
} from '../utils/clinicalCalculations';

export default function EvaluationPanel({
  patient,
  onChangePatient,
  macros,
  onChangeMacros,
  metrics,
  onSavePatient,
  onResetNewPatient,
}) {
  const activeGoal =
    CLINICAL_GOALS.find((g) => g.id === patient.goalId) || CLINICAL_GOALS[0];

  const handleField = (field, value) => {
    onChangePatient((prev) => ({ ...prev, [field]: value }));
  };

  const handleGoalSelect = (goal) => {
    onChangePatient((prev) => ({
      ...prev,
      goalId: goal.id,
      goalAdjustmentPct: goal.defaultPct,
    }));
  };

  const handlePresetSelect = (preset) => {
    if (preset.id === 'custom') {
      onChangeMacros((prev) => ({ ...prev, presetId: 'custom' }));
      return;
    }
    onChangeMacros({
      presetId: preset.id,
      carbs: preset.carbs,
      protein: preset.protein,
      fat: preset.fat,
    });
  };

  const handleSliderChange = (key, val) => {
    onChangeMacros((prev) => ({
      ...rebalanceMacros(key, val, prev),
      presetId: 'custom',
    }));
  };

  return (
    <div className="space-y-5">
      {/* 1. Datos Antropométricos */}
      <section className="rounded-2xl border border-[#CBD5E1] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <User className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Datos Antropométricos del Paciente
            </h2>
          </div>
          {patient.id && (
            <button
              type="button"
              onClick={onResetNewPatient}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Nuevo
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Nombre del paciente
            </label>
            <input
              id="patient-name-input"
              type="text"
              value={patient.name}
              onChange={(e) => handleField('name', e.target.value)}
              placeholder="Ej. Camila Paredes"
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Sexo biológico
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'female', label: 'Femenino' },
                { id: 'male', label: 'Masculino' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleField('sex', opt.id)}
                  className={`h-11 sm:h-10 px-3 rounded-xl text-sm sm:text-xs font-semibold border transition cursor-pointer ${
                    patient.sex === opt.id
                      ? 'border-[#115E59] bg-[#115E59] text-white shadow-2xs'
                      : 'border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Edad (años)
            </label>
            <input
              type="number"
              min="5"
              max="110"
              value={patient.age}
              onChange={(e) => handleField('age', e.target.value)}
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Peso actual (kg)
            </label>
            <input
              type="number"
              step="0.1"
              min="20"
              max="300"
              value={patient.weightKg}
              onChange={(e) => handleField('weightKg', e.target.value)}
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Talla (cm)
            </label>
            <input
              type="number"
              step="0.5"
              min="90"
              max="240"
              value={patient.heightCm}
              onChange={(e) => handleField('heightCm', e.target.value)}
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span>Circunferencia de cintura (cm)</span>
              <span className="text-[11px] font-normal text-slate-400">
                Opcional · Riesgo cardiometabólico
              </span>
            </label>
            <input
              type="number"
              step="0.5"
              min="40"
              max="200"
              value={patient.waistCm}
              onChange={(e) => handleField('waistCm', e.target.value)}
              placeholder="Ej. 78"
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59]"
            />
          </div>
        </div>
      </section>

      {/* 2. Actividad Física y Objetivo Clínico */}
      <section className="rounded-2xl border border-[#CBD5E1] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-2xs space-y-5">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Nivel de Actividad Física (Factor GET)
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {ACTIVITY_LEVELS.map((lvl) => {
              const selected = patient.activityLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleField('activityLevel', lvl.id)}
                  title={lvl.description}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 ring-1 ring-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <p
                    className={`text-xs font-bold ${
                      selected
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {lvl.label}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    ×{lvl.factor}
                  </p>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {ACTIVITY_LEVELS.find((l) => l.id === patient.activityLevel)?.description}
          </p>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Objetivo Clínico y Ajuste Calórico
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CLINICAL_GOALS.map((goal) => {
              const selected = patient.goalId === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => handleGoalSelect(goal)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 ring-1 ring-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <p
                    className={`text-xs font-bold ${
                      selected
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {goal.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {goal.id === 'maintenance'
                      ? '0% (Neutro)'
                      : `${goal.defaultPct > 0 ? '+' : ''}${goal.defaultPct}% sugerido`}
                  </p>
                </button>
              );
            })}
          </div>

          {activeGoal.id !== 'maintenance' && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Ajuste calórico ({patient.goalAdjustmentPct > 0 ? '+' : ''}
                  {patient.goalAdjustmentPct}%)
                </span>
                <div className="flex items-center gap-1.5">
                  {activeGoal.presets.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleField('goalAdjustmentPct', pct)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                        Number(patient.goalAdjustmentPct) === pct
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600'
                      }`}
                    >
                      {pct > 0 ? `+${pct}%` : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                min={activeGoal.minPct}
                max={activeGoal.maxPct}
                step="1"
                value={patient.goalAdjustmentPct}
                onChange={(e) => handleField('goalAdjustmentPct', Number(e.target.value))}
                className="w-full clinical-slider text-emerald-600 bg-slate-200 dark:bg-slate-700"
              />
            </div>
          )}
        </div>
      </section>

      {/* 3. Fórmula TMB y Reparto de Macronutrientes */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-5">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Ecuación Predictiva de TMB
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                id: 'mifflin',
                title: 'Mifflin-St Jeor',
                badge: 'Por defecto',
                kcal: metrics.tmbMifflin,
              },
              {
                id: 'harris',
                title: 'Harris-Benedict revisada',
                badge: 'Roza & Shizgal',
                kcal: metrics.tmbHarris,
              },
            ].map((f) => {
              const selected = patient.bmrFormula === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleField('bmrFormula', f.id)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 ring-1 ring-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-bold ${
                        selected
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {f.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{f.badge}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {f.kcal}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">kcal/día</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Reparto de Macronutrientes (100%)
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
              <Flame className="w-3 h-3" />
              {macros.carbs + macros.protein + macros.fat}% Total
            </span>
          </div>

          {/* Presets rápidos */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {MACRO_PRESETS.map((preset) => {
              const selected = macros.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 ring-1 ring-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <p
                    className={`text-xs font-bold ${
                      selected
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {preset.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {preset.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Sliders sincronizados */}
          <div className="space-y-3.5">
            <MacroSliderRow
              label="Carbohidratos (4 kcal/g)"
              colorText="text-emerald-600 dark:text-emerald-400"
              badgeBg="bg-emerald-500"
              pct={metrics.macroBreakdown.carbs.pct}
              grams={metrics.macroBreakdown.carbs.grams}
              gPerKg={metrics.macroBreakdown.carbs.gPerKg}
              onChange={(val) => handleSliderChange('carbs', val)}
            />
            <MacroSliderRow
              label="Proteínas (4 kcal/g)"
              colorText="text-sky-600 dark:text-sky-400"
              badgeBg="bg-sky-500"
              pct={metrics.macroBreakdown.protein.pct}
              grams={metrics.macroBreakdown.protein.grams}
              gPerKg={metrics.macroBreakdown.protein.gPerKg}
              onChange={(val) => handleSliderChange('protein', val)}
            />
            <MacroSliderRow
              label="Lípidos / Grasas (9 kcal/g)"
              colorText="text-amber-600 dark:text-amber-400"
              badgeBg="bg-amber-500"
              pct={metrics.macroBreakdown.fat.pct}
              grams={metrics.macroBreakdown.fat.grams}
              gPerKg={metrics.macroBreakdown.fat.gPerKg}
              onChange={(val) => handleSliderChange('fat', val)}
            />
          </div>
        </div>
      </section>

      {/* 4. Observaciones y Recomendaciones del Especialista + Guardar */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-bold text-slate-900 dark:text-white">
            Observaciones y Recomendaciones del Especialista
          </label>
          {patient.notes?.trim() && (
            <button
              type="button"
              onClick={() => handleField('notes', '')}
              className="text-[11px] font-medium text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Chips de inserción rápida */}
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              chip: '+ Hidratación 2-2.5L/día',
              text: '• Mantener hidratación de 2 a 2.5 L de agua al día.',
            },
            {
              chip: '+ Fraccionar en 4-5 comidas',
              text: '• Fraccionar la alimentación en 4 a 5 tiempos de comida.',
            },
            {
              chip: '+ Priorizar fibra y vegetales',
              text: '• Priorizar vegetales, frutas enteras y fuentes de fibra en cada comida.',
            },
            {
              chip: '+ Control en 30 días',
              text: '• Próximo control antropométrico y ajuste de plan en 30 días.',
            },
          ].map((item) => (
            <button
              key={item.chip}
              type="button"
              onClick={() => {
                const current = (patient.notes || '').trimEnd();
                const next = current ? `${current}\n${item.text}` : item.text;
                handleField('notes', next);
              }}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition cursor-pointer"
            >
              {item.chip}
            </button>
          ))}
        </div>

        <textarea
          id="clinical-notes-textarea"
          rows={4}
          value={patient.notes}
          onChange={(e) => handleField('notes', e.target.value)}
          placeholder="Ej. Priorizar proteínas magras en cada comida, consumir 2.5 L de agua diarios, evitar ultraprocesados y azúcares añadidos..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59]"
        />

        <button
          type="button"
          onClick={onSavePatient}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-emerald-500 transition shadow-xs cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {patient.id ? 'Actualizar evaluación en Historial' : 'Guardar evaluación en Historial'}
        </button>
      </section>
    </div>
  );
}

function MacroSliderRow({ label, colorText, badgeBg, pct, grams, gPerKg, onChange }) {
  return (
    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${badgeBg}`} />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {label}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-900 dark:text-white">{grams} g/día</span>
          <span className="text-slate-400">·</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {gPerKg.toFixed(2)} g/kg
          </span>
          <span className={`font-extrabold ${colorText}`}>{pct}%</span>
        </div>
      </div>
      <input
        type="range"
        min="5"
        max="90"
        step="1"
        value={pct}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full clinical-slider bg-slate-200 dark:bg-slate-700 ${colorText}`}
      />
    </div>
  );
}
