import "./CardGalpon.css";

export default function CardGalpon({ galpon, onSeleccionar }) {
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
    </article>
  );
}