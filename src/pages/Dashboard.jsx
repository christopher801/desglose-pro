import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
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

import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

import { getHistorial } from "../services/historialService";
import { getCroquisHistorial } from "../services/croquisHistorialService";
import {
  getAllQuotes,
  getQuoteStatistics,
} from "../services/cotizaciones/quoteService";
import { formatMoney } from "../utils/cotizaciones/quoteFormatters";
import { getAllUsers } from "../services/userService";
import { getActividad } from "../services/actividadService";
import { getRemainingUsage, getDailyLimit } from "../services/usageService";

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

// ==========================================
// CONSTANTES
// ==========================================

const GLASS_TYPE = "croquis-vidrios";

const SYSTEM_ICONS = {
  "Ventana P-92": "bi-window",
  "Ventana P-65": "bi-window",
  "Ventana Tradicional": "bi-window",
  "Ventana C-70": "bi-window",
  "Ventana P-40 Proyectada": "bi-window",
  "Puerta Comercial": "bi-door-open",
  "Puerta P40": "bi-door-open",
};

const BLUES = ["#1a56db", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe", "#cbd5e1"];

const COLORS = {
  primary: "#1a56db",
  primaryLight: "#3b82f6",
  gray: "#94a3b8",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  grid: "#f1f5f9",
};

const LINE_OPTIONS = {
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: {
      position: "bottom",
      labels: { usePointStyle: true, boxWidth: 8, padding: 16 },
    },
  },
  scales: {
    x: { grid: { display: false } },
    y: {
      beginAtZero: true,
      ticks: { precision: 0 },
      grid: { color: COLORS.grid },
    },
  },
};

const BAR_OPTIONS = {
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false } },
    y: {
      beginAtZero: true,
      ticks: { precision: 0 },
      grid: { color: COLORS.grid },
    },
  },
};

const DOUGHNUT_OPTIONS = {
  cutout: "68%",
  plugins: {
    legend: {
      position: "bottom",
      labels: { usePointStyle: true, boxWidth: 8, padding: 14 },
    },
  },
};

// ==========================================
// HELPERS
// ==========================================

const toDate = (value) => {
  if (!value) return null;

  const date =
    typeof value?.toDate === "function" ? value.toDate() : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = toDate(value);
  if (!date) return "Sin fecha";

  return date.toLocaleDateString("es-DO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatRelativeDate = (value) => {
  const date = toDate(value);
  if (!date) return "";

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

const todayRD = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santo_Domingo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const monthIndex = (date) => date.getFullYear() * 12 + date.getMonth();

const buildMonths = (count = 6) => {
  const current = monthIndex(new Date());
  const months = Array.from({ length: count }, (_, i) => current - (count - 1) + i);

  const labels = months.map((m) =>
    new Date(Math.floor(m / 12), m % 12, 1)
      .toLocaleDateString("es-DO", { month: "short" })
      .replace(".", ""),
  );

  return { months, labels };
};

const bucketByMonth = (items, getDate, months) => {
  const counts = months.map(() => 0);

  items.forEach((item) => {
    const date = toDate(getDate(item));
    if (!date) return;

    const index = months.indexOf(monthIndex(date));
    if (index >= 0) counts[index] += 1;
  });

  return counts;
};

const getTrend = (counts) => {
  const current = counts[counts.length - 1] || 0;
  const previous = counts[counts.length - 2] || 0;

  if (current === 0 && previous === 0) return { dir: "flat", text: "Sin actividad reciente" };
  if (previous === 0) return { dir: "up", text: `+${current} vs mes anterior` };

  const pct = Math.round(((current - previous) / previous) * 100);

  if (pct === 0) return { dir: "flat", text: "Igual que el mes anterior" };

  return {
    dir: pct > 0 ? "up" : "down",
    text: `${pct > 0 ? "+" : "-"}${Math.abs(pct)}% vs mes anterior`,
  };
};

const hasData = (values) => values.some((v) => v > 0);

// ==========================================
// COMPONENTES INTERNOS
// ==========================================

function ChartCanvas({ type, data, options }) {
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

function ChartPanel({ title, subtitle, empty, emptyText, children, className = "" }) {
  return (
    <div className={`dx-card ${className}`}>
      <div className="dx-card-head">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {empty ? (
        <div className="dx-empty">
          <i className="bi bi-bar-chart-line" />
          <span>{emptyText || "Aún no hay datos para mostrar."}</span>
        </div>
      ) : (
        <div className="dx-chart">{children}</div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, trend, footer, loading }) {
  return (
    <div className="dx-card dx-stat">
      <div className="dx-stat-top">
        <span className="dx-stat-label">{label}</span>
        <i className={`bi ${icon}`} />
      </div>

      <div className="dx-stat-value">{loading ? "…" : value}</div>

      {!loading && trend && (
        <div className={`dx-trend dx-trend-${trend.dir}`}>
          {trend.dir === "up" && <i className="bi bi-arrow-up-right" />}
          {trend.dir === "down" && <i className="bi bi-arrow-down-right" />}
          <span>{trend.text}</span>
        </div>
      )}

      {!loading && footer && <div className="dx-stat-footer">{footer}</div>}
    </div>
  );
}

// ==========================================
// DASHBOARD
// ==========================================

export default function Dashboard() {
  const { user, userData, isActive, isAdmin, fullAccess } = useAuth();

  const owner = user?.uid || "local";
  const hasAccess = isAdmin || fullAccess;

  // Datos locales (localStorage)
  const [historial, setHistorial] = useState([]);
  const [croquis, setCroquis] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [quoteStats, setQuoteStats] = useState({});
  const [loadingLocal, setLoadingLocal] = useState(true);

  // Datos de usuarios (Firestore, solo admin)
  const [users, setUsers] = useState([]);
  const [actividad, setActividad] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState(false);

  // Uso propio (usuario normal)
  const [remaining, setRemaining] = useState(null);

  // ==========================================
  // CARGA DE DATOS LOCALES
  // ==========================================

  useEffect(() => {
    try {
      const data = getHistorial();
      setHistorial(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando historial:", error);
      setHistorial([]);
    }

    try {
      const data = getCroquisHistorial();
      setCroquis(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando croquis:", error);
      setCroquis([]);
    }

    try {
      setQuotes(getAllQuotes(owner));
      setQuoteStats(getQuoteStatistics(owner));
    } catch (error) {
      console.error("Error cargando cotizaciones:", error);
      setQuotes([]);
      setQuoteStats({});
    }

    setLoadingLocal(false);
  }, [owner]);

  // ==========================================
  // CARGA DE USUARIOS Y ACTIVIDAD (ADMIN)
  // ==========================================

  useEffect(() => {
    if (!isAdmin) return undefined;

    let cancelled = false;

    const load = async () => {
      setAdminLoading(true);

      const [usersResult, actividadResult] = await Promise.all([
        getAllUsers(),
        getActividad(500),
      ]);

      if (cancelled) return;

      setUsers(usersResult.success ? usersResult.users : []);
      setActividad(actividadResult.success ? actividadResult.actividad : []);
      setAdminError(!usersResult.success);
      setAdminLoading(false);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  // ==========================================
  // USO PROPIO (USUARIO NORMAL)
  // ==========================================

  useEffect(() => {
    if (isAdmin || !user?.uid) return undefined;

    let cancelled = false;

    getRemainingUsage(user.uid, fullAccess).then((value) => {
      if (!cancelled) setRemaining(value);
    });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, user?.uid, fullAccess]);

  // ==========================================
  // DATOS DERIVADOS (REALES)
  // ==========================================

  const metrics = useMemo(() => {
    const desgloses = historial.filter((item) => item?.tipo !== GLASS_TYPE);
    const vidrios = historial.filter((item) => item?.tipo === GLASS_TYPE);

    const { months, labels } = buildMonths(6);

    const desglosesByMonth = bucketByMonth(desgloses, (i) => i.fecha, months);
    const vidriosByMonth = bucketByMonth(vidrios, (i) => i.fecha, months);
    const croquisByMonth = bucketByMonth(croquis, (i) => i.fecha, months);
    const quotesByMonth = bucketByMonth(
      quotes,
      (q) => q.createdAt || q.issueDate,
      months,
    );

    const systemCounts = desgloses.reduce((acc, item) => {
      const key = item.sistema || "Sin sistema";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const systemsSorted = Object.entries(systemCounts).sort((a, b) => b[1] - a[1]);
    const topSystems = systemsSorted.slice(0, 5);
    const otherTotal = systemsSorted.slice(5).reduce((sum, [, n]) => sum + n, 0);

    if (otherTotal > 0) topSystems.push(["Otros", otherTotal]);

    const recent = [...historial]
      .sort((a, b) => (toDate(b.fecha)?.getTime() || 0) - (toDate(a.fecha)?.getTime() || 0))
      .slice(0, 5)
      .map((item) => {
        const isGlass = item.tipo === GLASS_TYPE;
        const cliente =
          item.proyecto?.cliente || item.proyecto?.cuenta || "Sin cliente";
        const obra = item.proyecto?.obra || "";

        return {
          id: item.id,
          name: isGlass ? "Croquis de vidrios" : item.sistema || "Desglose",
          icon: isGlass ? "bi-square-half" : SYSTEM_ICONS[item.sistema] || "bi-calculator",
          meta: obra ? `${cliente} • ${obra}` : cliente,
          when: formatRelativeDate(item.fecha),
        };
      });

    return {
      totalDesgloses: desgloses.length,
      totalVidrios: vidrios.length,
      totalCroquis: croquis.length,
      totalQuotes: quotes.length,
      systemsUsed: Object.keys(systemCounts).filter((k) => k !== "Sin sistema").length,
      months: labels,
      desglosesByMonth,
      vidriosByMonth,
      croquisByMonth,
      quotesByMonth,
      topSystems,
      recent,
    };
  }, [historial, croquis, quotes]);

  const activityChart = useMemo(
    () => ({
      labels: metrics.months,
      datasets: [
        {
          label: "Desgloses",
          data: metrics.desglosesByMonth,
          borderColor: COLORS.primary,
          backgroundColor: COLORS.primary,
          tension: 0.35,
          pointRadius: 3,
        },
        {
          label: "Croquis de vidrio",
          data: metrics.vidriosByMonth,
          borderColor: COLORS.primaryLight,
          backgroundColor: COLORS.primaryLight,
          tension: 0.35,
          pointRadius: 3,
        },
        {
          label: "Croquis de aluminio",
          data: metrics.croquisByMonth,
          borderColor: COLORS.gray,
          backgroundColor: COLORS.gray,
          tension: 0.35,
          pointRadius: 3,
        },
        {
          label: "Cotizaciones",
          data: metrics.quotesByMonth,
          borderColor: COLORS.success,
          backgroundColor: COLORS.success,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    }),
    [metrics],
  );

  const systemsChart = useMemo(
    () => ({
      labels: metrics.topSystems.map(([name]) => name),
      datasets: [
        {
          data: metrics.topSystems.map(([, n]) => n),
          backgroundColor: BLUES.slice(0, metrics.topSystems.length),
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    }),
    [metrics],
  );

  const statusValues = useMemo(
    () => [
      quoteStats.drafts || 0,
      quoteStats.sent || 0,
      quoteStats.approved || 0,
      quoteStats.rejected || 0,
    ],
    [quoteStats],
  );

  const statusChart = useMemo(
    () => ({
      labels: ["Borradores", "Enviadas", "Aprobadas", "Rechazadas"],
      datasets: [
        {
          data: statusValues,
          backgroundColor: [COLORS.gray, COLORS.primaryLight, COLORS.success, COLORS.danger],
          borderRadius: 6,
          maxBarThickness: 44,
        },
      ],
    }),
    [statusValues],
  );

  // ----- Usuarios (admin) -----

  const userMetrics = useMemo(() => {
    const today = todayRD();

    const total = users.length;
    const active = users.filter((u) => u.isActive === true).length;
    const pending = users.filter((u) => u.isActive !== true).length;
    const withFullAccess = users.filter(
      (u) => u.isActive === true && u.fullAccess === true,
    ).length;
    const freePlan = Math.max(0, active - withFullAccess);

    const usageToday = users.reduce(
      (sum, u) =>
        u.dailyUsage?.date === today ? sum + (Number(u.dailyUsage.count) || 0) : sum,
      0,
    );

    const usersActiveToday = users.filter(
      (u) => u.dailyUsage?.date === today && Number(u.dailyUsage.count) > 0,
    ).length;

    // Actividad últimos 14 días
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (13 - i));
      return d;
    });

    const key = (d) => d.toLocaleDateString("en-CA");
    const dayLabels = days.map((d) =>
      d.toLocaleDateString("es-DO", { day: "2-digit", month: "short" }).replace(".", ""),
    );
    const logins = days.map(() => 0);
    const desglosesLog = days.map(() => 0);
    const keys = days.map(key);

    actividad.forEach((entry) => {
      const date = toDate(entry.timestamp);
      if (!date) return;

      const index = keys.indexOf(key(date));
      if (index < 0) return;

      if (entry.action === "login") logins[index] += 1;
      if (entry.action === "desglose") desglosesLog[index] += 1;
    });

    // Nuevos usuarios por mes (solo si los documentos tienen createdAt)
    const { months, labels } = buildMonths(6);
    const hasCreatedAt = users.some((u) => toDate(u.createdAt));
    const newUsers = bucketByMonth(users, (u) => u.createdAt, months);

    return {
      total,
      active,
      pending,
      withFullAccess,
      freePlan,
      usageToday,
      usersActiveToday,
      dayLabels,
      logins,
      desglosesLog,
      hasCreatedAt,
      newUsers,
      newUsersLabels: labels,
    };
  }, [users, actividad]);

  const usageChart = useMemo(
    () => ({
      labels: userMetrics.dayLabels,
      datasets: [
        {
          label: "Inicios de sesión",
          data: userMetrics.logins,
          borderColor: COLORS.primary,
          backgroundColor: "rgba(26, 86, 219, 0.08)",
          fill: true,
          tension: 0.35,
          pointRadius: 2,
        },
        {
          label: "Desgloses",
          data: userMetrics.desglosesLog,
          borderColor: COLORS.success,
          backgroundColor: COLORS.success,
          tension: 0.35,
          pointRadius: 2,
        },
      ],
    }),
    [userMetrics],
  );

  const usersChart = useMemo(
    () => ({
      labels: ["Full Access", "Plan gratis", "Pendientes"],
      datasets: [
        {
          data: [userMetrics.withFullAccess, userMetrics.freePlan, userMetrics.pending],
          backgroundColor: [COLORS.primary, COLORS.primaryLight, COLORS.warning],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    }),
    [userMetrics],
  );

  const newUsersChart = useMemo(
    () => ({
      labels: userMetrics.newUsersLabels,
      datasets: [
        {
          data: userMetrics.newUsers,
          backgroundColor: COLORS.primaryLight,
          borderRadius: 6,
          maxBarThickness: 36,
        },
      ],
    }),
    [userMetrics],
  );

  // ----- Uso propio -----

  const dailyLimit = getDailyLimit();
  const isUnlimited = remaining === Infinity;
  const usedToday = remaining === null || isUnlimited ? 0 : dailyLimit - remaining;
  const usedPct = Math.min(100, Math.round((usedToday / dailyLimit) * 100));

  // ==========================================
  // TENDENCIAS
  // ==========================================

  const trendDesgloses = getTrend(metrics.desglosesByMonth);
  const trendVidrios = getTrend(metrics.vidriosByMonth);
  const trendCroquis = getTrend(metrics.croquisByMonth);
  const trendQuotes = getTrend(metrics.quotesByMonth);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <Layout>
      <div className="page-content">
        <div className="dx">
          {/* HEADER */}

          <div className="dx-header">
            <div>
              <h1 className="dx-title">
                {userData?.nombre ? `Hola, ${userData.nombre}` : "Inicio"}
              </h1>
              <p className="dx-sub">Resumen de tu actividad en Desglose Pro</p>
            </div>

            {isActive && (
              <div className="dx-actions">
                <Link to="/desglose" className="dx-btn dx-btn-ghost">
                  <i className="bi bi-layers" />
                  Nuevo desglose
                </Link>

                <Link to="/cotizaciones?nueva=1" className="dx-btn dx-btn-primary">
                  <i className="bi bi-plus-lg" />
                  Nueva cotización
                </Link>
              </div>
            )}
          </div>

          {!isActive && (
            <div className="alert-warning">
              Tu cuenta aún no ha sido activada. Contacta al administrador.
            </div>
          )}

          {/* RESUMEN */}

          <section>
            <h2 className="dx-section">Resumen</h2>

            <div className="dx-kpis">
              <StatCard
                icon="bi-layers"
                label="Desgloses"
                value={metrics.totalDesgloses}
                trend={trendDesgloses}
                loading={loadingLocal}
              />

              <StatCard
                icon="bi-square-half"
                label="Croquis de vidrio"
                value={metrics.totalVidrios}
                trend={trendVidrios}
                loading={loadingLocal}
              />

              <StatCard
                icon="bi-scissors"
                label="Croquis de aluminio"
                value={metrics.totalCroquis}
                trend={trendCroquis}
                loading={loadingLocal}
              />

              <StatCard
                icon="bi-file-earmark-text"
                label="Cotizaciones"
                value={metrics.totalQuotes}
                trend={trendQuotes}
                loading={loadingLocal}
              />

              <StatCard
                icon="bi-check2-circle"
                label="Monto aprobado"
                value={formatMoney(quoteStats.approvedAmount || 0)}
                footer={`${quoteStats.approved || 0} aprobadas de ${metrics.totalQuotes}`}
                loading={loadingLocal}
              />

              <StatCard
                icon="bi-grid"
                label="Sistemas utilizados"
                value={metrics.systemsUsed}
                footer="En tus desgloses"
                loading={loadingLocal}
              />
            </div>
          </section>

          {/* ACTIVIDAD */}

          <section className="dx-row dx-row-wide">
            <ChartPanel
              title="Actividad mensual"
              subtitle="Últimos 6 meses"
              empty={
                !loadingLocal &&
                !hasData([
                  ...metrics.desglosesByMonth,
                  ...metrics.vidriosByMonth,
                  ...metrics.croquisByMonth,
                  ...metrics.quotesByMonth,
                ])
              }
              emptyText="Cuando crees desgloses, croquis o cotizaciones verás su evolución aquí."
            >
              <ChartCanvas type="line" data={activityChart} options={LINE_OPTIONS} />
            </ChartPanel>

            <ChartPanel
              title="Desgloses por sistema"
              subtitle="Distribución de tus cálculos"
              empty={!loadingLocal && metrics.topSystems.length === 0}
              emptyText="Aún no hay desgloses registrados."
            >
              <ChartCanvas type="doughnut" data={systemsChart} options={DOUGHNUT_OPTIONS} />
            </ChartPanel>
          </section>

          {/* COTIZACIONES + RECIENTES */}

          <section className="dx-row dx-row-even">
            <ChartPanel
              title="Cotizaciones por estado"
              subtitle={
                quoteStats.expired
                  ? `${quoteStats.expired} vencidas · ${formatMoney(quoteStats.quotedAmount || 0)} cotizado`
                  : `${formatMoney(quoteStats.quotedAmount || 0)} cotizado`
              }
              empty={!loadingLocal && !hasData(statusValues)}
              emptyText="Aún no hay cotizaciones registradas."
            >
              <ChartCanvas type="bar" data={statusChart} options={BAR_OPTIONS} />
            </ChartPanel>

            <div className="dx-card">
              <div className="dx-card-head dx-card-head-row">
                <div>
                  <h3>Desgloses recientes</h3>
                  <p>Tus últimos cálculos guardados</p>
                </div>

                {historial.length > 0 && (
                  <Link to="/historial" className="dx-link">
                    Ver historial
                  </Link>
                )}
              </div>

              {loadingLocal ? (
                <div className="dx-empty">
                  <span>Cargando historial...</span>
                </div>
              ) : metrics.recent.length > 0 ? (
                <ul className="dx-recent">
                  {metrics.recent.map((item) => (
                    <li key={item.id}>
                      <span className="dx-recent-icon">
                        <i className={`bi ${item.icon}`} />
                      </span>

                      <span className="dx-recent-info">
                        <strong>{item.name}</strong>
                        <small>{item.meta}</small>
                      </span>

                      <span className="dx-recent-when">{item.when}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="dx-empty">
                  <i className="bi bi-clock-history" />
                  <span>Crea tu primer desglose para verlo aquí.</span>
                </div>
              )}
            </div>
          </section>

          {/* USO — USUARIO NORMAL */}

          {!isAdmin && (
            <section>
              <h2 className="dx-section">Tu uso de hoy</h2>

              <div className="dx-card dx-usage">
                {remaining === null ? (
                  <span className="dx-muted">Cargando...</span>
                ) : isUnlimited ? (
                  <>
                    <strong>Uso ilimitado</strong>
                    <span className="dx-muted">
                      {hasAccess
                        ? "Tu cuenta tiene Full Access, sin límite diario."
                        : "Sin límite diario."}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="dx-usage-row">
                      <strong>
                        {usedToday} de {dailyLimit} desgloses usados
                      </strong>
                      <span className="dx-muted">{remaining} disponibles</span>
                    </div>

                    <div className="dx-progress" aria-hidden="true">
                      <div style={{ width: `${usedPct}%` }} />
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {/* USO — ADMIN */}

          {isAdmin && (
            <section>
              <h2 className="dx-section">Uso de usuarios</h2>

              {adminError && (
                <div className="alert-warning">
                  No se pudo cargar la lista de usuarios. Revisa tu conexión o los
                  permisos de Firestore.
                </div>
              )}

              <div className="dx-kpis">
                <StatCard
                  icon="bi-people"
                  label="Usuarios totales"
                  value={userMetrics.total}
                  loading={adminLoading}
                />

                <StatCard
                  icon="bi-person-check"
                  label="Usuarios activos"
                  value={userMetrics.active}
                  footer={`${userMetrics.withFullAccess} con Full Access`}
                  loading={adminLoading}
                />

                <StatCard
                  icon="bi-hourglass-split"
                  label="Pendientes"
                  value={userMetrics.pending}
                  footer="Sin activar o bloqueados"
                  loading={adminLoading}
                />

                <StatCard
                  icon="bi-activity"
                  label="Usaron la app hoy"
                  value={userMetrics.usersActiveToday}
                  footer="Usuarios con plan gratis"
                  loading={adminLoading}
                />

                <StatCard
                  icon="bi-layers"
                  label="Desgloses hoy"
                  value={userMetrics.usageToday}
                  footer="Contador diario del plan gratis"
                  loading={adminLoading}
                />
              </div>

              <div className="dx-row dx-row-wide dx-gap-top">
                <ChartPanel
                  title="Actividad de usuarios"
                  subtitle="Últimos 14 días"
                  empty={
                    !adminLoading &&
                    !hasData([...userMetrics.logins, ...userMetrics.desglosesLog])
                  }
                  emptyText="Aún no hay actividad registrada en este período."
                >
                  <ChartCanvas type="line" data={usageChart} options={LINE_OPTIONS} />
                </ChartPanel>

                <ChartPanel
                  title="Distribución de usuarios"
                  subtitle="Por tipo de cuenta"
                  empty={!adminLoading && userMetrics.total === 0}
                  emptyText="No hay usuarios registrados."
                >
                  <ChartCanvas type="doughnut" data={usersChart} options={DOUGHNUT_OPTIONS} />
                </ChartPanel>
              </div>

              {userMetrics.hasCreatedAt && (
                <div className="dx-gap-top">
                  <ChartPanel title="Nuevos usuarios" subtitle="Últimos 6 meses">
                    <ChartCanvas type="bar" data={newUsersChart} options={BAR_OPTIONS} />
                  </ChartPanel>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      <style>{`
        .dx { display: flex; flex-direction: column; gap: 24px; }

        .dx-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .dx-title { font-size: 22px; font-weight: 700; color: var(--gray-900); letter-spacing: -0.02em; line-height: 1.2; }
        .dx-sub { margin-top: 2px; font-size: 13px; color: var(--gray-500); }
        .dx-actions { display: flex; gap: 8px; flex-wrap: wrap; }

        .dx-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 14px; border-radius: 10px; border: 1px solid transparent; font-size: 13px; font-weight: 600; text-decoration: none; transition: background 0.15s, border-color 0.15s; }
        .dx-btn-primary { background: var(--primary); color: #fff; }
        .dx-btn-primary:hover { background: var(--primary-dark); color: #fff; }
        .dx-btn-ghost { background: #fff; color: var(--gray-700); border-color: var(--gray-200); }
        .dx-btn-ghost:hover { background: var(--gray-50); color: var(--gray-900); }
        .dx-btn:focus-visible, .dx-link:focus-visible { outline: 2px solid var(--primary-light); outline-offset: 2px; }

        .dx-section { margin: 0 0 10px; font-size: 14px; font-weight: 700; color: var(--gray-800); }

        .dx-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }

        .dx-card { background: #fff; border: 1px solid var(--gray-200); border-radius: var(--radius); padding: 16px; min-width: 0; }
        .dx-card-head h3 { margin: 0; font-size: 14px; font-weight: 700; color: var(--gray-800); }
        .dx-card-head p { margin: 2px 0 0; font-size: 12px; color: var(--gray-500); }
        .dx-card-head { margin-bottom: 14px; }
        .dx-card-head-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
        .dx-link { font-size: 12px; font-weight: 600; color: var(--primary); text-decoration: none; white-space: nowrap; }
        .dx-link:hover { text-decoration: underline; }

        .dx-stat { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; }
        .dx-stat-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .dx-stat-top i { font-size: 15px; color: var(--gray-400); }
        .dx-stat-label { font-size: 12px; font-weight: 600; color: var(--gray-500); }
        .dx-stat-value { font-size: 24px; font-weight: 700; color: var(--gray-900); letter-spacing: -0.02em; line-height: 1.15; overflow-wrap: anywhere; }
        .dx-stat-footer { font-size: 11.5px; color: var(--gray-500); }
        .dx-trend { display: flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 600; }
        .dx-trend-up { color: var(--success); }
        .dx-trend-down { color: var(--danger); }
        .dx-trend-flat { color: var(--gray-400); font-weight: 500; }

        .dx-row { display: grid; gap: 12px; }
        .dx-row-wide { grid-template-columns: 2fr 1fr; }
        .dx-row-even { grid-template-columns: 1fr 1fr; }
        .dx-gap-top { margin-top: 12px; }

        .dx-chart { position: relative; height: 250px; }

        .dx-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 180px; padding: 16px; text-align: center; font-size: 13px; color: var(--gray-500); }
        .dx-empty i { font-size: 26px; color: var(--gray-300); }

        .dx-recent { list-style: none; margin: 0; padding: 0; }
        .dx-recent li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--gray-100); }
        .dx-recent li:last-child { border-bottom: none; padding-bottom: 0; }
        .dx-recent-icon { width: 34px; height: 34px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 9px; background: var(--gray-50); color: var(--primary); font-size: 15px; }
        .dx-recent-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .dx-recent-info strong { font-size: 13px; font-weight: 600; color: var(--gray-800); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dx-recent-info small { font-size: 12px; color: var(--gray-500); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dx-recent-when { font-size: 11.5px; color: var(--gray-400); white-space: nowrap; }

        .dx-usage { display: flex; flex-direction: column; gap: 10px; }
        .dx-usage strong { font-size: 14px; color: var(--gray-800); }
        .dx-usage-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
        .dx-muted { font-size: 12.5px; color: var(--gray-500); }
        .dx-progress { height: 8px; border-radius: 999px; background: var(--gray-100); overflow: hidden; }
        .dx-progress > div { height: 100%; border-radius: 999px; background: var(--primary); transition: width 0.3s ease; }

        @media (max-width: 900px) {
          .dx-row-wide, .dx-row-even { grid-template-columns: 1fr; }
        }

        @media (max-width: 480px) {
          .dx { gap: 20px; }
          .dx-actions { width: 100%; }
          .dx-actions .dx-btn { flex: 1; }
          .dx-chart { height: 220px; }
          .dx-stat-value { font-size: 21px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .dx-progress > div, .dx-btn { transition: none; }
        }
      `}</style>
    </Layout>
  );
}
