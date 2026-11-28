import React, { useEffect, useMemo, useState } from "react";

import {
  Avatar,
  DaysBadge,
  EmptyState,
  Pagination,
  formatDate,
  getDaysSince,
  useIsNarrow,
} from "./adminShared";

const PAGE_SIZE = 10;

const USER_FILTERS = [
  { id: "all", label: "Todos" },
  { id: "active", label: "Activos" },
  { id: "pending", label: "Pendientes" },
  { id: "full", label: "Full Access" },
  { id: "admin", label: "Admins" },
];

const matchesFilter = (user, filter) => {
  switch (filter) {
    case "active":
      return !!user.isActive;
    case "pending":
      return !user.isActive && user.role !== "admin";
    case "full":
      return !!user.fullAccess;
    case "admin":
      return user.role === "admin";
    default:
      return true;
  }
};

function UserCell({ user, onSelect }) {
  const isAdminUser = user.role === "admin";

  return (
    <button
      type="button"
      className="adm-user"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(user.id);
      }}
    >
      <Avatar name={user.nombre} email={user.email} />

      <span className="adm-user__text">
        <span className="adm-user__name">
          {user.nombre || "Sin nombre"}
          {isAdminUser && <span className="adm-badge adm-badge--primary">Admin</span>}
        </span>

        <span className="adm-user__email">{user.email}</span>
      </span>
    </button>
  );
}

function StatusBadge({ user }) {
  return (
    <span className={`adm-badge adm-badge--${user.isActive ? "success" : "warning"}`}>
      {user.isActive ? "Activo" : "Pendiente"}
    </span>
  );
}

function AccessBadge({ user }) {
  if (user.role === "admin") return <span className="adm-muted">—</span>;

  return user.fullAccess ? (
    <span className="adm-badge adm-badge--primary">
      <i className="bi bi-star-fill" aria-hidden="true" />
      Full Access
    </span>
  ) : (
    <span className="adm-badge">Normal</span>
  );
}

function UserActions({ user, onUnlock, onLock, onGrantFullAccess, onRevokeFullAccess, wide }) {
  if (user.role === "admin") return <span className="adm-muted">—</span>;

  return (
    <>
      {user.isActive ? (
        <button
          type="button"
          className="adm-btn adm-btn--warning adm-btn--sm"
          onClick={() => onLock(user)}
        >
          <i className="bi bi-lock" aria-hidden="true" />
          Bloquear
        </button>
      ) : (
        <button
          type="button"
          className="adm-btn adm-btn--success adm-btn--sm"
          onClick={() => onUnlock(user)}
        >
          <i className="bi bi-unlock" aria-hidden="true" />
          Activar
        </button>
      )}

      {wide ? (
        <button
          type="button"
          className="adm-btn adm-btn--sm"
          onClick={() => (user.fullAccess ? onRevokeFullAccess(user) : onGrantFullAccess(user))}
        >
          <i className={`bi ${user.fullAccess ? "bi-star" : "bi-star-fill"}`} aria-hidden="true" />
          {user.fullAccess ? "Quitar Full Access" : "Dar Full Access"}
        </button>
      ) : (
        <button
          type="button"
          className={`adm-icon-btn adm-icon-btn--star${user.fullAccess ? " is-on" : ""}`}
          onClick={() => (user.fullAccess ? onRevokeFullAccess(user) : onGrantFullAccess(user))}
          title={user.fullAccess ? "Quitar Full Access" : "Dar Full Access"}
          aria-label="Full Access"
          aria-pressed={!!user.fullAccess}
        >
          <i className={`bi ${user.fullAccess ? "bi-star-fill" : "bi-star"}`} aria-hidden="true" />
        </button>
      )}
    </>
  );
}

export default function AdminUsers({
  users,
  filter,
  onFilterChange,
  selectedId,
  onSelectUser,
  onUnlock,
  onLock,
  onGrantFullAccess,
  onRevokeFullAccess,
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const isNarrow = useIsNarrow(768);

  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const counts = useMemo(
    () =>
      USER_FILTERS.reduce((acc, f) => {
        acc[f.id] = users.filter((u) => matchesFilter(u, f.id)).length;
        return acc;
      }, {}),
    [users],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return users.filter((u) => {
      if (!matchesFilter(u, filter)) return false;
      if (!q) return true;

      return (
        (u.nombre || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q)
      );
    });
  }, [users, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const actionProps = { onUnlock, onLock, onGrantFullAccess, onRevokeFullAccess };

  return (
    <section className="adm-card adm-card--flush">
      {/* BARRA DE HERRAMIENTAS */}

      <div className="adm-toolbar">
        <div className="adm-search">
          <i className="bi bi-search" aria-hidden="true" />

          <input
            type="text"
            className="adm-input"
            placeholder="Buscar por nombre o email"
            aria-label="Buscar usuarios"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              className="adm-icon-btn adm-search__clear"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="adm-filters" role="group" aria-label="Filtrar usuarios">
          {USER_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`adm-filter${filter === f.id ? " is-active" : ""}`}
              onClick={() => onFilterChange(f.id)}
              aria-pressed={filter === f.id}
            >
              {f.label}
              <span className="adm-filter__count">{counts[f.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* LISTADO */}

      {filtered.length === 0 ? (
        <EmptyState
          icon="bi-search"
          title="No se encontraron usuarios"
          text="Prueba con otra búsqueda o cambia el filtro."
        />
      ) : (
        <>
          {isNarrow ? (
            <ul className="adm-cards">
              {pageItems.map((u) => (
                <li key={u.id} className="adm-ucard">
                  <div className="adm-ucard__top">
                    <UserCell user={u} onSelect={onSelectUser} />
                    <StatusBadge user={u} />
                  </div>

                  <div className="adm-ucard__meta">
                    <AccessBadge user={u} />

                    {u.role !== "admin" && <DaysBadge days={getDaysSince(u.createdAt)} />}

                    <span className="adm-cell-date">Registro {formatDate(u.createdAt)}</span>
                  </div>

                  {u.role !== "admin" && (
                    <div className="adm-ucard__actions">
                      <UserActions user={u} wide {...actionProps} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Estado</th>
                    <th>Acceso</th>
                    <th>Antigüedad</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {pageItems.map((u) => (
                    <tr
                      key={u.id}
                      className={`is-clickable${u.id === selectedId ? " is-selected" : ""}`}
                      onClick={() => onSelectUser(u.id)}
                    >
                      <td>
                        <UserCell user={u} onSelect={onSelectUser} />
                      </td>

                      <td>
                        <StatusBadge user={u} />
                      </td>

                      <td>
                        <AccessBadge user={u} />
                      </td>

                      <td>
                        {u.role === "admin" ? (
                          <span className="adm-muted">—</span>
                        ) : (
                          <div className="adm-cell-stack">
                            <DaysBadge days={getDaysSince(u.createdAt)} />
                            <span className="adm-cell-date">{formatDate(u.createdAt)}</span>
                          </div>
                        )}
                      </td>

                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="adm-row-actions">
                          <UserActions user={u} {...actionProps} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            onChange={setPage}
            label="usuarios"
          />
        </>
      )}
    </section>
  );
}