import React, { useRef, useState } from 'react';
import { Lock, Move, PenTool, RotateCcw, Trash2, Upload, UserCog, X } from 'lucide-react';
import SignaturePad, { removeWhiteBackground } from './SignaturePad';
import { DEFAULT_SIGNATURE_LAYOUT } from '../utils/storage';

export default function SpecialistModal({
  specialist,
  isPro,
  onSave,
  onClose,
  onOpenLicense,
}) {
  const [form, setForm] = useState(() => ({
    ...specialist,
    signatureLayout: {
      ...DEFAULT_SIGNATURE_LAYOUT,
      ...(specialist?.signatureLayout || {}),
    },
  }));
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const dragRef = useRef(null);

  const layout = form.signatureLayout || DEFAULT_SIGNATURE_LAYOUT;

  const updateLayout = (patch) => {
    setForm((prev) => ({
      ...prev,
      signatureLayout: {
        ...DEFAULT_SIGNATURE_LAYOUT,
        ...(prev.signatureLayout || {}),
        ...patch,
      },
    }));
  };

  const handlePreviewPointerDown = (e) => {
    if (!form.signatureBase64) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseOffsetX: layout.sigOffsetX,
      baseOffsetY: layout.sigOffsetY,
      width: rect.width || 192,
      height: rect.height || 80,
    };
  };

  const handlePreviewPointerMove = (e) => {
    if (!dragRef.current) return;
    const { startX, startY, baseOffsetX, baseOffsetY, width, height } = dragRef.current;
    const dxPct = ((e.clientX - startX) / width) * 100;
    const dyPct = ((e.clientY - startY) / height) * 100;
    updateLayout({
      sigOffsetX: Math.round(Math.max(-40, Math.min(40, baseOffsetX + dxPct))),
      sigOffsetY: Math.round(Math.max(-40, Math.min(40, baseOffsetY + dyPct))),
    });
  };

  const handlePreviewPointerUp = () => {
    dragRef.current = null;
  };

  const handleImageUpload = (field, file) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = String(reader.result || '');
      const processed =
        field === 'signatureBase64' ? await removeWhiteBackground(rawDataUrl) : rawDataUrl;
      setForm((prev) => ({ ...prev, [field]: processed }));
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

          {/* Logo, Sello & Firma (Pro) */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Identidad Visual en PDF (Logo, Sello y Firma)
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

            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 ${!isPro ? 'opacity-60' : ''}`}>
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

              {/* Sello */}
              <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Sello (PNG / JPG)
                </p>
                {form.sealBase64 ? (
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={form.sealBase64}
                      alt="Sello"
                      className="w-14 h-12 object-contain rounded bg-white p-1 border border-slate-200"
                    />
                    <button
                      type="button"
                      disabled={!isPro}
                      onClick={() => setForm((p) => ({ ...p, sealBase64: '' }))}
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
                    Subir Sello
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      disabled={!isPro}
                      className="hidden"
                      onChange={(e) => handleImageUpload('sealBase64', e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>

              {/* Firma */}
              <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Firma (encima del sello)
                </p>
                {form.signatureBase64 ? (
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src={form.signatureBase64}
                      alt="Firma"
                      className="w-16 h-12 object-contain rounded bg-white p-1 border border-slate-200"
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
                  <div className="flex flex-wrap gap-1.5">
                    <label
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 ${
                        isPro ? 'cursor-pointer hover:bg-slate-50' : 'cursor-not-allowed'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Subir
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
                    <button
                      type="button"
                      disabled={!isPro}
                      onClick={() => setShowSignaturePad((prev) => !prev)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 ${
                        isPro ? 'cursor-pointer hover:bg-emerald-100' : 'cursor-not-allowed'
                      }`}
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      Dibujar
                    </button>
                  </div>
                )}
              </div>
            </div>

            {isPro && showSignaturePad && (
              <SignaturePad
                sealBase64={form.sealBase64}
                onSave={(dataUrl) => {
                  setForm((p) => ({ ...p, signatureBase64: dataUrl }));
                  setShowSignaturePad(false);
                }}
                onCancel={() => setShowSignaturePad(false)}
              />
            )}

            {isPro && (form.sealBase64 || form.signatureBase64) && (
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-emerald-600" />
                    Acomoda tu Sello y Firma (arrastra la firma o usa los controles)
                  </p>
                  <button
                    type="button"
                    onClick={() => updateLayout(DEFAULT_SIGNATURE_LAYOUT)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-600 cursor-pointer"
                    title="Restablecer posición y tamaño"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Centrar
                  </button>
                </div>

                <div className="flex flex-col items-center justify-center py-3 bg-white rounded-lg border border-slate-200 select-none">
                  <div
                    onPointerDown={handlePreviewPointerDown}
                    onPointerMove={handlePreviewPointerMove}
                    onPointerUp={handlePreviewPointerUp}
                    onPointerCancel={handlePreviewPointerUp}
                    className={`relative w-48 h-20 flex items-center justify-center overflow-hidden touch-none ${
                      form.signatureBase64 ? 'cursor-grab active:cursor-grabbing' : ''
                    }`}
                  >
                    {form.sealBase64 && (
                      <img
                        src={form.sealBase64}
                        alt="Vista previa sello"
                        draggable={false}
                        style={{
                          transform: `scale(${layout.sealScale / 100})`,
                        }}
                        className="absolute inset-0 z-0 m-auto max-h-18 max-w-40 object-contain pointer-events-none"
                      />
                    )}
                    {form.signatureBase64 && (
                      <img
                        src={form.signatureBase64}
                        alt="Vista previa firma"
                        draggable={false}
                        style={{
                          transform: `translate(${(layout.sigOffsetX / 100) * 192}px, ${
                            (layout.sigOffsetY / 100) * 80
                          }px) scale(${layout.sigScale / 100})`,
                        }}
                        className="absolute inset-0 z-10 m-auto max-h-14 max-w-40 object-contain pointer-events-none"
                      />
                    )}
                  </div>
                  <div className="w-48 border-t border-slate-400 mt-1 pt-1 text-center">
                    <span className="text-[10px] text-slate-600 block">
                      {form.name || 'Firma del Especialista'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                  {form.sealBase64 && (
                    <label className="space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                        <span>Tamaño del sello</span>
                        <span className="font-mono">{layout.sealScale}%</span>
                      </div>
                      <input
                        type="range"
                        min={60}
                        max={130}
                        value={layout.sealScale}
                        onChange={(e) => updateLayout({ sealScale: Number(e.target.value) })}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </label>
                  )}

                  {form.signatureBase64 && (
                    <label className="space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                        <span>Tamaño de la firma</span>
                        <span className="font-mono">{layout.sigScale}%</span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={140}
                        value={layout.sigScale}
                        onChange={(e) => updateLayout({ sigScale: Number(e.target.value) })}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </label>
                  )}

                  {form.signatureBase64 && (
                    <>
                      <label className="space-y-1">
                        <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                          <span>Posición horizontal</span>
                          <span className="font-mono">{layout.sigOffsetX}%</span>
                        </div>
                        <input
                          type="range"
                          min={-40}
                          max={40}
                          value={layout.sigOffsetX}
                          onChange={(e) => updateLayout({ sigOffsetX: Number(e.target.value) })}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </label>

                      <label className="space-y-1">
                        <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                          <span>Posición vertical</span>
                          <span className="font-mono">{layout.sigOffsetY}%</span>
                        </div>
                        <input
                          type="range"
                          min={-40}
                          max={40}
                          value={layout.sigOffsetY}
                          onChange={(e) => updateLayout({ sigOffsetY: Number(e.target.value) })}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}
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
