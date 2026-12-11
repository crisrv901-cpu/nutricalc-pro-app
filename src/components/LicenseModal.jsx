import React, { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, Sparkles, X } from 'lucide-react';
import { validateLicense } from '../utils/storage';

export default function LicenseModal({ license, onActivate, onDeactivate, onClose }) {
  const [holder, setHolder] = useState(license.holder || '');
  const [inputKey, setInputKey] = useState(license.key || '');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanHolder = holder.trim();
    const cleanKey = inputKey.trim().toUpperCase();

    if (!cleanHolder || !cleanKey) {
      setError('Ingresa tanto el correo o nombre del titular como la clave de licencia.');
      return;
    }

    setIsChecking(true);
    setError('');
    try {
      const result = await validateLicense(cleanHolder, cleanKey);
      if (!result.valid) {
        setError(
          result.error ||
            'La clave no coincide con el titular ingresado. Verifica que el correo o nombre completo y la clave coincidan exactamente con tu compra.'
        );
        return;
      }
      onActivate(cleanHolder, cleanKey, result.source);
      onClose();
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {license.active ? 'Licencia Pro Activa' : 'Activar Licencia Pro'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {license.active ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-sm font-bold">Todas las funciones Pro desbloqueadas</span>
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-300/90">
                Titular: <strong>{license.holder}</strong>
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300/80">
                Clave activa: <strong className="font-mono">{license.key}</strong>
              </p>
              <button
                type="button"
                onClick={() => {
                  onDeactivate();
                  onClose();
                }}
                className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                Desactivar licencia en este dispositivo
              </button>
            </div>
          ) : (
            <>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ¿Qué incluye la Licencia Pro?
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Historial local ilimitado de pacientes
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Exportación PDF A4 sin marca de agua
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Logo, sello y firma personalizada del especialista
                  </li>
                </ul>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Correo electrónico o Nombre completo del titular
                  </label>
                  <input
                    type="text"
                    value={holder}
                    onChange={(e) => {
                      setHolder(e.target.value);
                      setError('');
                    }}
                    placeholder="ej. dra.valeria@clinica.com"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Clave de Licencia Pro
                  </label>
                  <input
                    type="text"
                    value={inputKey}
                    onChange={(e) => {
                      setInputKey(e.target.value);
                      setError('');
                    }}
                    placeholder="NUTRI-XXXX-XXXX-XXXX o clave de pasarela"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                  {error && <p className="text-xs text-rose-600 mt-1.5">{error}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isChecking}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
                >
                  {isChecking ? 'Validando licencia...' : 'Activar Licencia Pro'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
