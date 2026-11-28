import React, { useMemo, useState } from "react";

import AdminStatCard from "./AdminStatCard";
import {
  Avatar,
  BAR_OPTIONS,
  COLORS,
  ChartCanvas,
  ChartCard,
  DOUGHNUT_OPTIONS,
  EmptyState,
  LINE_OPTIONS,
  getActionMeta,
  toDate,
} from "./adminShared";

const CHART_DAYS = 14;
const RANKING_LIMIT = 5;

const RANKING_METRICS = [
  { id: "logins", label: "Logins", unit: "logins" },
  { id: "desglose", label: "Desgloses", unit: "desgloses" },
  { id: "total", label: "Todas", unit: "acciones" },
];

const dayKey = (date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

export default function AdminUsage({ actividad }) {
  const [metric, setMetric] = useState("logins");

  // ACCIONES POR DÍA (últimos 14 días)

  const daily = useMemo(() => {
    const days = Array.from({ length: CHART_DAYS }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (CHART_DAYS - 1 - index));

      return { key: dayKey(date), date, total: 0, logins: 0, desglose: 0 };
    });

    const byKey = new Map(days.map((d) => [d.key, d]));

    actividad.forEach((a) => {
      const date = toDate(a.fecha);
      if (!date) return;

      const slot = byKey.get(dayKey(date));
      if (!slot) return;

      slot.total += 1;
      if (a.action === "login") slot.logins += 1;
      if (a.action === "desglose") slot.desglose += 1;
    });

    return days;
  }, [actividad]);

  const dailyTotal = daily.reduce((sum, d) => sum + d.total, 0);

  const dailyChart = useMemo(
    () => ({
      labels: daily.map((d) =>
        d.date.toLocaleDateString("es-DO", { day: "2-digit", month: "short" }).replace(".", ""),
      ),
      datasets: [
        {
          label: "Todas las acciones",
          data: daily.map((d) => d.total),
          borderColor: COLORS.primary,
          backgroundColor: "rgba(26, 86, 219, 0.08)",
          fill: true,
          tension: 0.35,
          pointRadius: 2,
        },
        {
          label: "Desgloses",
          data: daily.map((d) => d.desglose),
          borderColor: COLORS.success,
          backgroundColor: COLORS.success,
          tension: 0.35,
          pointRadius: 2,
        },
        {
          label: "Logins",
          data: daily.map((d) => d.logins),
          borderColor: COLORS.gray,
          backgroundColor: COLORS.gray,
          tension: 0.35,
          pointRadius: 2,
        },
      ],
    }),
    [daily],
  );

  // INDICADORES

  const kpis = useMemo(() => {
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - 6);

    const recent = actividad.filter((a) => {
      const date = toDate(a.fecha);
      return date && date >= since;
    });

    const uniqueUsers = new Set(recent.map((a) => a.uid).filter(Boolean)).size;

    const hours = Array(24).fill(0);

    actividad.forEach((a) => {
      const date = toDate(a.fecha);
      if (date) hours[date.getHours()] += 1;
    });

    const peakCount = Math.max(...hours);
    const peakHour = hours.indexOf(peakCount);

    return {
      actions7: recent.length,
      uniqueUsers,
      average: Math.round((recent.length / 7) * 10) / 10,
      peak: peakCount > 0 ? `${String(peakHour).padStart(2, "0")}:00` : "—",
      hours,
    };
  }, [actividad]);

  const hoursChart = useMemo(
    () => ({
      labels: kpis.hours.map((_, hour) => String(hour).padStart(2, "0")),
      datasets: [
        {
          data: kpis.hours,
          backgroundColor: COLORS.primaryLight,
          borderRadius: 4,
          maxBarThickness: 18,
        },
      ],
    }),
    [kpis.hours],
  );

  // TIPOS DE ACCIÓN

  const breakdown = useMemo(() => {
    const counts = actividad.reduce((acc, a) => {
      const key = a.action || "otro";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([action, count]) => ({ action, count, meta: getActionMeta(action) }))
      .sort((a, b) => b.count - a.count);
  }, [actividad]);

  const breakdownChart = useMemo(
    () => ({
      labels: breakdown.map((b) => b.meta.label),
      datasets: [
        {
          data: breakdown.map((b) => b.count),
          backgroundColor: breakdown.map((b) => b.meta.hex),
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    }),
    [breakdown],
  );

  // RANKING

  const ranking = useMemo(() => {
    const byUser = actividad.reduce((acc, a) => {
      if (!a.uid) return acc;

      if (!acc[a.uid]) {
        acc[a.uid] = { uid: a.uid, nombre: a.nombre, email: a.email, logins: 0, desglose: 0, total: 0 };
      }

      acc[a.uid].total += 1;
      if (a.action === "login") acc[a.uid].logins += 1;
      if (a.action === "desglose") acc[a.uid].desglose += 1;

      return acc;
    }, {});

    return Object.values(byUser)
      .filter((u) => u[metric] > 0)
      .sort((a, b) => b[metric] - a[metric])
      .slice(0, RANKING_LIMIT);
  }, [actividad, metric]);

  const activeMetric = RANKING_METRICS.find((m) => m.id === metric);

  if (actividad.length === 0) {
    return (
      <section className="adm-card">
        <EmptyState
          icon="bi-graph-up"
          title="Todavía no hay datos de uso"
          text="Cuando los usuarios empiecen a usar la plataforma, verás aquí las estadísticas."
        />
      </section>
    );
  }

  return (
    <>
      <section className="adm-kpis" aria-label="Indicadores de uso">
        <AdminStatCard icon="bi-lightning-charge" label="Acciones" value={kpis.actions7} hint="Últimos 7 días" tone="primary" />
        <AdminStatCard icon="bi-person-check" label="Usuarios activos" value={kpis.uniqueUsers} hint="Últimos 7 días" tone="success" />
        <AdminStatCard icon="bi-speedometer2" label="Promedio diario" value={kpis.average} hint="Acciones por día" />
        <AdminStatCard icon="bi-clock" label="Hora pico" value={kpis.peak} hint="Más acciones registradas" />
      </section>

      <ChartCard
        title="Acciones por día"
        subtitle={`Últimos ${CHART_DAYS} días`}
        action={<span className="adm-badge">{dailyTotal} en total</span>}
        empty={dailyTotal === 0}
        emptyText={`Sin actividad en los últimos ${CHART_DAYS} días`}
      >
        <ChartCanvas type="line" data={dailyChart} options={LINE_OPTIONS} />
      </ChartCard>

      <div className="adm-row adm-row--even">
        <ChartCard title="Tipos de acción" subtitle="Qué hacen los usuarios en la plataforma">
          <ChartCanvas type="doughnut" data={breakdownChart} options={DOUGHNUT_OPTIONS} />
        </ChartCard>

        <ChartCard title="Actividad por hora" subtitle="Cuándo se usa más la plataforma">
          <ChartCanvas type="bar" data={hoursChart} options={BAR_OPTIONS} />
        </ChartCard>
      </div>

      <section className="adm-card">
        <div className="adm-card__head">
          <div>
            <h2 className="adm-card__title">Usuarios más activos</h2>
            <p className="adm-card__sub">Top {RANKING_LIMIT} por actividad</p>
          </div>

          <div className="adm-seg" role="group" aria-label="Ordenar ranking">
            {RANKING_METRICS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={metric === m.id ? "is-active" : ""}
                onClick={() => setMetric(m.id)}
                aria-pressed={metric === m.id}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {ranking.length === 0 ? (
          <EmptyState icon="bi-trophy" title="Sin datos para este criterio" />
        ) : (
          <ul className="adm-list">
            {ranking.map((u, index) => (
              <li key={u.uid} className="adm-list__item">
                <span className="adm-rank">{index + 1}</span>

                <Avatar name={u.nombre} email={u.email} size={32} />

                <div className="adm-item__main">
                  <div className="adm-item__title">{u.nombre || "Sin nombre"}</div>
                  <div className="adm-item__sub">{u.email}</div>
                </div>

                <span className="adm-badge adm-badge--success">
                  {u[metric]} {activeMetric.unit}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="adm-footnote">Basado en los últimos {actividad.length} registros de actividad.</p>
    </>
  );
}