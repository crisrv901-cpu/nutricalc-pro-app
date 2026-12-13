import React from 'react';
import { ClipboardList, FileText, History, Scale, Share2 } from 'lucide-react';

export default function QuickActionsBar({
  onNewEvaluation,
  onFocusObservations,
  onExportPdf,
  whatsappUrl,
  onOpenHistory,
}) {
  const actions = [
    {
      id: 'new',
      label: 'Nueva Evaluación',
      icon: Scale,
      onClick: onNewEvaluation,
      accent:
        'bg-[#0F172A] text-white dark:bg-[#115E59] hover:opacity-90 border-transparent',
    },
    {
      id: 'notes',
      label: 'Observaciones Nut.',
      icon: ClipboardList,
      onClick: onFocusObservations,
      accent:
        'bg-white dark:bg-[#111827] text-[#115E59] dark:text-teal-400 border-[#CBD5E1] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800',
    },
    {
      id: 'pdf',
      label: 'Informe PDF',
      icon: FileText,
      onClick: onExportPdf,
      accent:
        'bg-white dark:bg-[#111827] text-[#0369A1] dark:text-sky-400 border-[#CBD5E1] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800',
    },
    {
      id: 'whatsapp',
      label: 'Enviar WhatsApp',
      icon: Share2,
      href: whatsappUrl,
      accent:
        'bg-white dark:bg-[#111827] text-[#115E59] dark:text-teal-400 border-[#CBD5E1] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800',
    },
    {
      id: 'history',
      label: 'Historial',
      icon: History,
      onClick: onOpenHistory,
      accent:
        'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 border-[#CBD5E1] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800',
    },
  ];

  return (
    <section
      aria-label="Acciones rápidas clínicas"
      className="no-print flex items-center justify-between sm:justify-start gap-3 sm:gap-5 overflow-x-auto py-1"
    >
      {actions.map((action) => {
        const Icon = action.icon;
        const inner = (
          <>
            <span
              className={`w-11 h-11 rounded-full border flex items-center justify-center shadow-2xs transition ${action.accent}`}
            >
              <Icon className="w-4.5 h-4.5" />
            </span>
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 text-center whitespace-nowrap">
              {action.label}
            </span>
          </>
        );

        if (action.href) {
          return (
            <a
              key={action.id}
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 min-w-[74px] group"
            >
              {inner}
            </a>
          );
        }

        return (
          <button
            key={action.id}
            type="button"
            onClick={action.onClick}
            className="flex flex-col items-center gap-1.5 min-w-[74px] group cursor-pointer"
          >
            {inner}
          </button>
        );
      })}
    </section>
  );
}
