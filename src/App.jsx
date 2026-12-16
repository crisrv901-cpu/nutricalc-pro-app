import React, { useEffect, useMemo, useRef, useState } from 'react';
import { History, PieChart, Scale, ShieldCheck } from 'lucide-react';
import Header from './components/Header';
import QuickActionsBar from './components/QuickActionsBar';
import KpiSummaryGrid from './components/KpiSummaryGrid';
import EvaluationPanel from './components/EvaluationPanel';
import ReportPreviewPanel from './components/ReportPreviewPanel';
import SpecialistModal from './components/SpecialistModal';
import HistoryModal from './components/HistoryModal';
import LicenseModal from './components/LicenseModal';
import { calculateClinicalMetrics } from './utils/clinicalCalculations';
import { exportClinicalReportPdf } from './utils/pdfExport';
import { buildWhatsAppUrl } from './utils/whatsapp';
import {
  clearLicense,
  DEFAULT_MACROS,
  DEFAULT_PATIENT,
  FREE_PATIENT_LIMIT,
  isOfflineLicenseKey,
  loadLicense,
  loadPatients,
  loadSpecialist,
  loadTheme,
  saveLicense,
  savePatients,
  saveSpecialist,
  saveTheme,
  validateLicense,
  validateOfflineLicense,
} from './utils/storage';

export default function App() {
  const [theme, setTheme] = useState(loadTheme);
  const [specialist, setSpecialist] = useState(loadSpecialist);
  const [patients, setPatients] = useState(loadPatients);
  const [license, setLicense] = useState(loadLicense);

  const [patient, setPatient] = useState(DEFAULT_PATIENT);
  const [macros, setMacros] = useState(DEFAULT_MACROS);

  const [mobileTab, setMobileTab] = useState('evaluation');
  const [activeModal, setActiveModal] = useState(null); // 'specialist' | 'history' | 'license' | null
  const [toast, setToast] = useState(null);

  const stateRef = useRef({ activeModal: null, activeTab: 'evaluation' });
  stateRef.current = { activeModal, activeTab: mobileTab };
  const lastBackPressRef = useRef(0);

  const openModal = (modalName) => {
    window.history.pushState({ vitakitStep: Date.now() }, '', window.location.href);
    setActiveModal(modalName);
  };

  const selectTab = (tabId) => {
    if (tabId !== mobileTab) {
      window.history.pushState({ vitakitStep: Date.now() }, '', window.location.href);
    }
    setMobileTab(tabId);
  };

  // Guardia de historial anclada con useRef para el botón Atrás físico/gestual
  useEffect(() => {
    window.history.pushState({ vitakitAnchor: true }, '', window.location.href);

    const onPopState = () => {
      const current = stateRef.current;

      // Prioridad 1: Cerrar modales / vistas previas abiertas
      if (current.activeModal) {
        lastBackPressRef.current = 0;
        setActiveModal(null);
        window.history.pushState({ vitakitAnchor: true }, '', window.location.href);
        return;
      }

      // Prioridad 2: Volver de pestaña/sección secundaria a la principal
      if (current.activeTab !== 'evaluation') {
        lastBackPressRef.current = 0;
        setMobileTab('evaluation');
        window.history.pushState({ vitakitAnchor: true }, '', window.location.href);
        return;
      }

      // Prioridad 3: En pantalla principal, exigir doble toque en < 2s para salir
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        return;
      }

      lastBackPressRef.current = now;
      window.history.pushState({ vitakitAnchor: true }, '', window.location.href);
      showToast('Presiona Atrás nuevamente para salir', 'info');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Activación automática por Magic Link (?titular=...&clave=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const titular = params.get('titular')?.trim() || '';
    const clave = params.get('clave')?.trim() || '';
    if (!titular || !clave) return;

    let cancelled = false;
    validateLicense(titular, clave).then((result) => {
      if (cancelled) return;
      if (result.valid) {
        const next = saveLicense(titular, clave, result.source);
        setLicense(next);
        setActiveModal((prev) => (prev === 'license' ? null : prev));
        window.history.replaceState(
          window.history.state || { vitakitAnchor: true },
          document.title,
          window.location.pathname
        );
        showToast(`¡Licencia Pro activada automáticamente para ${next.holder}!`);
      } else {
        showToast(result.error || 'El enlace de activación no es válido.', 'warning');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Revalidación offline en segundo plano solo para claves locales (NUTRI- / PACKCLINICO-)
  useEffect(() => {
    if (!license.active || !isOfflineLicenseKey(license.key)) return;
    let cancelled = false;
    validateOfflineLicense(license.holder, license.key).then((valid) => {
      if (!cancelled && !valid) {
        setLicense(clearLicense());
      }
    });
    return () => {
      cancelled = true;
    };
  }, [license.active, license.holder, license.key]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const metrics = useMemo(
    () => calculateClinicalMetrics(patient, macros),
    [patient, macros]
  );

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleSaveSpecialist = (nextProfile) => {
    setSpecialist(nextProfile);
    saveSpecialist(nextProfile);
    showToast('Perfil del especialista guardado localmente.');
  };

  const handleSavePatient = () => {
    const isUpdating = Boolean(patient.id);
    if (!isUpdating && !license.active && patients.length >= FREE_PATIENT_LIMIT) {
      showToast(
        `Límite gratuito de ${FREE_PATIENT_LIMIT} pacientes alcanzado. Activa Licencia Pro.`,
        'warning'
      );
      openModal('license');
      return;
    }

    const recordId = patient.id || `pat_${Date.now()}`;
    const record = {
      id: recordId,
      updatedAt: new Date().toISOString(),
      patient: { ...patient, id: recordId },
      macros: { ...macros },
      summary: {
        bmi: metrics.bmi,
        bmiLabel: metrics.bmiInfo.label,
        targetCalories: metrics.targetCalories,
      },
    };

    const nextList = isUpdating
      ? patients.map((p) => (p.id === recordId ? record : p))
      : [record, ...patients];

    setPatients(nextList);
    savePatients(nextList);
    setPatient((prev) => ({ ...prev, id: recordId }));
    showToast(isUpdating ? 'Evaluación actualizada en historial.' : 'Paciente guardado en historial.');
  };

  const handleLoadPatient = (record) => {
    setPatient({ ...record.patient, id: record.id });
    setMacros(record.macros);
    selectTab('evaluation');
    showToast(`Evaluación de ${record.patient.name || 'paciente'} cargada.`);
  };

  const handleDeletePatient = (id) => {
    const nextList = patients.filter((p) => p.id !== id);
    setPatients(nextList);
    savePatients(nextList);
    if (patient.id === id) {
      setPatient((prev) => ({ ...prev, id: null }));
    }
    showToast('Registro eliminado del historial.');
  };

  const handleImportPatients = (importedRecords) => {
    const byId = new Map(patients.map((p) => [p.id, p]));
    importedRecords.forEach((rec) => {
      byId.set(rec.id, rec);
    });
    const nextList = Array.from(byId.values()).sort(
      (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
    );
    setPatients(nextList);
    savePatients(nextList);
    showToast(`Respaldo importado: ${importedRecords.length} evaluaciones restauradas.`);
  };

  const handleResetNewPatient = () => {
    setPatient({ ...DEFAULT_PATIENT, id: null, name: '' });
    setMacros(DEFAULT_MACROS);
    showToast('Formulario listo para nuevo paciente.');
  };

  const handleActivateLicense = (holder, key, source = 'offline') => {
    const next = saveLicense(holder, key, source);
    setLicense(next);
    if (next.active) {
      showToast('¡Licencia Pro activada! Funciones completas desbloqueadas.');
    }
  };

  const handleDeactivateLicense = () => {
    setLicense(clearLicense());
    showToast('Licencia Pro desactivada en este dispositivo.');
  };

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl({ patient, metrics, specialist }),
    [patient, metrics, specialist]
  );

  const handleNewEvaluationFocus = () => {
    handleResetNewPatient();
    selectTab('evaluation');
    setTimeout(() => {
      document.getElementById('patient-name-input')?.focus();
    }, 60);
  };

  const handleFocusObservations = () => {
    selectTab('evaluation');
    setTimeout(() => {
      const textarea = document.getElementById('clinical-notes-textarea');
      if (textarea) {
        textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
        textarea.focus();
      }
    }, 80);
  };

  const handleQuickExportPdf = () => {
    exportClinicalReportPdf({ patient, metrics, specialist, isPro: license.active });
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        isPro={license.active}
        licenseHolder={license.holder}
        specialistName={specialist.name}
        patientName={patient.name}
        patients={patients}
        patientCount={patients.length}
        theme={theme}
        activeTab={mobileTab}
        onSelectTab={selectTab}
        onLoadPatient={handleLoadPatient}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSpecialist={() => openModal('specialist')}
        onOpenHistory={() => openModal('history')}
        onOpenLicense={() => openModal('license')}
      />

      {/* Main Clinical Workspace */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8 pb-24 md:pb-8 space-y-5 lg:space-y-6">
        <QuickActionsBar
          onNewEvaluation={handleNewEvaluationFocus}
          onFocusObservations={handleFocusObservations}
          onExportPdf={handleQuickExportPdf}
          whatsappUrl={whatsappUrl}
          onOpenHistory={() => openModal('history')}
        />

        <KpiSummaryGrid patient={patient} metrics={metrics} patients={patients} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`no-print lg:col-span-5 ${
              mobileTab === 'evaluation' ? 'block' : 'hidden lg:block'
            }`}
          >
            <EvaluationPanel
              patient={patient}
              onChangePatient={setPatient}
              macros={macros}
              onChangeMacros={setMacros}
              metrics={metrics}
              onSavePatient={handleSavePatient}
              onResetNewPatient={handleResetNewPatient}
            />
          </div>

          <div
            className={`print-only-full lg:col-span-7 ${
              mobileTab === 'report' ? 'block' : 'hidden lg:block'
            }`}
          >
            <ReportPreviewPanel
              patient={patient}
              metrics={metrics}
              specialist={specialist}
              isPro={license.active}
            />
          </div>
        </div>
      </main>

      {/* Mobile Floating Bottom Navigation (< 768px) */}
      <nav
        aria-label="Navegación móvil"
        className="no-print fixed bottom-3 inset-x-4 z-40 bg-slate-900 text-white rounded-full shadow-lg px-2 py-1.5 grid grid-cols-4 gap-1 md:hidden"
      >
        {[
          { id: 'evaluation', label: 'Evaluar', icon: Scale },
          { id: 'report', label: 'Macros y Plan', icon: PieChart },
          { id: 'history', label: 'Historial', icon: History },
          { id: 'profile', label: 'Perfil', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = mobileTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'history') {
                  openModal('history');
                  return;
                }
                if (item.id === 'profile') {
                  openModal('specialist');
                  return;
                }
                selectTab(item.id);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full text-[10px] font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-[#115E59] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {activeModal === 'specialist' && (
        <SpecialistModal
          specialist={specialist}
          isPro={license.active}
          onSave={handleSaveSpecialist}
          onClose={() => setActiveModal(null)}
          onOpenLicense={() => openModal('license')}
        />
      )}

      {activeModal === 'history' && (
        <HistoryModal
          patients={patients}
          isPro={license.active}
          onLoadPatient={handleLoadPatient}
          onDeletePatient={handleDeletePatient}
          onImportPatients={handleImportPatients}
          onClose={() => setActiveModal(null)}
          onOpenLicense={() => openModal('license')}
        />
      )}

      {activeModal === 'license' && (
        <LicenseModal
          license={license}
          onActivate={handleActivateLicense}
          onDeactivate={handleDeactivateLicense}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold bg-slate-900 text-white border-slate-700 dark:bg-emerald-600 dark:border-emerald-500">
          {toast.message}
        </div>
      )}
    </div>
  );
}
