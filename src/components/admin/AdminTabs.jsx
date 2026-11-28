import React from "react";

export const ADMIN_SECTIONS = [
  { id: "overview", label: "Resumen", icon: "bi-grid-1x2" },
  { id: "users", label: "Usuarios", icon: "bi-people" },
  { id: "usage", label: "Uso", icon: "bi-graph-up" },
  { id: "notifications", label: "Notificaciones", icon: "bi-bell" },
  { id: "activity", label: "Actividad", icon: "bi-clock-history" },
];

// badges: { users: { count, tone }, notifications: { count, tone } }
export default function AdminTabs({ section, onChange, badges = {} }) {
  return (
    <nav className="adm-tabs" aria-label="Secciones de administración">
      {ADMIN_SECTIONS.map((item) => {
        const badge = badges[item.id];
        const active = section === item.id;

        return (
          <button
            key={item.id}
            type="button"
            className={`adm-tab${active ? " is-active" : ""}`}
            onClick={() => onChange(item.id)}
            aria-current={active ? "page" : undefined}
          >
            <i className={`bi ${item.icon}`} aria-hidden="true" />
            <span>{item.label}</span>

            {badge && badge.count > 0 && (
              <span
                className={`adm-tab-badge${badge.tone === "primary" ? " adm-tab-badge--primary" : ""}`}
              >
                {badge.count > 99 ? "99+" : badge.count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}