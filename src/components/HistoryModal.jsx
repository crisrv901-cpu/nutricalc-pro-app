import React, { useRef, useState } from 'react';
import { ArrowUpRight, Download, History, Lock, Trash2, Upload, X } from 'lucide-react';
import { FREE_PATIENT_LIMIT } from '../utils/storage';

export default function HistoryModal({
  patients,
  isPro,
  onLoadPatient,
  onDeletePatient,
  onImportPatients,
  onClose,
  onOpenLicense,
}) {
  const fileInputRef = useRef(null);
  const [backupError, setBackupError] = useState('');

  const handleExportBackup = () => {
    const payload = {
      app: 'NutriCalc',
      version: 1,
      exportedAt: new Date().toISOString(),
      patients,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nutricalc-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupError('');

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed?.patients;
      if (!Array.isArray(list)) {
        setBackupError('El archivo no tiene un formato de respaldo válido.');
        return;
      }
      const valid = list.filter(
        (item) => item && typeof item === 'object' && item.id && item.patient && item.summary
      );
      if (valid.length === 0) {
        setBackupError('No se encontraron evaluaciones válidas en el archivo.');
        return;
      }
      onImportPatients(valid);
    } catch {
      setBackupError('No se pudo leer el archivo JSON seleccionado.');
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Historial Local de Pacientes
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isPro
                  ? `${patients.length} pacientes guardados (Ilimitado · Pro)`
                  : `${patients.length} de ${FREE_PATIENT_LIMIT} pacientes disponibles (Plan Lite)`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-3">
          {patients.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Aún no hay evaluaciones guardadas
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Usa el botón “Guardar evaluación en Historial” en el panel izquierdo.
              </p>
            </div>
          ) : (
            patients.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.patient.name || 'Paciente sin nombre'}
                    </p>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-semibold">
                      {item.summary.targetCalories} kcal
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.patient.weightKg} kg · IMC {item.summary.bmi.toFixed(1)} (
                    {item.summary.bmiLabel}) · Guardado el{' '}
                    {new Date(item.updatedAt).toLocaleDateString('es-ES')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadPatient(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Cargar
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePatient(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 cursor-pointer"
                    title="Eliminar registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}

          {!isPro && patients.length >= FREE_PATIENT_LIMIT && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                    Límite gratuito alcanzado ({FREE_PATIENT_LIMIT} pacientes)
                  </p>
                  <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
                    Activa tu Licencia Pro para guardar pacientes ilimitados en consulta.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLicense();
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Activar Pro
              </button>
            </div>
          )}
        </div>

        {/* Respaldo Local Preventivo (.json) */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {backupError ? (
              <span className="text-rose-600 dark:text-rose-400 font-medium">{backupError}</span>
            ) : (
              <span>Respaldo preventivo en tu dispositivo</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={patients.length === 0}
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-medium transition cursor-pointer disabled:cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar Respaldo (.json)
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar Respaldo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
