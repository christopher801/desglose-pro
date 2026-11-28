import React, { useEffect, useRef, useState } from "react";
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  LineController,
  BarController,
  DoughnutController,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { getActionLabel } from "../../services/actividadService";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  LineController,
  BarController,
  DoughnutController,
  Tooltip,
  Legend,
  Filler,
);

Chart.defaults.font.family =
  '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = "#64748b";

// ============================================================
// COLORES Y OPCIONES DE GRÁFICOS
// ============================================================

export const COLORS = {
  primary: "#1a56db",
  primaryLight: "#3b82f6",
  gray: "#94a3b8",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  grid: "#f1f5f9",
};

export const LINE_OPTIONS = {
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: {
      position: "bottom",
      labels: { usePointStyle: true, boxWidth: 8, padding: 16 },
    },
  },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: COLORS.grid } },
  },
};

export const BAR_OPTIONS = {
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: COLORS.grid } },
  },
};

export const DOUGHNUT_OPTIONS = {
  cutout: "68%",
  plugins: {
    legend: {
      position: "bottom",
      labels: { usePointStyle: true, boxWidth: 8, padding: 14 },
    },
  },
};

export function ChartCanvas({ type, data, options }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type,
      data,
      options: { responsive: true, maintainAspectRatio: false, ...options },
    });

    return () => chart.destroy();
  }, [type, data, options]);

  return <canvas ref={canvasRef} />;
}

// ============================================================
// FECHAS
// ============================================================

export const toDate = (value) => {
  if (!value) return null;

  const date =
    typeof value?.toDate === "function" ? value.toDate() : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value) => {
  const date = toDate(value);

  return date
    ? date.toLocaleDateString("es-DO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
};

export const formatTime = (value) => {
  const date = toDate(value);

  return date
    ? date.toLocaleTimeString("es-DO", { hour: "2-digit", minute: "2-digit" })
    : "—";
};

export const formatDateTime = (value) =>
  toDate(value) ? `${formatDate(value)} · ${formatTime(value)}` : "—";

export const timeAgo = (value) => {
  const date = toDate(value);
  if (!date) return "—";

  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Ahora mismo";
  if (minutes < 60) return `Hace ${minutes} min`;
  if (hours < 24) return `Hace ${hours} h`;
  if (days === 1) return "Ayer";
  if (days < 7) return `Hace ${days} días`;

  return formatDate(value);
};

export const getDaysSince = (value) => {
  const date = toDate(value);
  if (!date) return null;

  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000));
};

export const buildMonths = (count = 6) => {
  const now = new Date();
  const current = now.getFullYear() * 12 + now.getMonth();
  const months = Array.from({ length: count }, (_, i) => current - (count - 1) + i);

  const labels = months.map((m) =>
    new Date(Math.floor(m / 12), m % 12, 1)
      .toLocaleDateString("es-DO", { month: "short" })
      .replace(".", ""),
  );

  return { months, labels };
};

export const bucketByMonth = (items, getValue, months) => {
  const counts = months.map(() => 0);

  items.forEach((item) => {
    const date = toDate(getValue(item));
    if (!date) return;

    const index = months.indexOf(date.getFullYear() * 12 + date.getMonth());
    if (index >= 0) counts[index] += 1;
  });

  return counts;
};

// ============================================================
// ACCIONES DE ACTIVIDAD
// Etiqueta e icono vienen de actividadService (sin duplicarlos).
// ============================================================

const ACTION_HEX = {
  login: COLORS.success,
  logout: COLORS.gray,
  desglose: COLORS.primary,
  admin_action: COLORS.warning,
};

export const getActionMeta = (action) => {
  const base = getActionLabel(action);

  return {
    label: base.label,
    icon: base.icon,
    color: base.color,
    hex: ACTION_HEX[action] || "#cbd5e1",
  };
};

// ============================================================
// HOOK
// ============================================================

export function useIsNarrow(max = 768) {
  const query = `(max-width: ${max}px)`;

  const read = () =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false;

  const [value, setValue] = useState(read);

  useEffect(() => {
    if (!window.matchMedia) return undefined;

    const media = window.matchMedia(query);
    const onChange = (event) => setValue(event.matches);

    setValue(media.matches);
    media.addEventListener("change", onChange);

    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return value;
}

// ============================================================
// COMPONENTES VISUALES
// ============================================================

export function Avatar({ name, email, size = 36 }) {
  const source = (name || email || "?").trim();
  const initials = source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className="adm-avatar"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initials || "?"}
    </span>
  );
}

export function DaysBadge({ days }) {
  if (days === null || days === undefined) {
    return <span className="adm-muted">—</span>;
  }

  const tone = days > 60 ? "danger" : days > 30 ? "warning" : "success";

  return (
    <span className={`adm-badge adm-badge--${tone}`}>
      {days} {days === 1 ? "día" : "días"}
    </span>
  );
}

export function EmptyState({ icon = "bi-inbox", title, text }) {
  return (
    <div className="adm-empty">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <strong>{title}</strong>
      {text && <span>{text}</span>}
    </div>
  );
}

export function Pagination({ page, pageSize, total, onChange, label = "registros" }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="adm-pagination">
      <span>
        {from}–{to} de {total} {label}
      </span>

      {pages > 1 && (
        <div className="adm-pagination__controls">
          <button
            type="button"
            className="adm-icon-btn"
            onClick={() => onChange(page - 1)}
            disabled={page <= 1}
            aria-label="Página anterior"
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>

          <span className="adm-pagination__page">
            {page} / {pages}
          </span>

          <button
            type="button"
            className="adm-icon-btn"
            onClick={() => onChange(page + 1)}
            disabled={page >= pages}
            aria-label="Página siguiente"
          >
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function ChartCard({ title, subtitle, action, empty, emptyText, emptyIcon, children }) {
  return (
    <section className="adm-card">
      <div className="adm-card__head">
        <div>
          <h2 className="adm-card__title">{title}</h2>
          {subtitle && <p className="adm-card__sub">{subtitle}</p>}
        </div>

        {action}
      </div>

      {empty ? (
        <EmptyState icon={emptyIcon || "bi-bar-chart-line"} title={emptyText || "Aún no hay datos"} />
      ) : (
        <div className="adm-chart">{children}</div>
      )}
    </section>
  );
}