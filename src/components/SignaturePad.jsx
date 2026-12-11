import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, X } from 'lucide-react';

/**
 * Convierte píxeles casi blancos de una imagen subida en píxeles transparentes
 * para que la firma no tape el sello profesional al superponerse.
 */
export function removeWhiteBackground(dataUrl, threshold = 235) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { data } = imageData;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r >= threshold && g >= threshold && b >= threshold) {
          data[i + 3] = 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

const INK_COLORS = [
  { id: 'black', label: 'Negro', hex: '#0f172a' },
  { id: 'blue', label: 'Azul', hex: '#1d4ed8' },
];

const STROKE_WIDTHS = [
  { id: 'thin', label: 'Fino', value: 2 },
  { id: 'medium', label: 'Medio', value: 3 },
  { id: 'bold', label: 'Grueso', value: 4.5 },
];

export default function SignaturePad({ onSave, onCancel, sealBase64 = '' }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [inkColor, setInkColor] = useState(INK_COLORS[0].hex);
  const [strokeWidth, setStrokeWidth] = useState(STROKE_WIDTHS[1].value);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = inkColor;
  }, [inkColor, strokeWidth]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    isDrawingRef.current = true;
    setHasStrokes(true);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStrokes) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const { data } = ctx.getImageData(0, 0, width, height);

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const alpha = data[(y * width + x) * 4 + 3];
        if (alpha > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      onSave(canvas.toDataURL('image/png'));
      return;
    }

    const pad = 12;
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
    const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

    const cropped = document.createElement('canvas');
    cropped.width = sw;
    cropped.height = sh;
    cropped.getContext('2d').drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    onSave(cropped.toDataURL('image/png'));
  };

  return (
    <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Dibuja tu firma (fondo transparente)
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          title="Cerrar panel de firma"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-slate-600 dark:text-slate-300">Color:</span>
          {INK_COLORS.map((color) => (
            <button
              key={color.id}
              type="button"
              onClick={() => setInkColor(color.hex)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border font-semibold transition cursor-pointer ${
                inkColor === color.hex
                  ? 'border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white/70'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: color.hex }}
              />
              {color.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <span className="font-medium text-slate-600 dark:text-slate-300 mr-0.5">Grosor:</span>
          {STROKE_WIDTHS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setStrokeWidth(w.value)}
              className={`px-2 py-1 rounded-md border font-semibold transition cursor-pointer ${
                strokeWidth === w.value
                  ? 'border-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white/70'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative rounded-lg border border-slate-300 dark:border-slate-700 bg-white overflow-hidden">
        {sealBase64 && (
          <img
            src={sealBase64}
            alt="Guía de sello"
            className="absolute inset-0 m-auto max-h-24 max-w-52 object-contain opacity-25 pointer-events-none select-none"
          />
        )}
        <canvas
          ref={canvasRef}
          width={600}
          height={180}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 w-full h-28 touch-none cursor-crosshair block"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" />
          Limpiar
        </button>
        <button
          type="button"
          disabled={!hasStrokes}
          onClick={handleConfirm}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white cursor-pointer disabled:cursor-not-allowed"
        >
          <Check className="w-3.5 h-3.5" />
          Usar esta firma
        </button>
      </div>
    </div>
  );
}
