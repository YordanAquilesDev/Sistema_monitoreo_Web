import "./CardGalpon.css";

const IconEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
  </svg>
);

const IconTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v5M14 11v5" />
  </svg>
);

const IconPower = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
    <path d="M12 2v10" />
  </svg>
);

export default function CardGalpon({
  galpon,
  onSeleccionar,
  onEditar,
  onEliminar,
  onCambiarEstado,
  cambiandoEstado = false,
}) {
  if (!galpon) return null;

  const idGalpon = galpon.id_galpon ?? galpon.id ?? "";
  const nombre = galpon.nombre?.trim() || `Galpón #${idGalpon}`;
  const capacidad = Number(galpon.capacidad ?? 0);
  const areaRaw = galpon.area ?? galpon.areaM2 ?? null;
  const area = areaRaw != null && areaRaw !== "" ? Number(areaRaw) : null;
  const ventilacion = String(
    galpon.tipo_ventilacion ?? galpon.tipoVentilacion ?? "NO_ESPECIFICADA"
  ).toUpperCase();
  const estaActivo = Boolean(galpon.estado ?? galpon.activo);

  // Densidad teórica aves/m² si hay capacidad y área válidas
  const densidad =
    area && area > 0 && capacidad > 0 ? (capacidad / area).toFixed(1) : null;

  const esInteractivo = typeof onSeleccionar === "function";

  const handleClick = () => {
    if (esInteractivo) onSeleccionar(galpon);
  };

  const handleKeyDown = (e) => {
    if (!esInteractivo) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSeleccionar(galpon);
    }
  };

  const ventClass = ventilacion.toLowerCase().replace(/[^a-z]/g, "");

  return (
    <article
      className={`galpon-card ${estaActivo ? "is-activo" : "is-inactivo"} ${
        esInteractivo ? "is-clickable" : ""
      }`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={esInteractivo ? "button" : undefined}
      tabIndex={esInteractivo ? 0 : undefined}
    >
      <div className="galpon-card__top">
        <span className="galpon-card__id">GALPÓN #{idGalpon || "—"}</span>
        <span className={`galpon-badge ${estaActivo ? "is-ok" : "is-off"}`}>
          {estaActivo ? "Activo" : "Inactivo"}
        </span>
      </div>

      <h3 className="galpon-card__title">{nombre}</h3>

      <dl className="galpon-card__metrics">
        <div className="metric-box">
          <dt>Capacidad</dt>
          <dd>{capacidad.toLocaleString("es-PE")} aves</dd>
        </div>

        <div className="metric-box">
          <dt>Área</dt>
          <dd>
            {area != null
              ? `${area.toLocaleString("es-PE", { maximumFractionDigits: 2 })} m²`
              : "—"}
          </dd>
        </div>
      </dl>

      <div className="galpon-card__footer">
        <span className={`vent-pill vent-pill--${ventClass}`}>
          <i className="vent-dot" aria-hidden="true" />
          Ventilación {ventilacion.toLowerCase()}
        </span>

        <span className="galpon-card__meta">
          {densidad ? `${densidad} aves/m²` : esInteractivo ? "Ver lotes →" : ""}
        </span>
      </div>

      <div
        className="galpon-card__actions"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="galpon-action galpon-action--estado"
          onClick={() => onCambiarEstado?.(galpon)}
          disabled={cambiandoEstado || typeof onCambiarEstado !== "function"}
          title={estaActivo ? "Desactivar galpón" : "Activar galpón"}
        >
          <IconPower />
          {cambiandoEstado ? "Cambiando..." : estaActivo ? "Desactivar" : "Activar"}
        </button>

        <button
          type="button"
          className="galpon-action"
          onClick={() => onEditar?.(galpon)}
          disabled={typeof onEditar !== "function"}
          title="Editar galpón"
        >
          <IconEdit />
          Editar
        </button>

        <button
          type="button"
          className="galpon-action galpon-action--danger"
          onClick={() => onEliminar?.(galpon)}
          disabled={typeof onEliminar !== "function"}
          title="Eliminar galpón"
        >
          <IconTrash />
          Eliminar
        </button>
      </div>
    </article>
  );
}