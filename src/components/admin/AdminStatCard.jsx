import React from "react";

export default function AdminStatCard({
  icon,
  label,
  value,
  hint,
  tone,
  onClick,
  compact = false,
}) {
  const className = [
    "adm-stat",
    tone ? `adm-stat--${tone}` : "",
    compact ? "adm-stat--compact" : "",
    onClick ? "adm-stat--action" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span className="adm-stat__top">
        <span className="adm-stat__label">{label}</span>
        {icon && <i className={`bi ${icon}`} aria-hidden="true" />}
      </span>

      <span className="adm-stat__value">{value}</span>

      {hint && <span className="adm-stat__hint">{hint}</span>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}