import React, { useState } from 'react';
import {
  FileDown,
  Share2,
  Printer,
  Scale,
  HeartPulse,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import MacroDonutChart from './MacroDonutChart';
import { CLINICAL_GOALS } from '../utils/clinicalCalculations';
import { exportClinicalReportPdf } from '../utils/pdfExport';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const TONE_BADGE_MAP = {
  emerald:
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800',
  sky: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-800',
  amber:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800',
  orange:
    'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800',
  rose: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800',
  slate:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export default function ReportPreviewPanel({ patient, metrics, specialist, isPro }) {
  const goalObj =
    CLINICAL_GOALS.find((g) => g.id === patient.goalId) || CLINICAL_GOALS[0];
  const goalPct = Number(patient.goalAdjustmentPct) || 0;
  const goalSign = goalPct > 0 ? `+${goalPct}%` : `${goalPct}%`;

  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const bmiBarPercent = Math.min(100, Math.max(0, ((metrics.bmi - 15) / (42 - 15)) * 100));

  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await exportClinicalReportPdf({ patient, metrics, specialist, isPro });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl({ patient, metrics, specialist });

  return (
    <div className="space-y-4 lg:sticky lg:top-22">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-[#111827] border border-[#CBD5E1] dark:border-slate-800 rounded-2xl p-3.5 shadow-2xs">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#115E59] dark:text-teal-400">
            Plan e Informe Clínico
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Desglose de macros, observaciones y exportación A4
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
            title="Imprimir informe en A4"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#115E59] dark:hover:opacity-90 disabled:opacity-60 text-white text-xs font-semibold transition shadow-2xs cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            {isExportingPdf ? 'Generando PDF...' : 'Guardar PDF'}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-teal-600/30 bg-teal-50 dark:bg-teal-950/50 text-[#115E59] dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/50 text-xs font-semibold transition"
          >
            <Share2 className="w-4 h-4" />
            Enviar por WhatsApp
          </a>
        </div>
      </div>

      {/* Clinical Sheet Card */}
      <div className="print-card rounded-2xl border border-[#CBD5E1] dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xs overflow-hidden">
        {/* Top clinical accent */}
        <div className="h-1.5 bg-[#115E59]" />

        <div className="p-5 sm:p-6 space-y-6">
          {/* Specialist & Patient Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              {isPro && specialist?.logoBase64 ? (
                <img
                  src={specialist.logoBase64}
                  alt="Logo especialista"
                  className="w-12 h-12 rounded-xl object-contain border border-slate-200 dark:border-slate-700 bg-white p-1"
                />
              ) : null}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {specialist?.name || 'Especialista en Nutrición'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {specialist?.specialty}
                </p>
                {specialist?.phone && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    {specialist.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="sm:text-right">
              <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                {patient.name || 'Paciente sin nombre'}
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {patient.age} años · {patient.sex === 'female' ? 'Femenino' : 'Masculino'} ·{' '}
                {patient.weightKg} kg · {patient.heightCm} cm
              </p>
            </div>
          </div>

          {/* IMC & Cintura */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Scale className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Índice de Masa Corporal
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                    TONE_BADGE_MAP[metrics.bmiInfo.tone]
                  }`}
                >
                  {metrics.bmiInfo.label}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {metrics.bmi.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">kg/m²</span>
              </div>

              {/* Semáforo visual */}
              <div className="mt-3">
                <div className="h-2 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700 relative">
                  <div className="h-full bg-sky-400 w-[13%]" />
                  <div className="h-full bg-emerald-500 w-[24%]" />
                  <div className="h-full bg-amber-400 w-[19%]" />
                  <div className="h-full bg-orange-500 w-[18%]" />
                  <div className="h-full bg-rose-500 w-[26%]" />
                </div>
                <div className="relative h-2">
                  <div
                    className="absolute -top-2.5 w-3 h-3 rounded-full bg-slate-900 dark:bg-white border-2 border-white dark:border-slate-900 shadow-sm -translate-x-1/2 transition-all duration-300"
                    style={{ left: `${bmiBarPercent}%` }}
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                Peso saludable est.:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {metrics.healthyWeightMin.toFixed(1)} – {metrics.healthyWeightMax.toFixed(1)} kg
                </strong>
              </p>
            </div>

            {/* Riesgo Cardiometabólico + Calorías Objetivo */}
            <div className="flex flex-col justify-between gap-3">
              <div className="p-4 rounded-xl bg-emerald-600 text-white shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-100">
                    <Sparkles className="w-3.5 h-3.5" />
                    Calorías Objetivo
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
                    {goalObj.label} ({goalSign})
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5 mt-1.5">
                  <span className="text-3xl font-extrabold tracking-tight">
                    {metrics.targetCalories}
                  </span>
                  <span className="text-xs font-medium text-emerald-100">kcal/día</span>
                </div>
                <p className="text-[11px] text-emerald-100 mt-1">
                  {metrics.kcalDelta === 0
                    ? 'Equilibrio normocalórico respecto al GET'
                    : `${metrics.kcalDelta > 0 ? '+' : ''}${metrics.kcalDelta} kcal/día respecto al GET (${metrics.get} kcal)`}
                </p>
              </div>

              {metrics.waistRisk && (
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        Cintura ({patient.waistCm} cm)
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Ref. OMS: {metrics.waistRisk.threshold}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                      TONE_BADGE_MAP[metrics.waistRisk.tone]
                    }`}
                  >
                    {metrics.waistRisk.label}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* TMB & GET Summary */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  TMB Mifflin
                </p>
                {patient.bmrFormula === 'mifflin' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {metrics.tmbMifflin}{' '}
                <span className="text-[11px] font-normal text-slate-500">kcal</span>
              </p>
            </div>

            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  TMB Harris-B.
                </p>
                {patient.bmrFormula === 'harris' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {metrics.tmbHarris}{' '}
                <span className="text-[11px] font-normal text-slate-500">kcal</span>
              </p>
            </div>

            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                GET (×{metrics.activityFactor})
              </p>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {metrics.get}{' '}
                <span className="text-[11px] font-normal text-slate-500">kcal</span>
              </p>
            </div>
          </div>

          {/* Gráfico de Dona + Desglose */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              Distribución de Macronutrientes
            </h4>
            <MacroDonutChart
              targetCalories={metrics.targetCalories}
              macroBreakdown={metrics.macroBreakdown}
            />
          </div>

          {/* Observaciones y Recomendaciones Preview */}
          {patient.notes?.trim() && (
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1.5">
                Observaciones y Recomendaciones Nutricionales
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {patient.notes}
              </p>
            </div>
          )}

          {!isPro && (
            <p className="text-center text-[11px] italic text-slate-400 dark:text-slate-500 pt-1">
              Generado con NutriCalc Lite · El PDF incluirá marca de agua discreta
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
