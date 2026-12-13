import React, { useMemo, useState } from 'react';
import {
  Calendar,
  History,
  KeyRound,
  Moon,
  PieChart,
  Scale,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react';
import VitaKitLogo from './VitaKitLogo';
import { FREE_PATIENT_LIMIT } from '../utils/storage';

export default function Header({
  isPro,
  licenseHolder,
  specialistName,
  patientName,
  patients,
  patientCount,
  theme,
  activeTab,
  onSelectTab,
  onLoadPatient,
  onToggleTheme,
  onOpenSpecialist,
  onOpenHistory,
  onOpenLicense,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('es-ES', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return patients
      .filter((item) => {
        const name = (item.patient?.name || '').toLowerCase();
        const dateEs = new Date(item.updatedAt).toLocaleDateString('es-ES').toLowerCase();
        const isoDate = (item.updatedAt || '').slice(0, 10).toLowerCase();
        return name.includes(q) || dateEs.includes(q) || isoDate.includes(q);
      })
      .slice(0, 6);
  }, [patients, searchQuery]);

  const tabletTabs = [
    { id: 'evaluation', label: 'Evaluar', icon: Scale },
    { id: 'report', label: 'Macros y Plan', icon: PieChart },
    { id: 'history', label: 'Historial', icon: History },
    { id: 'profile', label: 'Perfil y Licencia', icon: ShieldCheck },
  ];

  const handleTabletTabClick = (tabId) => {
    if (tabId === 'history') {
      onOpenHistory();
      return;
    }
    if (tabId === 'profile') {
      onOpenSpecialist();
      return;
    }
    onSelectTab(tabId);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#CBD5E1] dark:border-slate-800 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-3">
        {/* Top Meta Strip: Fecha + Contexto + Acciones compactas */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-[#115E59] dark:text-teal-400" />
              <span className="capitalize">{todayLabel}</span>
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 truncate">
              <UserCheck className="w-3.5 h-3.5 text-[#0369A1] dark:text-sky-400 shrink-0" />
              <span className="truncate">
                {specialistName || 'Especialista'} · Paciente:{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  {patientName?.trim() || 'Sin nombre'}
                </strong>
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isPro ? (
              <button
                type="button"
                onClick={onOpenLicense}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-[#115E59] border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800 max-w-[220px] cursor-pointer"
                title={licenseHolder ? `Licencia Pro · ${licenseHolder}` : 'Licencia Pro'}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {licenseHolder ? `Licencia Pro · ${licenseHolder}` : 'Licencia Pro'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLicense}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0F172A] dark:bg-[#115E59] text-white hover:opacity-90 transition cursor-pointer"
              >
                <KeyRound className="w-3 h-3" />
                Activar Pro
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSpecialist}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 font-medium transition cursor-pointer"
              title="Perfil del especialista"
            >
              <UserCog className="w-3.5 h-3.5" />
              <span>Especialista</span>
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 font-medium transition cursor-pointer"
              title="Historial de pacientes"
            >
              <History className="w-3.5 h-3.5 text-[#115E59] dark:text-teal-400" />
              <span>{isPro ? patientCount : `${patientCount}/${FREE_PATIENT_LIMIT}`}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-1.5 rounded-full border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/70 transition cursor-pointer"
              aria-label="Cambiar tema"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Main Header Row: Logo + Instant Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <VitaKitLogo className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] dark:text-white truncate">
                VitaKit NutriCalc
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Evaluación Nutricional y Antropometría
              </p>
            </div>
          </div>

          {/* Búsqueda instantánea */}
          <div className="relative w-full md:w-80 lg:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Buscar evaluación de paciente por nombre o fecha..."
              className="w-full h-10 pl-10 pr-8 rounded-2xl border border-[#CBD5E1] dark:border-slate-700 bg-[#F1F5F9] dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#115E59]/30 focus:border-[#115E59] transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {searchOpen && searchQuery.trim() && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-2xl border border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#111827] shadow-lg overflow-hidden z-40">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    No se encontraron evaluaciones para “{searchQuery}”.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                    {searchResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            onLoadPatient(item);
                            setSearchQuery('');
                            setSearchOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {item.patient?.name || 'Paciente sin nombre'}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {new Date(item.updatedAt).toLocaleDateString('es-ES')} · IMC{' '}
                              {item.summary?.bmi?.toFixed(1)}
                            </p>
                          </div>
                          <span className="text-[11px] font-bold text-[#115E59] dark:text-teal-400 shrink-0">
                            {item.summary?.targetCalories} kcal
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tablet Navigation Bar (768px - 1023px) */}
        <nav
          aria-label="Navegación tablet"
          className="hidden md:flex lg:hidden items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800"
        >
          {tabletTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabletTabClick(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0F172A] text-white dark:bg-[#115E59]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
