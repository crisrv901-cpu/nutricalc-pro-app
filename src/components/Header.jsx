import React from 'react';
import {
  Activity,
  History,
  KeyRound,
  Moon,
  ShieldCheck,
  Sun,
  UserCog,
} from 'lucide-react';
import { FREE_PATIENT_LIMIT } from '../utils/storage';

export default function Header({
  isPro,
  licenseHolder,
  patientCount,
  theme,
  onToggleTheme,
  onOpenSpecialist,
  onOpenHistory,
  onOpenLicense,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
                NutriCalc
              </h1>
              {isPro ? (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 max-w-[210px] truncate"
                  title={licenseHolder ? `Licencia Pro · ${licenseHolder}` : 'Licencia Pro'}
                >
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {licenseHolder ? `Licencia Pro · ${licenseHolder}` : 'Licencia Pro'}
                  </span>
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  Lite
                </span>
              )}
            </div>
            <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
              Evaluación Clínica IMC, TMB y Macronutrientes
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 transition cursor-pointer"
            title="Historial de pacientes"
          >
            <History className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden md:inline">Historial</span>
            <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700 text-[11px] font-bold">
              {isPro ? patientCount : `${patientCount}/${FREE_PATIENT_LIMIT}`}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSpecialist}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 transition cursor-pointer"
            title="Perfil del especialista"
          >
            <UserCog className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span className="hidden md:inline">Especialista</span>
          </button>

          <button
            type="button"
            onClick={onOpenLicense}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              isPro
                ? 'border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-900 dark:bg-emerald-600 text-white hover:bg-slate-800 dark:hover:bg-emerald-500 shadow-xs'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isPro ? 'Licencia Pro' : 'Activar Licencia Pro'}
            </span>
            <span className="sm:hidden">{isPro ? 'Pro' : 'Pro'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/70 transition cursor-pointer"
            aria-label="Cambiar tema"
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro para consulta'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
