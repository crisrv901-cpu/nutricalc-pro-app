import React, { useState } from 'react';
import { Lock, Trash2, Upload, UserCog, X } from 'lucide-react';

export default function SpecialistModal({
  specialist,
  isPro,
  onSave,
  onClose,
  onOpenLicense,
}) {
  const [form, setForm] = useState(specialist);

  const handleImageUpload = (field, file) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, [field]: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Perfil del Especialista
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Ej. Lic. Valeria Mendoza"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Especialidad y Colegiatura (CNP / Cédula)
            </label>
            <input
              type="text"
              value={form.specialty}
              onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))}
              placeholder="Ej. Nutricionista Clínica · CNP 6482"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Teléfono / Redes de contacto
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="Ej. +51 987 654 321 · @nutri.valeria"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          {/* Logo & Firma (Pro) */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Identidad Visual en PDF (Logo y Firma)
              </span>
              {!isPro && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLicense();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  Solo Licencia Pro
                </button>
              )}
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${!isPro ? 'opacity-60' : ''}`}>
              {/* Logo */}
              <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Logo (PNG / JPG)
                </p>
                {form.logoBase64 ? (
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={form.logoBase64}
                      alt="Logo"
                      className="w-12 h-12 object-contain rounded bg-white p-1 border border-slate-200"
                    />
                    <button
                      type="button"
                      disabled={!isPro}
                      onClick={() => setForm((p) => ({ ...p, logoBase64: '' }))}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 ${
                      isPro ? 'cursor-pointer hover:bg-slate-50' : 'cursor-not-allowed'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Subir Logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      disabled={!isPro}
                      className="hidden"
                      onChange={(e) => handleImageUpload('logoBase64', e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>

              {/* Firma */}
              <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Firma Digital (PNG / JPG)
                </p>
                {form.signatureBase64 ? (
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={form.signatureBase64}
                      alt="Firma"
                      className="w-16 h-10 object-contain rounded bg-white p-1 border border-slate-200"
                    />
                    <button
                      type="button"
                      disabled={!isPro}
                      onClick={() => setForm((p) => ({ ...p, signatureBase64: '' }))}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 ${
                      isPro ? 'cursor-pointer hover:bg-slate-50' : 'cursor-not-allowed'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Subir Firma
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      disabled={!isPro}
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload('signatureBase64', e.target.files?.[0])
                      }
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              Guardar Perfil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
