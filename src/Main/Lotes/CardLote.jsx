/* ------------------------------------------
   Iconos inline para la tarjeta
   ------------------------------------------ */
const IconHash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
  </svg>
);

const IconBarn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9.5L12 3l9 6.5V21" />
    <path d="M3 21h18" />
    <path d="M9.5 21v-6h5v6" />
    <path d="M8 11h8" />
  </svg>
);

const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
    <path d="M8 3v3.5M16 3v3.5M3 10h18" />
  </svg>
);

const IconClock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const IconWeight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 8h14l2 12H3L5 8z" />
    <circle cx="12" cy="5" r="2.5" />
  </svg>
);

const IconHeart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s-7-4.5-7-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 21 11c0 5.5-9 10-9 10z" />
  </svg>
);

const IconArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const IconEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
  </svg>
);

const IconPower = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
    <path d="M12 2v10" />
  </svg>
);

function formatearGalpon(galpon) {
  if (!galpon) return "Sin galpón asignado";
  if (typeof galpon === "string") return galpon;

  const id = galpon.id_galpon ?? galpon.id ?? "";
  const ventilacion = galpon.tipo_ventilacion
    ? ` · ${galpon.tipo_ventilacion}`
    : "";
  return id ? `Galpón #${id}${ventilacion}` : `Galpón${ventilacion}`;
}

export default function CardLote({
  lote,
  index = 0,
  onSeleccionar,
  onEditar,
  onCambiarEstado,
  cambiandoEstado = false,
}) {
  if (!lote) return null;

  const loteId = lote.lote_id ?? "";
  const diasProduccion = Number(lote.dias_produccion ?? 0);
  const estado = Boolean(lote.estado);
  const precioPollitoBase = Number(lote.precio_pollito_base ?? 0);
  const costoProduccion = Number(lote.costo_produccion ?? 0);
  const pesoInicial = Number(lote.peso_inicial ?? 0);
  const pesoActual = Number(lote.peso_actual ?? 0);
  const muertes = Number(lote.muertes ?? 0);
  const cantidadInicial = Number(lote.cantidad_inicial ?? 0);
  const cantidadActual = Number(lote.cantidad_actual ?? cantidadInicial);

  const porcentajeAves =
    cantidadInicial > 0
      ? Math.max(
          0,
          Math.min(100, Math.round((cantidadActual / cantidadInicial) * 100))
        )
      : 0;

  const mortalidadPct =
    cantidadInicial > 0 ? ((muertes / cantidadInicial) * 100).toFixed(1) : "0.0";

  const fechaTexto = lote.fecha_ingreso
    ? new Date(lote.fecha_ingreso).toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

  const nivelSupervivencia =
    porcentajeAves >= 95
      ? "optimo"
      : porcentajeAves >= 88
      ? "atencion"
      : "critico";

  const nivelMortalidad =
    Number(mortalidadPct) <= 3
      ? "optimo"
      : Number(mortalidadPct) <= 8
      ? "atencion"
      : "critico";

  return (
    <article
      className={`lote-card ${estado ? "is-activo" : "is-inactivo"}`}
      style={{ animationDelay: `${Math.min(index * 0.05, 0.35)}s` }}
      onClick={() => typeof onSeleccionar === "function" && onSeleccionar(lote)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSeleccionar?.(lote);
        }
      }}
    >
      <div className="card-body">
        {/* Header */}
        <div className="card-header-row">
          <span className="card-id">
            <span className="card-id__icon">
              <IconHash />
            </span>
            LOTE #{loteId || "—"}
          </span>
          <span className={`badge ${estado ? "activo" : "inactivo"}`}>
            <span className="badge__dot" />
            {estado ? "Activo" : "Finalizado"}
          </span>
        </div>

        {/* Título */}
        <h3 className="lote-galpon-titulo">
          <span className="lote-galpon-titulo__icon">
            <IconBarn />
          </span>
          <span className="lote-galpon-titulo__text">
            {formatearGalpon(lote.galpon)}
          </span>
        </h3>

        {/* Info grid */}
        <div className="lote-info-grid">
          <div className="info-item">
            <span className="info-item__icon info-item__icon--neutral">
              <IconClock />
            </span>
            <div className="info-item__body">
              <span className="info-label">Días prod.</span>
              <span className="info-value">{diasProduccion} días</span>
            </div>
          </div>

          <div className="info-item">
            <span className="info-item__icon info-item__icon--neutral">
              <IconCalendar />
            </span>
            <div className="info-item__body">
              <span className="info-label">Ingreso</span>
              <span className="info-value">{fechaTexto}</span>
            </div>
          </div>

          <div className="info-item">
            <span className="info-item__icon info-item__icon--teal">
              <IconWeight />
            </span>
            <div className="info-item__body">
              <span className="info-label">Peso actual</span>
              <span className="info-value">{pesoActual.toFixed(3)} kg</span>
            </div>
          </div>

          <div className="info-item">
            <span
              className={`info-item__icon info-item__icon--${nivelMortalidad}`}
            >
              <IconHeart />
            </span>
            <div className="info-item__body">
              <span className="info-label">Muertes</span>
              <span className="info-value">
                {muertes.toLocaleString("es-PE")}{" "}
                <small>({mortalidadPct}%)</small>
              </span>
            </div>
          </div>
        </div>

        {/* Barra de aves */}
        <div className="lote-aves-section">
          <div className="aves-header">
            <span className="aves-label">
              <strong>{cantidadActual.toLocaleString("es-PE")}</strong>
              <span className="aves-sep">/</span>
              {cantidadInicial.toLocaleString("es-PE")} aves
            </span>
            <span className={`porcentaje-texto porcentaje-texto--${nivelSupervivencia}`}>
              {porcentajeAves}%
            </span>
          </div>
          <div className="progress-bar">
            <div
              className={`progress-fill progress-fill--${nivelSupervivencia}`}
              style={{ width: `${porcentajeAves}%` }}
            />
          </div>
        </div>

        {/* Footer con costos */}
        <div className="lote-costos-row">
          <span className="cost-chip">
            <span className="cost-chip__label">Pollito</span>
            <span className="cost-chip__value">S/ {precioPollitoBase.toFixed(2)}</span>
          </span>
          <span className="cost-chip">
            <span className="cost-chip__label">Costo</span>
            <span className="cost-chip__value">S/ {costoProduccion.toFixed(2)}</span>
          </span>
          <span className="cost-chip">
            <span className="cost-chip__label">Peso ini.</span>
            <span className="cost-chip__value">{pesoInicial.toFixed(3)} kg</span>
          </span>
        </div>

        {/* Acciones */}
        <div
          className="lote-card-actions"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="lote-action"
            onClick={() => onEditar?.(lote)}
            disabled={typeof onEditar !== "function"}
            title="Editar lote"
          >
            <IconEdit />
            Editar
          </button>
          <button
            type="button"
            className="lote-action lote-action--estado"
            onClick={() => onCambiarEstado?.(lote)}
            disabled={cambiandoEstado || typeof onCambiarEstado !== "function"}
            title={estado ? "Desactivar lote" : "Activar lote"}
          >
            <IconPower />
            {cambiandoEstado ? "Cambiando..." : estado ? "Desactivar" : "Activar"}
          </button>
        </div>

        {/* CTA visual */}
        <div className="lote-cta">
          Ver detalle <IconArrow />
        </div>
      </div>
    </article>
  );
}