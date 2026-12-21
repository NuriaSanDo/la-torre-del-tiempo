import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import "./loading.css";

export function LoadingScreen({ done, total, retry }) {
  const percent = Math.floor((100 * done) / total);
  return (
    <section className="loading-screen" aria-label="Carga de recursos">
      <svg
        viewBox="-80 -80 160 160"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
      >
        <circle r="71" />
        <circle r="65" strokeWidth="2" />
        <circle r="48" opacity=".35" />
        {Array.from({ length: 60 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 6})`}
            d={i % 5 ? "M0 -61v3" : "M0 -62v10"}
            strokeWidth={i % 5 ? 1 : 2.5}
          />
        ))}
        <path d="M0 10V-44" strokeWidth="3" className="minute" />
        <path d="M0 7V-31" strokeWidth="5" className="hour" />
        <circle r="5" fill="#ffdf91" />
      </svg>
      <h1>La Torre del Tiempo</h1>
      <div
        role="progressbar"
        aria-label="Imágenes preparadas"
        aria-valuenow={percent}
      >
        <div style={{ width: percent + "%" }} />
      </div>
      <span>{percent}%</span>
      {retry && (
        <div role="alert">
          No se han podido cargar todos los recursos.
          <button autoFocus onClick={retry}>
            Reintentar
          </button>
        </div>
      )}
    </section>
  );
}

let root;
export function showLoading(props) {
  root ??= createRoot(document.getElementById("loading"));
  flushSync(() => root.render(props ? <LoadingScreen {...props} /> : null));
}
