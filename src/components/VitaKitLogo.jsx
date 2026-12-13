import React from 'react';

export default function VitaKitLogo({ className = 'w-10 h-10' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Escudo clínico sobrio */}
      <path
        d="M20 3L6 8.5V19.5C6 28.2 12 34.8 20 37.5C28 34.8 34 28.2 34 19.5V8.5L20 3Z"
        fill="#0F172A"
      />
      <path
        d="M20 5.5L8.5 10V19.4C8.5 26.6 13.4 32.1 20 34.6C26.6 32.1 31.5 26.6 31.5 19.4V10L20 5.5Z"
        fill="#115E59"
        fillOpacity="0.28"
        stroke="#0369A1"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      {/* Cruz médica estilizada */}
      <path
        d="M18 12.5H22V17.5H27V21.5H22V26.5H18V21.5H13V17.5H18V12.5Z"
        fill="#F8FAFC"
      />
      {/* Hoja / curva antropométrica minimalista */}
      <path
        d="M13 28.5C15.5 25.5 19.2 24.2 24.5 24.5C22.8 27.8 19.5 29.6 13 28.5Z"
        fill="#14B8A6"
      />
    </svg>
  );
}
