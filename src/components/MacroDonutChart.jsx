import React from 'react';

export default function MacroDonutChart({ targetCalories, macroBreakdown }) {
  const { carbs, protein, fat } = macroBreakdown;

  const radius = 54;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius;

  const carbsLen = (carbs.pct / 100) * circumference;
  const proteinLen = (protein.pct / 100) * circumference;
  const fatLen = (fat.pct / 100) * circumference;

  const carbsOffset = 0;
  const proteinOffset = -carbsLen;
  const fatOffset = -(carbsLen + proteinLen);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          {/* Carbohidratos */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#10b981"
            strokeWidth={strokeWidth}
            strokeDasharray={`${carbsLen} ${circumference}`}
            strokeDashoffset={carbsOffset}
            className="transition-all duration-300"
          />
          {/* Proteínas */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth={strokeWidth}
            strokeDasharray={`${proteinLen} ${circumference}`}
            strokeDashoffset={proteinOffset}
            className="transition-all duration-300"
          />
          {/* Lípidos */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={strokeWidth}
            strokeDasharray={`${fatLen} ${circumference}`}
            strokeDashoffset={fatOffset}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {targetCalories}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            kcal/día
          </span>
        </div>
      </div>

      <div className="w-full grid grid-cols-1 gap-2.5">
        <MacroLegendRow
          colorClass="bg-emerald-500"
          label="Carbohidratos"
          pct={carbs.pct}
          grams={carbs.grams}
          gPerKg={carbs.gPerKg}
          kcal={carbs.kcal}
        />
        <MacroLegendRow
          colorClass="bg-sky-500"
          label="Proteínas"
          pct={protein.pct}
          grams={protein.grams}
          gPerKg={protein.gPerKg}
          kcal={protein.kcal}
        />
        <MacroLegendRow
          colorClass="bg-amber-500"
          label="Lípidos"
          pct={fat.pct}
          grams={fat.grams}
          gPerKg={fat.gPerKg}
          kcal={fat.kcal}
        />
      </div>
    </div>
  );
}

function MacroLegendRow({ colorClass, label, pct, grams, gPerKg, kcal }) {
  return (
    <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60">
      <div className="flex items-center gap-2.5">
        <span className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
        <div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{label}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {pct}% · {kcal} kcal
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-slate-900 dark:text-white">{grams} g/día</p>
        <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          {gPerKg.toFixed(2)} g/kg
        </p>
      </div>
    </div>
  );
}
