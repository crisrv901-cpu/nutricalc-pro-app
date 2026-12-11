import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardList, FileText } from 'lucide-react';
import Header from './components/Header';
import EvaluationPanel from './components/EvaluationPanel';
import ReportPreviewPanel from './components/ReportPreviewPanel';
import SpecialistModal from './components/SpecialistModal';
import HistoryModal from './components/HistoryModal';
import LicenseModal from './components/LicenseModal';
import { calculateClinicalMetrics } from './utils/clinicalCalculations';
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
        params.delete('titular');
        params.delete('clave');
        const remaining = params.toString();
        const cleanUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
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
      setActiveModal('license');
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
    setMobileTab('evaluation');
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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        isPro={license.active}
        licenseHolder={license.holder}
        patientCount={patients.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenSpecialist={() => setActiveModal('specialist')}
        onOpenHistory={() => setActiveModal('history')}
        onOpenLicense={() => setActiveModal('license')}
      />

      {/* Mobile Quick Tabs */}
      <div className="lg:hidden sticky top-16 z-20 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 py-2">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMobileTab('evaluation')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              mobileTab === 'evaluation'
                ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Evaluación
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('report')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              mobileTab === 'report'
                ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileText className="w-4 h-4" />
            Informe ({metrics.targetCalories} kcal)
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-6 ${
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
            className={`lg:col-span-6 ${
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

      {/* Modals */}
      {activeModal === 'specialist' && (
        <SpecialistModal
          specialist={specialist}
          isPro={license.active}
          onSave={handleSaveSpecialist}
          onClose={() => setActiveModal(null)}
          onOpenLicense={() => setActiveModal('license')}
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
          onOpenLicense={() => setActiveModal('license')}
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
