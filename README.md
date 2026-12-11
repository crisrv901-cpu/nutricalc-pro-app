# NutriCalc — Calculadora Clínica de IMC, TMB y Macronutrientes

Mini-app **100% Local-First** diseñada para nutricionistas y consulta clínica. Todos los datos (perfil del especialista, logo/firma en Base64, historial de pacientes y licencia) se persisten localmente en el navegador (`LocalStorage`), sin necesidad de backend externo.

## Características principales

- **Motor Clínico en Tiempo Real:**
  - **IMC** con clasificación OMS automática, indicador semáforo y rango de peso saludable estimado.
  - **Riesgo cardiometabólico** opcional por circunferencia de cintura (criterios OMS / IDF).
  - **TMB simultánea:** Mifflin-St Jeor (por defecto) y Harris-Benedict revisada (Roza & Shizgal).
  - **GET y Calorías Objetivo:** 5 niveles de actividad física y metas configurables (Pérdida de grasa, Mantenimiento, Ganancia muscular).
  - **Macronutrientes Interactivos:** Presets rápidos y 3 sliders sincronizados que siempre suman 100%, mostrando `%`, `g/día` y `g/kg` + gráfico de dona SVG.
- **Exportación Clínica:**
  - **PDF A4 (`jsPDF`):** Informe nutricional limpio con cabecera del especialista, resultados, barra de macros e indicaciones dietéticas.
  - **WhatsApp:** Resumen formateado listo para enviar al paciente.
- **Modelo Freemium Local:**
  - **Lite (Gratis):** Cálculos completos, hasta 3 pacientes en historial local y PDF con marca de agua discreta.
  - **Pro:** Historial ilimitado con respaldo `.json`, PDF sin marca de agua y carga de logo, sello y firma personalizada (validación offline SHA-256 vinculada al titular).

## Desarrollo, Pruebas y Despliegue

```bash
npm install
npm run dev
npm test
npm run build
```

Listo para desplegar en **Vercel** (`vercel.json` incluido) o **GitHub Pages**.

## Licencia

Distribuido bajo licencia [MIT](LICENSE).
