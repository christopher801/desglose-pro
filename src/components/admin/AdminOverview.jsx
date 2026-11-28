import React, { useMemo } from "react";

import AdminStatCard from "./AdminStatCard";
import {
  Avatar,
  BAR_OPTIONS,
  COLORS,
  ChartCanvas,
  ChartCard,
  DOUGHNUT_OPTIONS,
  DaysBadge,
  EmptyState,
  bucketByMonth,
  buildMonths,
  getActionMeta,
  getDaysSince,
  timeAgo,
} from "./adminShared";

const PENDING_PREVIEW = 5;
const RECENT_PREVIEW = 6;

export default function AdminOverview({ stats, users, actividad, onActivate, onNavigate }) {
  const pending = useMemo(
    () => users.filter((u) => !u.isActive && u.role !== "admin"),
    [users],
  );

  const distribution = useMemo(() => {
    const admins = users.filter((u) => u.role === "admin").length;
    const active = users.filter((u) => u.role !== "admin" && u.isActive).length;
    const waiting = users.filter((u) => u.role !== "admin" && !u.isActive).length;

    return [
      { label: "Activos", count: active, color: COLORS.success },
      { label: "Pendientes", count: waiting, color: COLORS.warning },
      { label: "Administradores", count: admins, color: COLORS.primary },
    ];
  }, [users]);

  const distributionChart = useMemo(
    () => ({
      labels: distribution.map((d) => d.label),
      datasets: [
        {
          data: distribution.map((d) => d.count),
          backgroundColor: distribution.map((d) => d.color),
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    }),
    [distribution],
  );

  const registrations = useMemo(() => {
    const { months, labels } = buildMonths(6);
    const counts = bucketByMonth(users, (u) => u.createdAt, months);

    return {
      hasData: counts.some((c) => c > 0),
      chart: {
        labels,
        datasets: [
          {
            data: counts,
            backgroundColor: COLORS.primaryLight,
            borderRadius: 6,
            maxBarThickness: 36,
          },
        ],
      },
    };
  }, [users]);

  const recent = actividad.slice(0, RECENT_PREVIEW);

  const diff = stats.actionsToday - stats.actionsYesterday;
  const todayHint =
    diff === 0 ? "Igual que ayer" : `${diff > 0 ? "+" : ""}${diff} respecto a ayer`;

  const activePct =
    stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0;

  return (
    <>
      {/* INDICADORES */}

      <section className="adm-kpis" aria-label="Indicadores principales">
        <AdminStatCard
          icon="bi-people"
          label="Total usuarios"
          value={stats.totalUsers}
          hint={`${stats.fullAccessCount} con Full Access`}
          onClick={() => onNavigate("users", "all")}
        />

        <AdminStatCard
          icon="bi-check-circle"
          label="Activos"
          value={stats.activeUsers}
          hint={`${activePct}% del total`}
          tone="success"
          onClick={() => onNavigate("users", "active")}
        />

        <AdminStatCard
          icon="bi-hourglass-split"
          label="Pendientes"
          value={stats.pendingUsers}
          hint={stats.pendingUsers > 0 ? "Esperando activación" : "Todo al día"}
          tone="warning"
          onClick={() => onNavigate("users", "pending")}
        />

        <AdminStatCard
          icon="bi-bell"
          label="Sin leer"
          value={stats.unreadNotifs}
          hint={`${stats.totalNotifs} notificaciones en total`}
          tone="primary"
          onClick={() => onNavigate("notifications")}
        />

        <AdminStatCard
          icon="bi-activity"
          label="Acciones hoy"
          value={stats.actionsToday}
          hint={todayHint}
          onClick={() => onNavigate("activity")}
        />
      </section>

      {/* PENDIENTES + DISTRIBUCIÓN */}

      <div className="adm-row adm-row--wide">
        <section className="adm-card">
          <div className="adm-card__head">
            <div>
              <h2 className="adm-card__title">Esperando activación</h2>
              <p className="adm-card__sub">Cuentas nuevas que aún no pueden usar la plataforma.</p>
            </div>

            {pending.length > 0 && (
              <span className="adm-badge adm-badge--warning">{pending.length}</span>
            )}
          </div>

          {pending.length === 0 ? (
            <EmptyState
              icon="bi-check2-circle"
              title="Todo al día"
              text="No hay cuentas esperando activación."
            />
          ) : (
            <>
              <ul className="adm-list">
                {pending.slice(0, PENDING_PREVIEW).map((u) => (
                  <li key={u.id} className="adm-list__item">
                    <Avatar name={u.nombre} email={u.email} />

                    <div className="adm-item__main">
                      <div className="adm-item__title">{u.nombre || "Sin nombre"}</div>
                      <div className="adm-item__sub">
                        {u.email} · {timeAgo(u.createdAt)}
                      </div>
                    </div>

                    <div className="adm-item__end">
                      <DaysBadge days={getDaysSince(u.createdAt)} />

                      <button
                        type="button"
                        className="adm-btn adm-btn--success adm-btn--sm"
                        onClick={() => onActivate(u)}
                      >
                        <i className="bi bi-unlock" aria-hidden="true" />
                        Activar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {pending.length > PENDING_PREVIEW && (
                <div className="adm-card__foot">
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    onClick={() => onNavigate("users", "pending")}
                  >
                    Ver los {pending.length} pendientes
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <ChartCard
          title="Distribución de usuarios"
          subtitle="Por rol y estado de la cuenta"
          empty={stats.totalUsers === 0}
          emptyText="Sin usuarios todavía"
          emptyIcon="bi-people"
        >
          <ChartCanvas type="doughnut" data={distributionChart} options={DOUGHNUT_OPTIONS} />
        </ChartCard>
      </div>

      {/* REGISTROS + ACTIVIDAD RECIENTE */}

      <div className="adm-row adm-row--even">
        <ChartCard
          title="Nuevos registros"
          subtitle="Cuentas creadas en los últimos 6 meses"
          empty={!registrations.hasData}
          emptyText="Aún no hay registros con fecha"
          emptyIcon="bi-person-plus"
        >
          <ChartCanvas type="bar" data={registrations.chart} options={BAR_OPTIONS} />
        </ChartCard>

        <section className="adm-card">
          <div className="adm-card__head">
            <div>
              <h2 className="adm-card__title">Actividad reciente</h2>
              <p className="adm-card__sub">Las últimas acciones registradas</p>
            </div>

            <button
              type="button"
              className="adm-btn adm-btn--ghost adm-btn--sm"
              onClick={() => onNavigate("activity")}
            >
              Ver todo
            </button>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              icon="bi-clock-history"
              title="Sin actividad registrada"
              text="Las acciones de los usuarios aparecerán aquí."
            />
          ) : (
            <ul className="adm-list">
              {recent.map((a) => {
                const meta = getActionMeta(a.action);

                return (
                  <li key={a.id} className="adm-list__item">
                    <span className="adm-chip-icon" style={{ "--chip": meta.color }}>
                      <i className={`bi ${meta.icon}`} aria-hidden="true" />
                    </span>

                    <div className="adm-item__main">
                      <div className="adm-item__title">
                        {a.nombre || a.email || "Sistema"}{" "}
                        <span className="adm-item__action">{meta.label}</span>
                      </div>

                      <div className="adm-item__sub">{a.detail || "—"}</div>
                    </div>

                    <span className="adm-item__time">{timeAgo(a.fecha)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}