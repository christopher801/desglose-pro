import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/authService";
import {
  getUserUnreadCount,
  getAdminUnreadCount,
} from "../services/notificationService";
import InstallButton from "./InstallButton";
import ShowNotificacionModal from "./ShowNotificacionModal";

/*
 * ============================================================
 * ARQUITECTURA DE NAVEGACIÓN
 * ============================================================
 *
 * Una sola fuente de verdad para rutas, títulos y estado activo.
 *
 * - LUGARES: dónde vive tu información (Inicio, Cotizaciones,
 *   Historial). Son las pestañas permanentes.
 * - CREAR: dónde empieza el trabajo. Un único menú con las cuatro
 *   herramientas de creación (Desglose, Croquis de vidrios,
 *   Croquis de barras y Cotización).
 * - CUENTA: perfil, plan, administración, instalación, enlaces
 *   legales y cierre de sesión.
 */

const PLACES = [
  { id: "inicio", to: "/dashboard", base: "/dashboard", icon: "bi-house-door", label: "Inicio" },
  { id: "cotizaciones", to: "/cotizaciones", base: "/cotizaciones", icon: "bi-file-earmark-text", label: "Cotizaciones" },
  { id: "historial", to: "/historial", base: "/historial", icon: "bi-clock-history", label: "Historial" },
];

const CREATE_TOOLS = [
  { id: "desglose", to: "/desglose", base: "/desglose", icon: "bi-layers", label: "Desglose", hint: "Calcula materiales de ventanas y puertas" },
  { id: "vidrios", to: "/glass-optimizer", base: "/glass-optimizer", icon: "bi-square-half", label: "Croquis de vidrios", hint: "Optimiza el corte de vidrio" },
  { id: "barras", to: "/croquis-barras", base: "/croquis-barras", icon: "bi-scissors", label: "Croquis de barras", hint: "Optimiza el corte de barras" },
  { id: "cotizacion", to: "/cotizaciones?nueva=1", base: null, icon: "bi-file-earmark-plus", label: "Cotización", hint: "Prepara una propuesta para un cliente" },
];

const PAGE_TITLES = [
  { base: "/dashboard", title: "Inicio" },
  { base: "/desglose", title: "Desglose" },
  { base: "/glass-optimizer", title: "Croquis de vidrios" },
  { base: "/croquis-barras", title: "Croquis de barras" },
  { base: "/cotizaciones", title: "Cotizaciones" },
  { base: "/historial", title: "Historial" },
  { base: "/perfil", title: "Mi perfil" },
  { base: "/planes", title: "Planes" },
  { base: "/admin", title: "Administración" },
];

const ACCOUNT_BASES = ["/perfil", "/planes", "/admin"];

const LEGAL_LINKS = [
  { path: "/legal/PrivacyPolicy.html", label: "Privacidad" },
  { path: "/legal/TermsOfService.html", label: "Términos" },
];

const matches = (pathname, base) =>
  !!base && (pathname === base || pathname.startsWith(base + "/"));

const formatBadge = (count) => (count > 99 ? "99+" : String(count));

// ============================================================
// HOOKS
// ============================================================

function useMedia(query) {
  const getMatch = () =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false;

  const [value, setValue] = useState(getMatch);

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
// PANELES (se muestran como menú en desktop y como hoja en móvil)
// ============================================================

function CreatePanel({ pathname, onPick }) {
  return (
    <>
      <p className="lx-pop-title">Crear</p>

      {CREATE_TOOLS.map((tool) => {
        const active = matches(pathname, tool.base);

        return (
          <Link
            key={tool.id}
            to={tool.to}
            className={`lx-item ${active ? "is-active" : ""}`}
            onClick={onPick}
          >
            <span className="lx-item-ico">
              <i className={`bi ${tool.icon}`} />
            </span>

            <span className="lx-item-txt">
              <strong>{tool.label}</strong>
              <small>{tool.hint}</small>
            </span>

            {active && <i className="bi bi-check2 lx-item-check" />}
          </Link>
        );
      })}
    </>
  );
}

function AccountPanel({
  nombre,
  email,
  initial,
  isAdmin,
  hasAccess,
  fullAccess,
  adminBadge,
  showInstall,
  onPick,
  onLogout,
}) {
  return (
    <>
      <div className="lx-acct-head">
        <span className="lx-avatar lx-avatar-lg">{initial}</span>

        <div className="lx-acct-id">
          <strong>{nombre}</strong>
          {email && <small>{email}</small>}
        </div>
      </div>

      <div className="lx-tags">
        <span className="lx-tag">{isAdmin ? "Administrador" : "Usuario"}</span>

        {!isAdmin && (
          <span className={`lx-tag ${fullAccess ? "is-pro" : ""}`}>
            {fullAccess ? "Full Access" : "Plan gratis"}
          </span>
        )}
      </div>

      <div className="lx-divider" />

      <Link to="/perfil" className="lx-row" onClick={onPick}>
        <i className="bi bi-person" />
        <span>Mi perfil</span>
      </Link>

      <Link to="/planes" className="lx-row" onClick={onPick}>
        <i className="bi bi-gem" />
        <span>{hasAccess ? "Ver Planes" : "Ver planes"}</span>
      </Link>

      {isAdmin && (
        <Link to="/admin" className="lx-row" onClick={onPick}>
          <i className="bi bi-shield-lock" />
          <span>Administración</span>
          {adminBadge > 0 && (
            <span className="lx-count">{formatBadge(adminBadge)}</span>
          )}
        </Link>
      )}

      {showInstall && (
        <div className="lx-install-row">
          <InstallButton className="lx-install" label="Instalar app" />
        </div>
      )}

      <div className="lx-divider" />

      <button type="button" className="lx-row lx-row-danger" onClick={onLogout}>
        <i className="bi bi-box-arrow-right" />
        <span>Cerrar sesión</span>
      </button>

      <div className="lx-legal">
        {LEGAL_LINKS.map((link) => (
          <a
            key={link.path}
            href={link.path}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.label}
          </a>
        ))}
      </div>
    </>
  );
}

// ============================================================
// LAYOUT
// ============================================================

export default function Layout({ children, unreadCount }) {
  const { user, userData, isAdmin, fullAccess } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const isMobile = useMedia("(max-width: 768px)");
  const isCompact = useMedia("(max-width: 1000px)");

  const [menu, setMenu] = useState(null); // "create" | "account" | null
  const [showNotificacionModal, setShowNotificacionModal] = useState(false);
  const [userUnreadCount, setUserUnreadCount] = useState(0);
  const [adminUnread, setAdminUnread] = useState(0);

  const pathname = location.pathname;
  const hasAccess = isAdmin || fullAccess;

  const nombre = userData?.nombre || "Usuario";
  const email = userData?.email || user?.email || "";
  const initial = nombre.charAt(0).toUpperCase() || "U";

  // ----------------------------------------------------------
  // NOTIFICACIONES — USUARIO
  // ----------------------------------------------------------

  const loadUserUnreadCount = async () => {
    if (!user?.uid || isAdmin) {
      setUserUnreadCount(0);
      return;
    }

    try {
      const result = await getUserUnreadCount(user.uid);

      setUserUnreadCount(result?.success ? result.count || 0 : 0);
    } catch (error) {
      console.error("Error cargando contador de notificaciones:", error);
      setUserUnreadCount(0);
    }
  };

  useEffect(() => {
    loadUserUnreadCount();
  }, [user?.uid, isAdmin]);

  useEffect(() => {
    if (!showNotificacionModal && user?.uid && !isAdmin) {
      loadUserUnreadCount();
    }
  }, [showNotificacionModal]);

  // ----------------------------------------------------------
  // NOTIFICACIONES — ADMIN
  // La prop unreadCount, si una página la envía, tiene prioridad.
  // ----------------------------------------------------------

  useEffect(() => {
    if (!isAdmin) {
      setAdminUnread(0);
      return undefined;
    }

    let cancelled = false;

    getAdminUnreadCount()
      .then((result) => {
        if (!cancelled) {
          setAdminUnread(result?.success ? result.count || 0 : 0);
        }
      })
      .catch(() => {
        if (!cancelled) setAdminUnread(0);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, pathname]);

  const adminBadge = typeof unreadCount === "number" ? unreadCount : adminUnread;
  const bellCount = isAdmin ? adminBadge : userUnreadCount;

  // ----------------------------------------------------------
  // MENÚS: se cierran al navegar o con Escape
  // ----------------------------------------------------------

  useEffect(() => {
    setMenu(null);
  }, [pathname, location.search]);

  useEffect(() => {
    if (!menu) return undefined;

    const onKey = (event) => {
      if (event.key === "Escape") setMenu(null);
    };

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  const toggleMenu = (name) => setMenu((current) => (current === name ? null : name));
  const closeMenu = () => setMenu(null);

  // ----------------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------------

  const handleLogout = async () => {
    setMenu(null);

    await logoutUser(user?.uid, userData?.nombre, userData?.email);

    navigate("/login");
  };

  // ----------------------------------------------------------
  // ESTADO ACTIVO Y TÍTULO
  // ----------------------------------------------------------

  const activeTool = CREATE_TOOLS.find((tool) => matches(pathname, tool.base));
  const accountActive = ACCOUNT_BASES.some((base) => matches(pathname, base));
  const adminActive = matches(pathname, "/admin");

  const pageTitle =
    PAGE_TITLES.find((page) => matches(pathname, page.base))?.title ||
    "Desglose Pro";

  const backTo = pathname.startsWith("/desglose/") ? "/desglose" : null;

  // ----------------------------------------------------------
  // PIEZAS REUTILIZADAS
  // ----------------------------------------------------------

  const bell = isAdmin ? (
    <Link
      to="/admin"
      className="lx-icon-btn"
      aria-label="Notificaciones de administración"
      title="Notificaciones"
    >
      <i className="bi bi-bell" />
      {bellCount > 0 && <span className="lx-badge">{formatBadge(bellCount)}</span>}
    </Link>
  ) : (
    <button
      type="button"
      className="lx-icon-btn"
      aria-label="Notificaciones"
      title="Notificaciones"
      onClick={() => setShowNotificacionModal(true)}
    >
      <i className="bi bi-bell" />
      {bellCount > 0 && <span className="lx-badge">{formatBadge(bellCount)}</span>}
    </button>
  );

  const accountPanel = (
    <AccountPanel
      nombre={nombre}
      email={email}
      initial={initial}
      isAdmin={isAdmin}
      hasAccess={hasAccess}
      fullAccess={fullAccess}
      adminBadge={adminBadge}
      showInstall={isCompact}
      onPick={closeMenu}
      onLogout={handleLogout}
    />
  );

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="lx">
      {/* ==================== TOP BAR ==================== */}

      {isMobile ? (
        <header className="lx-top">
          <div className="lx-top-in">
            {backTo ? (
              <Link to={backTo} className="lx-icon-btn" aria-label="Volver a sistemas">
                <i className="bi bi-arrow-left" />
              </Link>
            ) : (
              <Link to="/dashboard" className="lx-brand" aria-label="Ir al inicio">
                <img src="/icons/icon-72x72.png" alt="" className="lx-brand-img" width="28" height="28" />
              </Link>
            )}

            <h1 className="lx-m-title">{pageTitle}</h1>

            <div className="lx-top-end">{bell}</div>
          </div>
        </header>
      ) : (
        <header className="lx-top">
          <div className="lx-top-in">
            <Link to="/dashboard" className="lx-brand" aria-label="Desglose Pro, ir al inicio">
              <img src="/icons/icon-72x72.png" alt="" className="lx-brand-img" width="28" height="28" />
              <span className="lx-brand-name">Desglose Pro</span>
            </Link>

            <nav className="lx-nav" aria-label="Principal">
              {PLACES.map((place) => (
                <Link
                  key={place.id}
                  to={place.to}
                  className={`lx-tab ${matches(pathname, place.base) ? "is-active" : ""}`}
                  aria-current={matches(pathname, place.base) ? "page" : undefined}
                >
                  <i className={`bi ${place.icon}`} />
                  <span>{place.label}</span>
                </Link>
              ))}

              {isAdmin && (
                <Link
                  to="/admin"
                  className={`lx-tab ${adminActive ? "is-active" : ""}`}
                  aria-current={adminActive ? "page" : undefined}
                >
                  <i className="bi bi-shield-lock" />
                  <span>Admin</span>
                  {adminBadge > 0 && (
                    <span className="lx-count">{formatBadge(adminBadge)}</span>
                  )}
                </Link>
              )}
            </nav>

            <div className="lx-top-end">
              <div className="lx-anchor">
                <button
                  type="button"
                  className={`lx-create ${activeTool ? "is-tool" : ""}`}
                  aria-haspopup="true"
                  aria-expanded={menu === "create"}
                  onClick={() => toggleMenu("create")}
                >
                  <i className={`bi ${activeTool ? activeTool.icon : "bi-plus-lg"}`} />
                  <span>{activeTool ? activeTool.label : "Crear"}</span>
                  <i className="bi bi-chevron-down lx-caret" />
                </button>

                {menu === "create" && (
                  <div className="lx-pop" role="menu" aria-label="Crear">
                    <CreatePanel pathname={pathname} onPick={closeMenu} />
                  </div>
                )}
              </div>

              {!isCompact && (
                <InstallButton className="lx-install lx-install-top" label="Instalar" />
              )}

              {bell}

              <div className="lx-anchor">
                <button
                  type="button"
                  className={`lx-acct-btn ${menu === "account" || accountActive ? "is-on" : ""}`}
                  aria-haspopup="true"
                  aria-expanded={menu === "account"}
                  aria-label="Cuenta"
                  title={nombre}
                  onClick={() => toggleMenu("account")}
                >
                  <span className="lx-avatar">{initial}</span>
                  <i className="bi bi-chevron-down lx-caret" />
                </button>

                {menu === "account" && (
                  <div className="lx-pop lx-pop-account" role="menu" aria-label="Cuenta">
                    {accountPanel}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
      )}

      {!isMobile && menu && <div className="lx-pop-overlay" onClick={closeMenu} />}

      {/* ==================== CONTENIDO ==================== */}

      <main className="lx-main">{children}</main>

      {/* ==================== NAVEGACIÓN MÓVIL ==================== */}

      {isMobile && (
        <nav className="lx-tabbar" aria-label="Principal">
          <Link
            to="/dashboard"
            className={`lx-mtab ${matches(pathname, "/dashboard") ? "is-active" : ""}`}
          >
            <i className="bi bi-house-door" />
            <span>Inicio</span>
          </Link>

          <Link
            to="/cotizaciones"
            className={`lx-mtab ${matches(pathname, "/cotizaciones") ? "is-active" : ""}`}
          >
            <i className="bi bi-file-earmark-text" />
            <span>Cotizaciones</span>
          </Link>

          <div className="lx-mtab-center">
            <button
              type="button"
              className="lx-mcreate"
              aria-label="Crear"
              aria-haspopup="dialog"
              aria-expanded={menu === "create"}
              onClick={() => toggleMenu("create")}
            >
              <i className="bi bi-plus-lg" />
            </button>
          </div>

          <Link
            to="/historial"
            className={`lx-mtab ${matches(pathname, "/historial") ? "is-active" : ""}`}
          >
            <i className="bi bi-clock-history" />
            <span>Historial</span>
          </Link>

          <button
            type="button"
            className={`lx-mtab ${menu === "account" || accountActive ? "is-active" : ""}`}
            aria-haspopup="dialog"
            aria-expanded={menu === "account"}
            onClick={() => toggleMenu("account")}
          >
            <span className="lx-mtab-ico">
              <i className="bi bi-person-circle" />
              {isAdmin && adminBadge > 0 && <span className="lx-dot" />}
            </span>
            <span>Cuenta</span>
          </button>
        </nav>
      )}

      {isMobile && menu && (
        <>
          <div className="lx-overlay" onClick={closeMenu} />

          <div
            className="lx-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={menu === "create" ? "Crear" : "Cuenta"}
          >
            <span className="lx-grip" aria-hidden="true" />

            {menu === "create" ? (
              <CreatePanel pathname={pathname} onPick={closeMenu} />
            ) : (
              accountPanel
            )}
          </div>
        </>
      )}

      {/* ==================== MODAL DE NOTIFICACIONES ==================== */}

      {!isAdmin && (
        <ShowNotificacionModal
          show={showNotificacionModal}
          onClose={() => setShowNotificacionModal(false)}
          onUnreadChange={loadUserUnreadCount}
        />
      )}

      <style>{`
        .lx { min-height: 100vh; display: flex; flex-direction: column; }

        /* ---------- Barra superior ---------- */
        .lx-top { position: sticky; top: 0; z-index: 100; height: var(--topbar-height); background: #fff; border-bottom: 1px solid var(--gray-200); }
        .lx-top-in { height: 100%; width: 100%; padding: 0 24px; display: flex; align-items: center; gap: 28px; }
        .lx-top-end { margin-left: auto; display: flex; align-items: center; gap: 8px; }

        .lx-brand { display: flex; align-items: center; gap: 9px; color: var(--gray-900); text-decoration: none; flex-shrink: 0; }
        .lx-brand-img { width: 28px; height: 28px; flex-shrink: 0; border-radius: 8px; object-fit: cover; display: block; }
        .lx-brand-name { font-family: var(--font-heading); font-size: 15px; font-weight: 700; letter-spacing: -0.01em; }

        .lx-nav { display: flex; align-self: stretch; gap: 2px; }
        .lx-tab { position: relative; display: flex; align-items: center; gap: 7px; padding: 0 12px; font-size: 13.5px; font-weight: 600; color: var(--gray-500); text-decoration: none; transition: color 0.15s; white-space: nowrap; }
        .lx-tab i { font-size: 15px; }
        .lx-tab:hover, .lx-tab.is-active { color: var(--gray-900); }
        .lx-tab.is-active::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -1px; height: 2px; background: var(--primary); border-radius: 2px 2px 0 0; }

        .lx-count { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--danger); color: #fff; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; margin-left: auto; }
        .lx-tab .lx-count { margin-left: 0; }

        /* ---------- Botones ---------- */
        .lx-create { display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 12px; border-radius: 9px; border: 1px solid transparent; background: var(--primary); color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; transition: background 0.15s; white-space: nowrap; }
        .lx-create:hover { background: var(--primary-dark); }
        .lx-create.is-tool { background: #fff; color: var(--gray-900); border-color: var(--gray-300); }
        .lx-create.is-tool:hover { background: var(--gray-50); }
        .lx-caret { font-size: 10px; opacity: 0.7; }

        .lx-icon-btn { position: relative; width: 34px; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 9px; border: 1px solid transparent; background: transparent; color: var(--gray-600); font-size: 17px; text-decoration: none; cursor: pointer; transition: background 0.15s, color 0.15s; flex-shrink: 0; }
        .lx-icon-btn:hover { background: var(--gray-100); color: var(--gray-900); }
        .lx-badge { position: absolute; top: -3px; right: -3px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 999px; background: var(--danger); color: #fff; border: 2px solid #fff; font-size: 9.5px; font-weight: 700; line-height: 1; display: flex; align-items: center; justify-content: center; }

        .lx-acct-btn { display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px 2px 2px; border-radius: 999px; border: 1px solid transparent; background: transparent; color: var(--gray-500); cursor: pointer; transition: background 0.15s; }
        .lx-acct-btn:hover { background: var(--gray-100); }
        .lx-acct-btn.is-on { border-color: var(--gray-300); }

        .lx-avatar { width: 30px; height: 30px; border-radius: 50%; background: #0d1e3d; color: #fff; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .lx-avatar-lg { width: 40px; height: 40px; font-size: 15px; }

        .lx-brand:focus-visible, .lx-tab:focus-visible, .lx-create:focus-visible, .lx-icon-btn:focus-visible,
        .lx-acct-btn:focus-visible, .lx-item:focus-visible, .lx-row:focus-visible, .lx-mtab:focus-visible, .lx-mcreate:focus-visible {
          outline: 2px solid var(--primary-light); outline-offset: 2px;
        }

        /* ---------- Menús desplegables ---------- */
        .lx-anchor { position: relative; }
        .lx-pop-overlay { position: fixed; inset: 0; z-index: 99; }
        .lx-pop { position: absolute; top: calc(100% + 8px); right: 0; z-index: 200; width: 300px; padding: 8px; background: #fff; border: 1px solid var(--gray-200); border-radius: var(--radius); box-shadow: var(--shadow-md); }
        .lx-pop-account { width: 260px; }
        .lx-pop-title { margin: 4px 8px 6px; font-size: 12px; font-weight: 600; color: var(--gray-500); }

        .lx-item { display: flex; align-items: center; gap: 12px; padding: 9px 8px; border-radius: 10px; color: var(--gray-800); text-decoration: none; transition: background 0.15s; }
        .lx-item:hover { background: var(--gray-50); color: var(--gray-900); }
        .lx-item.is-active { background: var(--gray-50); }
        .lx-item-ico { width: 34px; height: 34px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 9px; background: var(--gray-100); color: var(--primary); font-size: 16px; }
        .lx-item-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .lx-item-txt strong { font-size: 13.5px; font-weight: 600; }
        .lx-item-txt small { font-size: 12px; color: var(--gray-500); }
        .lx-item-check { color: var(--primary); font-size: 16px; }

        .lx-acct-head { display: flex; align-items: center; gap: 12px; padding: 6px 8px 4px; }
        .lx-acct-id { min-width: 0; display: flex; flex-direction: column; }
        .lx-acct-id strong { font-size: 14px; color: var(--gray-900); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lx-acct-id small { font-size: 12px; color: var(--gray-500); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lx-tags { display: flex; gap: 6px; flex-wrap: wrap; padding: 6px 8px 2px; }
        .lx-tag { padding: 2px 9px; border-radius: 999px; background: var(--gray-100); color: var(--gray-600); font-size: 11.5px; font-weight: 600; }
        .lx-tag.is-pro { background: #eff6ff; color: var(--primary); }
        .lx-divider { height: 1px; margin: 8px 0; background: var(--gray-100); }

        .lx-row { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 8px; border: none; border-radius: 9px; background: transparent; color: var(--gray-700); font-size: 13.5px; font-weight: 500; text-align: left; text-decoration: none; cursor: pointer; transition: background 0.15s; }
        .lx-row:hover { background: var(--gray-50); color: var(--gray-900); }
        .lx-row i { font-size: 16px; color: var(--gray-500); width: 18px; text-align: center; }
        .lx-row-danger, .lx-row-danger i { color: var(--danger); }
        .lx-row-danger:hover { background: rgba(239, 68, 68, 0.06); color: var(--danger); }

        .lx-legal { display: flex; gap: 14px; padding: 8px 8px 2px; }
        .lx-legal a { font-size: 11.5px; color: var(--gray-400); text-decoration: none; }
        .lx-legal a:hover { color: var(--gray-600); text-decoration: underline; }

        /* ---------- InstallButton (se adapta al diseño) ---------- */
        .lx-install.ib-wrap { display: block; }
        .lx-install .ib-btn { width: 100%; justify-content: flex-start; gap: 10px; padding: 9px 8px; border: none; border-radius: 9px; background: transparent; color: var(--gray-700); box-shadow: none; font-family: inherit; font-size: 13.5px; font-weight: 500; }
        .lx-install .ib-btn:hover { transform: none; box-shadow: none; background: var(--gray-50); color: var(--gray-900); }
        .lx-install .ib-btn i { font-size: 16px; color: var(--gray-500); width: 18px; text-align: center; }
        .lx-install-row { margin-top: 0; }
        .lx-install-top.ib-wrap { display: inline-block; }
        .lx-install-top .ib-btn { width: auto; justify-content: center; gap: 6px; height: 34px; padding: 0 12px; border: 1px solid var(--gray-300); background: #fff; font-size: 13px; font-weight: 600; white-space: nowrap; }
        .lx-install-top .ib-btn i { width: auto; color: var(--gray-600); font-size: 14px; }

        /* ---------- Contenido ---------- */
        .lx-main { flex: 1; min-width: 0; overflow-x: hidden; }
        /* El contenido ocupa todo el ancho disponible (main.css lo limitaba a 1200px) */
        .lx-main .page-content { max-width: none; }

        /* ---------- Compacto (tablet) ---------- */
        @media (max-width: 1000px) {
          .lx-top-in { gap: 16px; padding: 0 16px; }
          .lx-brand-name { display: none; }
          .lx-tab { padding: 0 10px; }
          .lx-tab i { display: none; }
        }

        /* ---------- Móvil ---------- */
        .lx-m-title { flex: 1; min-width: 0; margin: 0; font-family: var(--font-heading); font-size: 16px; font-weight: 700; color: var(--gray-900); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lx-top-end:only-child { margin-left: auto; }

        .lx-tabbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 100; display: flex; align-items: stretch; height: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px)); padding: 0 4px env(safe-area-inset-bottom, 0px); background: #fff; border-top: 1px solid var(--gray-200); }
        .lx-mtab { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; border: none; background: transparent; color: var(--gray-500); font-size: 10.5px; font-weight: 600; text-decoration: none; cursor: pointer; }
        .lx-mtab i { font-size: 20px; line-height: 1; }
        .lx-mtab.is-active { color: var(--primary); }
        .lx-mtab-ico { position: relative; display: inline-flex; }
        .lx-dot { position: absolute; top: -1px; right: -3px; width: 9px; height: 9px; border-radius: 50%; background: var(--danger); border: 2px solid #fff; box-sizing: content-box; }
        .lx-mtab-center { flex: 1; display: flex; align-items: center; justify-content: center; }
        .lx-mcreate { width: 48px; height: 38px; display: flex; align-items: center; justify-content: center; border: none; border-radius: 12px; background: var(--primary); color: #fff; font-size: 20px; cursor: pointer; }
        .lx-mcreate:active { background: var(--primary-dark); }

        .lx-overlay { position: fixed; inset: 0; z-index: 290; background: rgba(15, 23, 42, 0.4); }
        .lx-sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 300; max-height: 82vh; overflow-y: auto; padding: 8px 12px calc(14px + env(safe-area-inset-bottom, 0px)); background: #fff; border-radius: 16px 16px 0 0; animation: lxSheetIn 0.18s ease-out; }
        .lx-grip { display: block; width: 36px; height: 4px; margin: 2px auto 10px; border-radius: 999px; background: var(--gray-300); }
        .lx-sheet .lx-item { padding: 11px 8px; }
        .lx-sheet .lx-row { padding: 12px 8px; }
        .lx-sheet .lx-install .ib-btn { padding: 12px 8px; }

        @media (max-width: 768px) {
          .lx-top-in { padding: 0 12px; gap: 10px; }
          .lx-main { padding-bottom: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom, 0px)); }
        }

        @keyframes lxSheetIn {
          from { transform: translateY(24px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .lx-sheet { animation: none; }
          .lx-tab, .lx-create, .lx-icon-btn, .lx-item, .lx-row { transition: none; }
        }

        @media print {
          .lx-top, .lx-tabbar, .lx-sheet, .lx-overlay, .lx-pop-overlay { display: none !important; }
          .lx-main { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}