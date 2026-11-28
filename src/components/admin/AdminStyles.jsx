import React from "react";

/*
 * Estilos del Panel de Administración.
 * Usan las variables de main.css (--primary, --gray-*, --radius...).
 * Reemplazan por completo a styles/admin.css.
 */
export default function AdminStyles() {
  return (
    <style>{`
      .adm { display: flex; flex-direction: column; gap: 20px; font-size: 14px; line-height: 1.45; }
      .adm *, .adm *::before, .adm *::after { box-sizing: border-box; }
      .adm :focus-visible { outline: 2px solid var(--primary-light); outline-offset: 2px; }
      .adm-muted { color: var(--gray-400); }
      .adm-nowrap { white-space: nowrap; }
      .adm-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

      /* ---------- Encabezado y pestañas ---------- */
      .adm-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
      .adm-title { margin: 0; font-size: 22px; font-weight: 700; color: var(--gray-900); letter-spacing: -0.02em; line-height: 1.2; }
      .adm-desc { margin: 2px 0 0; font-size: 13px; color: var(--gray-500); }
      .adm-header-actions { display: flex; align-items: center; gap: 10px; }
      .adm-updated { font-size: 12px; color: var(--gray-400); }

      .adm-tabs { display: flex; gap: 2px; margin: -4px 0 0; border-bottom: 1px solid var(--gray-200); overflow-x: auto; scrollbar-width: none; }
      .adm-tabs::-webkit-scrollbar { display: none; }
      .adm-tab { position: relative; display: flex; align-items: center; gap: 7px; padding: 10px 12px; border: none; background: transparent; color: var(--gray-500); font-size: 13.5px; font-weight: 600; white-space: nowrap; cursor: pointer; transition: color 0.15s; }
      .adm-tab:hover, .adm-tab.is-active { color: var(--gray-900); }
      .adm-tab i { font-size: 15px; }
      .adm-tab.is-active::after { content: ""; position: absolute; left: 8px; right: 8px; bottom: -1px; height: 2px; border-radius: 2px 2px 0 0; background: var(--primary); }
      .adm-tab-badge { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; font-size: 10.5px; font-weight: 700; background: #fffbeb; color: #b45309; }
      .adm-tab-badge--primary { background: #eff6ff; color: #1d4ed8; }

      /* ---------- Botones ---------- */
      .adm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 12px; border: 1px solid var(--gray-300); border-radius: 9px; background: #fff; color: var(--gray-700); font-size: 13px; font-weight: 600; white-space: nowrap; cursor: pointer; transition: background 0.15s, border-color 0.15s; }
      .adm-btn:hover:not(:disabled) { background: var(--gray-50); }
      .adm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .adm-btn--sm { height: 30px; padding: 0 10px; font-size: 12.5px; }
      .adm-btn--block { width: 100%; height: 38px; }
      .adm-btn--primary { background: var(--primary); border-color: var(--primary); color: #fff; }
      .adm-btn--primary:hover:not(:disabled) { background: var(--primary-dark); }
      .adm-btn--success { background: #059669; border-color: #059669; color: #fff; }
      .adm-btn--success:hover:not(:disabled) { background: #047857; }
      .adm-btn--warning { color: #b45309; border-color: #fde68a; background: #fffbeb; }
      .adm-btn--warning:hover:not(:disabled) { background: #fef3c7; }
      .adm-btn--danger { color: #b91c1c; border-color: #fecaca; background: #fff; }
      .adm-btn--danger:hover:not(:disabled) { background: #fef2f2; }
      .adm-btn--ghost { border-color: transparent; background: transparent; color: var(--primary); }
      .adm-btn--ghost:hover:not(:disabled) { background: #eff6ff; }

      .adm-icon-btn { width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1px solid transparent; border-radius: 8px; background: transparent; color: var(--gray-500); font-size: 15px; cursor: pointer; transition: background 0.15s, color 0.15s; }
      .adm-icon-btn:hover:not(:disabled) { background: var(--gray-100); color: var(--gray-900); }
      .adm-icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      .adm-icon-btn--danger:hover:not(:disabled) { background: #fef2f2; color: #b91c1c; }
      .adm-icon-btn--star.is-on { color: #d97706; }
      .adm-icon-btn--star:hover:not(:disabled) { color: #d97706; background: #fffbeb; }
      .is-spinning { display: inline-block; animation: admSpin 0.8s linear infinite; }

      /* ---------- Etiquetas ---------- */
      .adm-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 999px; background: var(--gray-100); color: var(--gray-600); font-size: 11.5px; font-weight: 600; white-space: nowrap; }
      .adm-badge i { font-size: 10px; }
      .adm-badge--success { background: #ecfdf5; color: #047857; }
      .adm-badge--warning { background: #fffbeb; color: #b45309; }
      .adm-badge--primary { background: #eff6ff; color: #1d4ed8; }
      .adm-badge--danger { background: #fef2f2; color: #b91c1c; }

      .adm-avatar { flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--gray-100); color: var(--gray-700); font-weight: 700; }

      /* ---------- Tarjetas y rejillas ---------- */
      .adm-card { min-width: 0; background: #fff; border: 1px solid var(--gray-200); border-radius: var(--radius); padding: 16px; }
      .adm-card--flush { padding: 0; overflow: hidden; }
      .adm-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
      .adm-card__title { margin: 0; font-size: 14px; font-weight: 700; color: var(--gray-800); }
      .adm-card__sub { margin: 2px 0 0; font-size: 12px; color: var(--gray-500); }
      .adm-card__foot { margin-top: 10px; display: flex; justify-content: center; }

      .adm-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
      .adm-row { display: grid; gap: 12px; }
      .adm-row--wide { grid-template-columns: 1.5fr 1fr; }
      .adm-row--even { grid-template-columns: 1fr 1fr; }
      .adm-split { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr) 340px; align-items: start; }
      .adm-chart { position: relative; height: 240px; }

      .adm-stat { display: flex; flex-direction: column; gap: 6px; width: 100%; padding: 14px 16px; border: 1px solid var(--gray-200); border-radius: var(--radius); background: #fff; text-align: left; font: inherit; color: inherit; }
      .adm-stat--action { cursor: pointer; transition: border-color 0.15s; }
      .adm-stat--action:hover { border-color: var(--gray-300); }
      .adm-stat__top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .adm-stat__top i { font-size: 15px; color: var(--gray-400); }
      .adm-stat__label { font-size: 12px; font-weight: 600; color: var(--gray-500); }
      .adm-stat__value { font-size: 24px; font-weight: 700; color: var(--gray-900); letter-spacing: -0.02em; line-height: 1.15; }
      .adm-stat__hint { font-size: 11.5px; color: var(--gray-500); }
      .adm-stat--success .adm-stat__top i { color: #059669; }
      .adm-stat--warning .adm-stat__top i { color: #d97706; }
      .adm-stat--primary .adm-stat__top i { color: var(--primary); }

      /* ---------- Listas ---------- */
      .adm-list { list-style: none; margin: 0; padding: 0; }
      .adm-list__item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--gray-100); }
      .adm-list__item:last-child { border-bottom: none; padding-bottom: 0; }
      .adm-list__item:first-child { padding-top: 0; }
      .adm-item__main { flex: 1; min-width: 0; }
      .adm-item__title { font-size: 13px; font-weight: 600; color: var(--gray-800); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .adm-item__title--wrap { white-space: normal; display: flex; align-items: center; gap: 6px; }
      .adm-item__action { font-weight: 500; color: var(--gray-500); }
      .adm-item__sub { font-size: 12px; color: var(--gray-500); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .adm-item__sub--wrap { white-space: normal; overflow: visible; }
      .adm-item__meta { margin-top: 2px; font-size: 11.5px; color: var(--gray-400); }
      .adm-item__time { font-size: 11.5px; color: var(--gray-400); white-space: nowrap; }
      .adm-item__end { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

      .adm-chip-icon { width: 32px; height: 32px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 9px; background: var(--gray-100); color: var(--chip, var(--gray-600)); font-size: 14px; }
      .adm-chip-icon--primary { color: var(--primary); }
      .adm-rank { width: 20px; text-align: center; font-size: 12px; font-weight: 700; color: var(--gray-400); }
      .adm-unread-dot { width: 7px; height: 7px; flex-shrink: 0; border-radius: 50%; background: var(--primary); }
      .adm-notif.is-unread .adm-item__title { color: var(--gray-900); }
      .adm-notif__actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }

      .adm-seg { display: inline-flex; padding: 2px; border-radius: 9px; background: var(--gray-100); }
      .adm-seg button { height: 28px; padding: 0 10px; border: none; border-radius: 7px; background: transparent; color: var(--gray-500); font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap; }
      .adm-seg button.is-active { background: #fff; color: var(--gray-900); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08); }

      .adm-footnote { margin: 0; font-size: 12px; color: var(--gray-400); }

      /* ---------- Barra de herramientas ---------- */
      .adm-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px 16px; border-bottom: 1px solid var(--gray-100); }
      .adm-toolbar__count { font-size: 12.5px; color: var(--gray-500); }
      .adm-toolbar__end { margin-left: auto; }
      .adm-search { position: relative; flex: 1 1 240px; max-width: 340px; }
      .adm-search > i { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--gray-400); font-size: 14px; pointer-events: none; }
      .adm-search .adm-input { padding-left: 34px; padding-right: 34px; }
      .adm-search__clear { position: absolute; right: 2px; top: 50%; transform: translateY(-50%); width: 28px; height: 28px; }

      .adm-input { width: 100%; height: 36px; padding: 0 12px; border: 1px solid var(--gray-300); border-radius: 9px; background: #fff; color: var(--gray-900); font: inherit; font-size: 13.5px; }
      .adm-input::placeholder { color: var(--gray-400); }
      .adm-input:focus { outline: none; border-color: var(--primary-light); box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15); }
      .adm-select { width: auto; min-width: 160px; max-width: 100%; }
      .adm-textarea { height: auto; padding: 10px 12px; resize: vertical; line-height: 1.5; }

      .adm-filters { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
      .adm-filters::-webkit-scrollbar { display: none; }
      .adm-filter { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 1px solid var(--gray-200); border-radius: 999px; background: #fff; color: var(--gray-600); font-size: 12.5px; font-weight: 600; white-space: nowrap; cursor: pointer; }
      .adm-filter:hover { background: var(--gray-50); }
      .adm-filter.is-active { background: var(--gray-900); border-color: var(--gray-900); color: #fff; }
      .adm-filter__count { font-size: 11.5px; opacity: 0.7; }

      /* ---------- Tablas ---------- */
      .adm-table-wrap { overflow-x: auto; }
      .adm-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
      .adm-table th { padding: 10px 16px; border-bottom: 1px solid var(--gray-200); text-align: left; font-size: 12px; font-weight: 600; color: var(--gray-500); white-space: nowrap; }
      .adm-table td { padding: 12px 16px; border-bottom: 1px solid var(--gray-100); vertical-align: middle; color: var(--gray-700); }
      .adm-table tbody tr:last-child td { border-bottom: none; }
      .adm-table tr.is-clickable { cursor: pointer; }
      .adm-table tr.is-clickable:hover td { background: var(--gray-50); }
      .adm-table tr.is-selected td { background: #f8fafc; }
      .adm-cell-detail { max-width: 360px; color: var(--gray-600); }
      .adm-cell-end { width: 48px; text-align: right; }

      .adm-user { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 0; border: none; background: transparent; text-align: left; font: inherit; color: inherit; cursor: pointer; }
      .adm-user__text { min-width: 0; display: flex; flex-direction: column; }
      .adm-user__name { display: flex; align-items: center; gap: 6px; font-weight: 600; color: var(--gray-800); }
      .adm-user__email { font-size: 12px; color: var(--gray-500); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .adm-row-actions { display: flex; align-items: center; gap: 6px; }
      .adm-cell-stack { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
      .adm-cell-date { font-size: 12px; color: var(--gray-500); }

      .adm-action { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; color: var(--gray-700); }
      .adm-action i { color: var(--chip, var(--gray-500)); }

      /* ---------- Tarjetas para móvil (reemplazan a la tabla) ---------- */
      .adm-cards { list-style: none; margin: 0; padding: 0; }
      .adm-ucard { padding: 14px 16px; border-bottom: 1px solid var(--gray-100); }
      .adm-ucard:last-child { border-bottom: none; }
      .adm-ucard__top { display: flex; align-items: center; gap: 12px; }
      .adm-ucard__top .adm-user { flex: 1; }
      .adm-ucard__meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
      .adm-ucard__actions { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
      .adm-ucard__actions .adm-btn { flex: 1; }
      .adm-ucard__detail { margin: 10px 0 0; font-size: 13px; color: var(--gray-600); }

      /* ---------- Paginación, vacío, carga ---------- */
      .adm-pagination { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 16px; border-top: 1px solid var(--gray-100); font-size: 12.5px; color: var(--gray-500); }
      .adm-pagination__controls { display: flex; align-items: center; gap: 4px; }
      .adm-pagination__page { min-width: 52px; text-align: center; font-weight: 600; color: var(--gray-700); }

      .adm-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 36px 16px; text-align: center; color: var(--gray-500); font-size: 13px; }
      .adm-empty i { font-size: 26px; color: var(--gray-300); }
      .adm-empty strong { font-size: 14px; color: var(--gray-700); }

      .adm-loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 64px 16px; color: var(--gray-500); }
      .adm-spinner { width: 18px; height: 18px; border: 2px solid var(--gray-200); border-top-color: var(--primary); border-radius: 50%; animation: admSpin 0.8s linear infinite; }
      .adm-spinner--sm { width: 14px; height: 14px; border-color: rgba(255, 255, 255, 0.4); border-top-color: #fff; }

      /* ---------- Formulario de anuncio ---------- */
      .adm-composer form { display: flex; flex-direction: column; gap: 14px; }
      .adm-field { display: flex; flex-direction: column; gap: 6px; }
      .adm-field label { font-size: 12.5px; font-weight: 600; color: var(--gray-700); }
      .adm-field__count { align-self: flex-end; font-size: 11.5px; color: var(--gray-400); }

      /* ---------- Panel de detalles ---------- */
      .adm-drawer-root { position: fixed; inset: 0; z-index: 500; }
      .adm-backdrop { position: absolute; inset: 0; background: rgba(15, 23, 42, 0.4); }
      .adm-drawer { position: absolute; top: 0; right: 0; bottom: 0; width: min(440px, 100%); display: flex; flex-direction: column; background: #fff; border-left: 1px solid var(--gray-200); animation: admDrawerIn 0.2s ease-out; }
      .adm-drawer__head { display: flex; align-items: flex-start; gap: 14px; padding: 20px; border-bottom: 1px solid var(--gray-100); }
      .adm-drawer__id { flex: 1; min-width: 0; }
      .adm-drawer__id h2 { margin: 0; font-size: 17px; font-weight: 700; color: var(--gray-900); overflow: hidden; text-overflow: ellipsis; }
      .adm-drawer__id p { margin: 2px 0 0; font-size: 13px; color: var(--gray-500); overflow: hidden; text-overflow: ellipsis; }
      .adm-drawer__badges { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
      .adm-drawer__body { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 22px; padding: 20px calc(20px + env(safe-area-inset-bottom, 0px)) 20px 20px; }
      .adm-section-title { margin: 0 0 10px; font-size: 12px; font-weight: 700; color: var(--gray-500); text-transform: uppercase; letter-spacing: 0.04em; }

      .adm-dl { margin: 0; }
      .adm-dl__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px solid var(--gray-100); font-size: 13px; }
      .adm-dl__row:last-child { border-bottom: none; }
      .adm-dl dt { color: var(--gray-500); }
      .adm-dl dd { margin: 0; font-weight: 600; color: var(--gray-800); }
      .adm-actions { display: flex; flex-direction: column; gap: 8px; }

      .adm-mini-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .adm-mini { display: flex; flex-direction: column; align-items: center; padding: 12px 8px; border: 1px solid var(--gray-200); border-radius: 10px; }
      .adm-mini__value { font-size: 20px; font-weight: 700; color: var(--gray-900); }
      .adm-mini__label { font-size: 11.5px; color: var(--gray-500); }

      .adm-timeline { list-style: none; margin: 0; padding: 0; }
      .adm-timeline__item { display: flex; align-items: flex-start; gap: 12px; padding: 9px 0; }

      /* ---------- Aviso (toast) y acceso denegado ---------- */
      .adm-toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 600; display: flex; align-items: center; gap: 8px; max-width: calc(100vw - 32px); padding: 10px 16px; border-radius: 10px; background: var(--gray-900); color: #fff; font-size: 13px; font-weight: 500; animation: admToastIn 0.2s ease-out; }
      .adm-toast--success i { color: #34d399; }
      .adm-toast--error i { color: #f87171; }

      .adm-denied { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 80px 16px; text-align: center; }
      .adm-denied i { font-size: 34px; color: var(--gray-300); }
      .adm-denied h1 { margin: 6px 0 0; font-size: 20px; font-weight: 700; color: var(--gray-900); }
      .adm-denied p { margin: 0; color: var(--gray-500); }

      @keyframes admSpin { to { transform: rotate(360deg); } }
      @keyframes admDrawerIn { from { transform: translateX(24px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      @keyframes admSheetIn { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      @keyframes admToastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }

      /* ---------- Responsive ---------- */
      @media (max-width: 960px) {
        .adm-row--wide, .adm-row--even, .adm-split { grid-template-columns: 1fr; }
      }

      @media (max-width: 768px) {
        .adm { gap: 16px; }
        .adm-title { font-size: 20px; }
        .adm-updated { display: none; }
        .adm-toolbar { padding: 12px; }
        .adm-search { max-width: none; flex-basis: 100%; }
        .adm-select { flex: 1 1 140px; }
        .adm-toolbar__end { margin-left: 0; }
        .adm-pagination { padding: 10px 12px; }
        .adm-chart { height: 220px; }

        .adm-drawer { top: auto; left: 0; width: 100%; max-height: 90vh; border-left: none; border-radius: 16px 16px 0 0; animation-name: admSheetIn; }
        .adm-toast { bottom: calc(var(--bottom-nav-height) + 16px + env(safe-area-inset-bottom, 0px)); }
      }

      @media (max-width: 480px) {
        .adm-header-actions .adm-btn { height: 32px; }
        .adm-stat__value { font-size: 21px; }
        .adm-notif { align-items: flex-start; flex-wrap: wrap; }
        .adm-notif__actions { width: 100%; justify-content: flex-end; }
      }

      @media (prefers-reduced-motion: reduce) {
        .adm-drawer, .adm-toast, .is-spinning, .adm-spinner { animation: none; }
      }

      @media print { .adm-toast, .adm-drawer-root { display: none !important; } }
    `}</style>
  );
}