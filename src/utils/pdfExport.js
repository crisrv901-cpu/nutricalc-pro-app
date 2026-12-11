import { CLINICAL_GOALS } from './clinicalCalculations';
import { DEFAULT_SIGNATURE_LAYOUT } from './storage';

function detectImageFormat(base64) {
  if (!base64) return 'PNG';
  if (base64.startsWith('data:image/jpeg') || base64.startsWith('data:image/jpg')) {
    return 'JPEG';
  }
  return 'PNG';
}

function getContainedSize(base64, maxW, maxH) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || maxW;
      const h = img.naturalHeight || maxH;
      const scale = Math.min(maxW / w, maxH / h);
      resolve({ w: w * scale, h: h * scale });
    };
    img.onerror = () => resolve({ w: maxW, h: maxH });
    img.src = base64;
  });
}

export async function exportClinicalReportPdf({ patient, metrics, specialist, isPro }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  // --- 1. Cabecera del Especialista ---
  doc.setFillColor(5, 150, 105); // emerald-600
  doc.rect(0, 0, pageWidth, 3.5, 'F');

  const hasLogo = isPro && specialist?.logoBase64;
  if (hasLogo) {
    try {
      const fmt = detectImageFormat(specialist.logoBase64);
      doc.addImage(specialist.logoBase64, fmt, margin, y, 18, 18);
    } catch {
      // Ignore malformed image
    }
  }

  const textStartX = hasLogo ? margin + 22 : margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(specialist?.name || 'Evaluación Nutricional Clínica', textStartX, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105); // slate-600
  if (specialist?.specialty) {
    doc.text(specialist.specialty, textStartX, y + 11.5);
  }
  if (specialist?.phone) {
    doc.text(specialist.phone, textStartX, y + 16.5);
  }

  // Fecha y título a la derecha
  const todayStr = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(5, 150, 105);
  doc.text('INFORME NUTRICIONAL', pageWidth - margin, y + 6, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Fecha: ${todayStr}`, pageWidth - margin, y + 11.5, { align: 'right' });

  y += 24;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  // --- 2. Datos del Paciente ---
  doc.setFillColor(248, 250, 252); // slate-50
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(5, 150, 105);
  doc.text('DATOS DEL PACIENTE', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  const sexLabel = patient.sex === 'female' ? 'Femenino' : 'Masculino';
  doc.text(`Nombre: ${patient.name || 'No especificado'}`, margin + 4, y + 13);
  doc.text(`Edad / Sexo: ${patient.age} años · ${sexLabel}`, margin + 100, y + 13);

  const waistText = patient.waistCm ? ` · Cintura: ${patient.waistCm} cm` : '';
  doc.text(
    `Antropometría: Peso ${patient.weightKg} kg · Talla ${patient.heightCm} cm${waistText}`,
    margin + 4,
    y + 19.5
  );

  y += 31;

  // --- 3. Tabla de Resultados Clínicos ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Resultados de Evaluación Energética y Antropométrica', margin, y);
  y += 4;

  const goalObj = CLINICAL_GOALS.find((g) => g.id === patient.goalId) || CLINICAL_GOALS[0];
  const goalPct = Number(patient.goalAdjustmentPct) || 0;
  const goalSign = goalPct > 0 ? `+${goalPct}%` : `${goalPct}%`;
  const formulaLabel =
    patient.bmrFormula === 'harris' ? 'Harris-Benedict revisada' : 'Mifflin-St Jeor';

  const rows = [
    [
      'Índice de Masa Corporal (IMC)',
      `${metrics.bmi.toFixed(1)} kg/m²`,
      `${metrics.bmiInfo.label} · Rango saludable: ${metrics.healthyWeightMin.toFixed(1)}–${metrics.healthyWeightMax.toFixed(1)} kg`,
    ],
    ...(metrics.waistRisk
      ? [
          [
            'Riesgo Cardiometabólico (Cintura)',
            `${patient.waistCm} cm`,
            `${metrics.waistRisk.label} (Referencia: ${metrics.waistRisk.threshold})`,
          ],
        ]
      : []),
    [
      `Tasa Metabólica Basal (TMB)`,
      `${metrics.activeTmb} kcal/día`,
      `Fórmula activa: ${formulaLabel} (Alt: ${patient.bmrFormula === 'harris' ? metrics.tmbMifflin : metrics.tmbHarris} kcal)`,
    ],
    [
      'Gasto Energético Total (GET)',
      `${metrics.get} kcal/día`,
      `Factor de actividad: ${metrics.activityLabel} (×${metrics.activityFactor})`,
    ],
    [
      'Calorías Objetivo',
      `${metrics.targetCalories} kcal/día`,
      `Meta: ${goalObj.label} (${goalSign} respecto al GET)`,
    ],
  ];

  // Table header
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Parámetro Clínico', margin + 3, y + 5.5);
  doc.text('Resultado', margin + 72, y + 5.5);
  doc.text('Interpretación / Referencia', margin + 105, y + 5.5);
  y += 8;

  rows.forEach((row, idx) => {
    const isHighlight = idx === rows.length - 1;
    if (isHighlight) {
      doc.setFillColor(236, 253, 245); // emerald-50
    } else if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(margin, y, contentWidth, 9, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 9, margin + contentWidth, y + 9);

    doc.setFont('helvetica', isHighlight ? 'bold' : 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(row[0], margin + 3, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isHighlight ? 5 : 15, isHighlight ? 150 : 23, isHighlight ? 105 : 42);
    doc.text(row[1], margin + 72, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(row[2], margin + 105, y + 6, { maxWidth: contentWidth - 108 });
    y += 9;
  });

  y += 9;

  // --- 4. Distribución de Macronutrientes ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Distribución Diaria de Macronutrientes', margin, y);
  y += 5;

  // Visual horizontal proportional bar
  const barHeight = 6;
  const carbsW = (metrics.macroBreakdown.carbs.pct / 100) * contentWidth;
  const protW = (metrics.macroBreakdown.protein.pct / 100) * contentWidth;
  const fatW = contentWidth - carbsW - protW;

  doc.setFillColor(16, 185, 129); // emerald-500 (Carbs)
  doc.rect(margin, y, carbsW, barHeight, 'F');
  doc.setFillColor(14, 165, 233); // sky-500 (Protein)
  doc.rect(margin + carbsW, y, protW, barHeight, 'F');
  doc.setFillColor(245, 158, 11); // amber-500 (Fat)
  doc.rect(margin + carbsW + protW, y, fatW, barHeight, 'F');

  y += barHeight + 5;

  // Macro breakdown table
  const macroRows = [
    {
      name: 'Carbohidratos (4 kcal/g)',
      color: [16, 185, 129],
      data: metrics.macroBreakdown.carbs,
    },
    {
      name: 'Proteínas (4 kcal/g)',
      color: [14, 165, 233],
      data: metrics.macroBreakdown.protein,
    },
    {
      name: 'Lípidos / Grasas (9 kcal/g)',
      color: [245, 158, 11],
      data: metrics.macroBreakdown.fat,
    },
  ];

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Macronutriente', margin + 6, y + 5.5);
  doc.text('% VCT', margin + 80, y + 5.5);
  doc.text('Energía', margin + 108, y + 5.5);
  doc.text('Gramos / día', margin + 136, y + 5.5);
  doc.text('g / kg peso', margin + 165, y + 5.5);
  y += 8;

  macroRows.forEach((m) => {
    doc.setFillColor(255, 255, 255);
    doc.rect(margin, y, contentWidth, 9, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 9, margin + contentWidth, y + 9);

    doc.setFillColor(m.color[0], m.color[1], m.color[2]);
    doc.circle(margin + 3, y + 4.5, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(m.name, margin + 7, y + 5.8);

    doc.setFont('helvetica', 'normal');
    doc.text(`${m.data.pct}%`, margin + 80, y + 5.8);
    doc.text(`${m.data.kcal} kcal`, margin + 108, y + 5.8);
    doc.setFont('helvetica', 'bold');
    doc.text(`${m.data.grams} g`, margin + 136, y + 5.8);
    doc.setFont('helvetica', 'normal');
    doc.text(`${m.data.gPerKg.toFixed(2)} g/kg`, margin + 165, y + 5.8);
    y += 9;
  });

  y += 10;

  // --- 5. Indicaciones y Recomendaciones Nutricionales ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(5, 150, 105); // emerald-600
  doc.text('Indicaciones y Recomendaciones Nutricionales', margin, y);
  y += 4;

  const notesText =
    patient.notes?.trim() ||
    'Espacio reservado para indicaciones nutricionales, distribución de tiempos de comida y pautas de hidratación.';
  const splitNotes = doc.splitTextToSize(notesText, contentWidth - 8);
  const visibleLines = splitNotes.slice(0, 10);
  const notesBoxHeight = Math.max(34, visibleLines.length * 4.8 + 10);

  doc.setFillColor(236, 253, 245); // emerald-50
  doc.roundedRect(margin, y, contentWidth, notesBoxHeight, 2, 2, 'F');
  doc.setDrawColor(167, 243, 208); // emerald-200
  doc.roundedRect(margin, y, contentWidth, notesBoxHeight, 2, 2, 'S');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text(visibleLines, margin + 4, y + 7);

  y += notesBoxHeight + 14;

  // --- 6. Sello y Firma del Especialista ---
  const sigY = Math.min(y, pageHeight - 36);
  const sigLineWidth = 55;
  const sigCenterX = pageWidth - margin - sigLineWidth / 2;
  const boxCenterY = sigY - 10.5;
  const layout = {
    ...DEFAULT_SIGNATURE_LAYOUT,
    ...(specialist?.signatureLayout || {}),
  };
  const sealFactor = (Number(layout.sealScale) || 100) / 100;
  const sigFactor = (Number(layout.sigScale) || 100) / 100;
  const offsetXmm = ((Number(layout.sigOffsetX) || 0) / 100) * 50;
  const offsetYmm = ((Number(layout.sigOffsetY) || 0) / 100) * 21;

  if (isPro && specialist?.sealBase64) {
    try {
      const fmt = detectImageFormat(specialist.sealBase64);
      const { w, h } = await getContainedSize(
        specialist.sealBase64,
        42 * sealFactor,
        18 * sealFactor
      );
      doc.addImage(
        specialist.sealBase64,
        fmt,
        sigCenterX - w / 2,
        boxCenterY - h / 2,
        w,
        h
      );
    } catch {
      // Ignore malformed image
    }
  }
  if (isPro && specialist?.signatureBase64) {
    try {
      const fmt = detectImageFormat(specialist.signatureBase64);
      const { w, h } = await getContainedSize(
        specialist.signatureBase64,
        42 * sigFactor,
        15 * sigFactor
      );
      doc.addImage(
        specialist.signatureBase64,
        fmt,
        sigCenterX + offsetXmm - w / 2,
        boxCenterY + offsetYmm - h / 2,
        w,
        h
      );
    } catch {
      // Ignore malformed image
    }
  }
  doc.setDrawColor(148, 163, 184);
  doc.line(pageWidth - margin - sigLineWidth, sigY, pageWidth - margin, sigY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(specialist?.name || 'Firma del Especialista', sigCenterX, sigY + 4.5, {
    align: 'center',
  });

  // --- 7. Pie de página / Marca de agua Free ---
  if (!isPro) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Generado con NutriCalc Lite', pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });
  }

  const safeName = (patient.name || 'paciente')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  doc.save(`informe-nutricional-${safeName || 'clinico'}.pdf`);
}
