function formatearGalpon(galpon) {
  if (!galpon) return "Sin galpón asignado";
  if (typeof galpon === "string") return galpon;

  const id = galpon.id_galpon ?? galpon.id ?? "";
  const ventilacion = galpon.tipo_ventilacion ? ` · ${galpon.tipo_ventilacion}` : "";
  return id ? `Galpón #${id}${ventilacion}` : `Galpón${ventilacion}`;
}

export default function CardLote({ lote, index = 0, onSeleccionar }) {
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
      ? Math.max(0, Math.min(100, Math.round((cantidadActual / cantidadInicial) * 100)))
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
    porcentajeAves >= 95 ? "optimo" : porcentajeAves >= 88 ? "atencion" : "critico";

  return (
    <article
      className={`lote-card ${estado ? "is-activo" : "is-inactivo"}`}
      style={{ animationDelay: `${Math.min(index * 0.05, 0.35)}s` }}
      onClick={() => typeof onSeleccionar === "function" && onSeleccionar(lote)}
    >
      <div className="card-body">
        <div className="card-header-row">
          <span className="card-id">LOTE #{loteId || "—"}</span>
          <span className={`badge ${estado ? "activo" : "inactivo"}`}>
            {estado ? "Activo" : "Finalizado"}
          </span>
        </div>

        <h3 className="lote-galpon-titulo">{formatearGalpon(lote.galpon)}</h3>

        <div className="lote-info-grid">
          <div className="info-item">
            <span className="info-label">Días prod.</span>
            <span className="info-value">{diasProduccion} días</span>
          </div>
          <div className="info-item">
            <span className="info-label">Ingreso</span>
            <span className="info-value">{fechaTexto}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Peso actual</span>
            <span className="info-value">{pesoActual.toFixed(3)} kg</span>
          </div>
          <div className="info-item">
            <span className="info-label">Muertes</span>
            <span className="info-value">
              {muertes.toLocaleString("es-PE")} ({mortalidadPct}%)
            </span>
          </div>
        </div>

        <div className="lote-aves-section">
          <div className="aves-header">
            <span className="aves-label">
              <strong>{cantidadActual.toLocaleString("es-PE")}</strong> /{" "}
              {cantidadInicial.toLocaleString("es-PE")} aves
            </span>
            <span className="porcentaje-texto">{porcentajeAves}%</span>
          </div>
          <div className="progress-bar">
            <div
              className={`progress-fill progress-fill--${nivelSupervivencia}`}
              style={{ width: `${porcentajeAves}%` }}
            />
          </div>
        </div>

        <div className="lote-costos-row">
          <span>Pollito: S/ {precioPollitoBase.toFixed(2)}</span>
          <span>Costo: S/ {costoProduccion.toFixed(2)}</span>
          <span>Peso ini: {pesoInicial.toFixed(3)} kg</span>
        </div>
      </div>
    </article>
  );
}