import React, { useMemo } from 'react';
import { Activity, Flame, PieChart, Scale } from 'lucide-react';

const BMI_TONE_CLASSES = {
  emerald:
    'bg-teal-50 text-[#115E59] border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  sky: 'bg-sky-50 text-[#0369A1] border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  amber:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  orange:
    'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
  rose: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
  slate:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export default function KpiSummaryGrid({ patient, metrics, patients }) {
  const goalPct = Number(patient.goalAdjustmentPct) || 0;
  const goalSign = goalPct > 0 ? `+${goalPct}%` : `${goalPct}%`;
  const formulaLabel =
    patient.bmrFormula === 'harris' ? 'Harris-Benedict' : 'Mifflin-St Jeor';

  const { carbs, protein, fat } = metrics.macroBreakdown;

  // Sparkline cronológico de evolución de peso / IMC de izquierda a derecha
  const sparkline = useMemo(() => {
    const ordered = [...patients]
      .filter((p) => Number(p?.patient?.weightKg) > 0)
      .sort((a, b) => new Date(a.updatedAt || 0) - new Date(b.updatedAt || 0))
      .slice(-8);

    if (ordered.length < 2) return null;

    const weights = ordered.map((item) => Number(item.patient.weightKg));
    const min = Math.min(...weights);
    const max = Math.max(...weights);
    const span = max - min || 1;
    const width = 120;
    const height = 28;
    const pad = 3;

    const points = weights
      .map((w, idx) => {
        const x = pad + (idx / (weights.length - 1)) * (width - pad * 2);
        const y = height - pad - ((w - min) / span) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return {
      points,
      firstWeight: weights[0],
      lastWeight: weights[weights.length - 1],
    };
  }, [patients]);

  return (
    <section
      aria-label="Resumen nutricional clínico"
      className="no-print grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-4 lg:gap-5"
    >
      {/* 1. IMC Actual */}
      <article className="rounded-2xl bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            IMC Actual
          </span>
          <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#115E59] dark:text-teal-400 flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </span>
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {metrics.bmi.toFixed(1)}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              kg/m²
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                BMI_TONE_CLASSES[metrics.bmiInfo.tone] || BMI_TONE_CLASSES.slate
              }`}
            >
              {metrics.bmiInfo.label}
            </span>
          </div>
        </div>
      </article>

      {/* 2. TMB */}
      <article className="rounded-2xl bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            TMB (Basal)
          </span>
          <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0369A1] dark:text-sky-400 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </span>
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {metrics.activeTmb}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              kcal/día
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            Fórmula: {formulaLabel}
          </p>
        </div>
      </article>

      {/* 3. Meta Calórica (GET) */}
      <article className="rounded-2xl bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Meta Calórica (GET)
          </span>
          <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#115E59] dark:text-teal-400 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" />
          </span>
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#115E59] dark:text-teal-400">
              {metrics.targetCalories}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              kcal/día
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            GET {metrics.get} kcal · Ajuste {goalSign}
          </p>
        </div>
      </article>

      {/* 4. Distribución Macros + Sparkline */}
      <article className="rounded-2xl bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Distribución Macros
          </span>
          <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0369A1] dark:text-sky-400 flex items-center justify-center shrink-0">
            <PieChart className="w-4 h-4" />
          </span>
        </div>
        <div>
          <p className="text-sm sm:text-base font-bold tracking-tight text-[#0F172A] dark:text-white">
            P {protein.grams}g · C {carbs.grams}g · G {fat.grams}g
          </p>
          {sparkline ? (
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <svg
                viewBox="0 0 120 28"
                className="w-24 h-6 overflow-visible"
                aria-label="Evolución cronológica de peso"
              >
                <polyline
                  fill="none"
                  stroke="#115E59"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkline.points}
                />
              </svg>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {sparkline.firstWeight}→{sparkline.lastWeight} kg
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {protein.pct}% P · {carbs.pct}% C · {fat.pct}% G
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
