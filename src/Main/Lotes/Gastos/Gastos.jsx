import { useCallback, useEffect, useMemo, useState } from "react";
import { apiServer } from "../../../utils/apiServer";
import "./Gastos.css";

const TIPOS_GASTO = [
  "ALIMENTO_INICIO",
  "ALIMENTO_ENGORDE",
  "TRANSPORTE",
  "MEDICINA",
];

function fechaHoyInput() {
  const hoy = new Date();
  const offset = hoy.getTimezoneOffset();
  const local = new Date(hoy.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
}

function formatearFecha(fechaStr) {
  if (!fechaStr) return "—";
  const d = new Date(fechaStr);
  if (Number.isNaN(d.getTime())) return String(fechaStr);
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatoMoneda(valor) {
  const num = Number(valor ?? 0);
  return `S/ ${num.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function extraerLista(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.array)) return res.array;
  return [];
}

function formatearTipo(tipo) {
  return String(tipo || "GENERAL").replaceAll("_", " ");
}

function slugTipo(tipo) {
  return String(tipo || "general")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

function CardGasto({ gasto, totalGeneral }) {
  const tipo = String(gasto.tipo_gasto || "GENERAL").toUpperCase();
  const claseTipo = slugTipo(tipo);
  const monto = Number(gasto.monto_total ?? 0);
  const pesoPct =
    totalGeneral > 0 ? Math.min(100, (monto / totalGeneral) * 100) : 0;

  return (
    <article className={`gst-card gst-card--${claseTipo}`}>
      <div className="gst-card-top">
        <span className={`gst-badge ${claseTipo}`}>{formatearTipo(tipo)}</span>
        <span className="gst-id">
          #{String(gasto.id_gasto ?? 0).padStart(3, "0")}
        </span>
      </div>

      <div className="gst-card-main">
        <h4 className="gst-concepto">{gasto.concepto || "Sin concepto"}</h4>
        <span className="gst-fecha">{formatearFecha(gasto.fecha)}</span>
      </div>

      <div className="gst-card-bottom">
        <div className="gst-monto-wrap">
          <strong className="gst-monto">{formatoMoneda(monto)}</strong>
          {totalGeneral > 0 && (
            <span className="gst-peso">{pesoPct.toFixed(1)}% del total</span>
          )}
        </div>
      </div>
    </article>
  );
}

function ModalNuevoGasto({ idLote, onCerrar, onCreado }) {
  const [form, setForm] = useState({
    tipo_gasto: TIPOS_GASTO[0],
    fecha: fechaHoyInput(),
    monto_total: "",
    concepto: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !enviando) onCerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enviando, onCerrar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm("");

    const montoNum = Number(form.monto_total);
    if (!form.concepto.trim()) {
      setErrorForm("Ingresa un concepto para el gasto.");
      return;
    }
    if (!form.monto_total || Number.isNaN(montoNum) || montoNum <= 0) {
      setErrorForm("Ingresa un monto válido mayor a 0.");
      return;
    }
    if (!form.fecha) {
      setErrorForm("Selecciona una fecha.");
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        id_lote: Number(idLote),
        tipo_gasto: form.tipo_gasto.toUpperCase(),
        fecha: form.fecha,
        monto_total: montoNum,
        concepto: form.concepto.trim(),
      };

      const res = await apiServer("gastos", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res && typeof res === "object" && res.success === false) {
        throw new Error(res.message || "No se pudo registrar el gasto.");
      }

      onCreado(res?.data ?? payload);
      onCerrar();
    } catch (err) {
      setErrorForm(err?.message || "Error al guardar el gasto en el servidor.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="gst-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-gasto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !enviando) onCerrar();
      }}
    >
      <div className="gst-modal">
        <div className="gst-modal-head">
          <div>
            <span className="gst-modal-tag">LOTE #{idLote}</span>
            <h3 id="titulo-modal-gasto">Registrar nuevo gasto</h3>
          </div>
          <button
            type="button"
            className="gst-modal-close"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="gst-form">
          <div className="gst-field">
            <label>Tipo de gasto</label>
            <div className="gst-tipo-selector">
              {TIPOS_GASTO.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  className={`gst-tipo-chip ${
                    form.tipo_gasto === tipo ? "is-selected" : ""
                  }`}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, tipo_gasto: tipo }))
                  }
                  disabled={enviando}
                >
                  {formatearTipo(tipo)}
                </button>
              ))}
            </div>
          </div>

          <div className="gst-row-2">
            <div className="gst-field">
              <label htmlFor="monto_total">Monto total (S/)</label>
              <input
                id="monto_total"
                name="monto_total"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.monto_total}
                onChange={handleChange}
                disabled={enviando}
                required
              />
            </div>

            <div className="gst-field">
              <label htmlFor="fecha">Fecha</label>
              <input
                id="fecha"
                name="fecha"
                type="date"
                value={form.fecha}
                onChange={handleChange}
                disabled={enviando}
                required
              />
            </div>
          </div>

          <div className="gst-field">
            <label htmlFor="concepto">Concepto / detalle</label>
            <input
              id="concepto"
              name="concepto"
              type="text"
              maxLength={255}
              placeholder="Ej. Alimento inicio 5 sacos, flete, vacuna..."
              value={form.concepto}
              onChange={handleChange}
              disabled={enviando}
              required
            />
          </div>

          {errorForm && <div className="gst-form-error">{errorForm}</div>}

          <div className="gst-modal-actions">
            <button
              type="button"
              className="gst-btn-secundario"
              onClick={onCerrar}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="gst-btn-primario"
              disabled={enviando}
            >
              {enviando ? "Guardando..." : "Guardar gasto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Gastos({ idLote }) {
  const [gastos, setGastos] = useState([]);
  const [filtroTipo, setFiltroTipo] = useState("TODOS");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);

  const cargarGastos = useCallback(async () => {
    if (!idLote) {
      setCargando(false);
      setError("ID de lote no especificado.");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const res = await apiServer(`gastos/${idLote}`);
      if (res && typeof res === "object" && res.success === false) {
        throw new Error(res.message || "No se pudieron obtener los gastos.");
      }
      setGastos(extraerLista(res));
    } catch (err) {
      setError(err?.message || "No se pudieron obtener los gastos del lote.");
    } finally {
      setCargando(false);
    }
  }, [idLote]);

  useEffect(() => {
    cargarGastos();
  }, [cargarGastos]);

  const totalGeneral = useMemo(
    () => gastos.reduce((acc, item) => acc + Number(item.monto_total ?? 0), 0),
    [gastos]
  );

  const desgloseTipos = useMemo(() => {
    const mapa = new Map();
    for (const g of gastos) {
      const clave = String(g.tipo_gasto || "OTRO").toUpperCase();
      mapa.set(clave, (mapa.get(clave) || 0) + Number(g.monto_total ?? 0));
    }
    return Array.from(mapa.entries()).map(([tipo, monto]) => ({
      tipo,
      slug: slugTipo(tipo),
      monto,
      pct: totalGeneral > 0 ? (monto / totalGeneral) * 100 : 0,
    }));
  }, [gastos, totalGeneral]);

  const gastosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return gastos.filter((g) => {
      const tipoMatch =
        filtroTipo === "TODOS" ||
        String(g.tipo_gasto || "").toUpperCase() === filtroTipo;
      if (!tipoMatch) return false;
      if (!q) return true;
      const concepto = String(g.concepto || "").toLowerCase();
      const tipo = String(g.tipo_gasto || "").toLowerCase();
      return concepto.includes(q) || tipo.includes(q);
    });
  }, [gastos, filtroTipo, busqueda]);

  const totalMostrado = useMemo(
    () =>
      gastosFiltrados.reduce(
        (acc, item) => acc + Number(item.monto_total ?? 0),
        0
      ),
    [gastosFiltrados]
  );

  return (
    <section className="gst-shell">
      {/* Cabecera principal */}
      <div className="gst-top">
        <div>
          <span className="gst-eyebrow">Finanzas del Lote</span>
          <h3 className="gst-titulo">Gastos del lote #{idLote}</h3>
          <p className="gst-subtitulo">
            Control de egresos por alimento, transporte y medicina
          </p>
        </div>

        <div className="gst-top-right">
          <div className="gst-metrica">
            <span>Registros</span>
            <strong>{gastosFiltrados.length}</strong>
          </div>
          <div className="gst-metrica is-destacada">
            <span>
              {filtroTipo === "TODOS" && !busqueda.trim()
                ? "Total acumulado"
                : "Subtotal filtrado"}
            </span>
            <strong>{formatoMoneda(totalMostrado)}</strong>
          </div>
          <button
            type="button"
            className="gst-btn-primario"
            onClick={() => setModalAbierto(true)}
            disabled={!idLote}
          >
            + Nuevo gasto
          </button>
        </div>
      </div>

      {/* Distribución por categoría */}
      {!cargando && !error && gastos.length > 0 && (
        <div className="gst-distribucion" aria-label="Distribución de gastos">
          <div className="gst-dist-head">
            <span>Composición del gasto</span>
            <strong>{formatoMoneda(totalGeneral)} total</strong>
          </div>
          <div className="gst-dist-bar">
            {desgloseTipos.map((item) => (
              <div
                key={item.tipo}
                className={`gst-dist-seg gst-seg--${item.slug}`}
                style={{ width: `${Math.max(item.pct, 4)}%` }}
                title={`${formatearTipo(item.tipo)}: ${formatoMoneda(
                  item.monto
                )} (${item.pct.toFixed(1)}%)`}
              />
            ))}
          </div>
          <div className="gst-dist-leyenda">
            {desgloseTipos.map((item) => (
              <span key={item.tipo} className="gst-leyenda-item">
                <i className={`gst-dot gst-dot--${item.slug}`} />
                {formatearTipo(item.tipo)} · <strong>{item.pct.toFixed(0)}%</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Barra de filtros + búsqueda */}
      <div className="gst-toolbar">
        <div
          className="gst-filtros"
          role="group"
          aria-label="Filtrar por tipo de gasto"
        >
          {["TODOS", ...TIPOS_GASTO].map((tipo) => (
            <button
              key={tipo}
              type="button"
              className={`gst-filtro-btn ${
                filtroTipo === tipo ? "is-active" : ""
              }`}
              onClick={() => setFiltroTipo(tipo)}
            >
              {tipo === "TODOS" ? "Todos" : formatearTipo(tipo)}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="gst-search"
          placeholder="Buscar concepto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          aria-label="Buscar gasto por concepto"
        />
      </div>

      {cargando && (
        <div className="gst-grid">
          <div className="gst-sk" />
          <div className="gst-sk" />
          <div className="gst-sk" />
        </div>
      )}

      {!cargando && error && (
        <div className="gst-vacio is-error">
          <p>{error}</p>
          <button
            type="button"
            className="gst-btn-secundario"
            onClick={cargarGastos}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && gastosFiltrados.length === 0 && (
        <div className="gst-vacio">
          <p>
            {gastos.length === 0
              ? "Aún no hay gastos registrados para este lote."
              : "No hay gastos que coincidan con el filtro o búsqueda."}
          </p>
          {gastos.length === 0 ? (
            <button
              type="button"
              className="gst-btn-primario"
              onClick={() => setModalAbierto(true)}
            >
              + Registrar primer gasto
            </button>
          ) : (
            <button
              type="button"
              className="gst-btn-secundario"
              onClick={() => {
                setFiltroTipo("TODOS");
                setBusqueda("");
              }}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {!cargando && !error && gastosFiltrados.length > 0 && (
        <div className="gst-grid">
          {gastosFiltrados.map((gasto, idx) => (
            <CardGasto
              key={gasto.id_gasto ?? `${gasto.tipo_gasto}-${idx}`}
              gasto={gasto}
              totalGeneral={totalGeneral}
            />
          ))}
        </div>
      )}

      {modalAbierto && (
        <ModalNuevoGasto
          idLote={idLote}
          onCerrar={() => setModalAbierto(false)}
          onCreado={() => cargarGastos()}
        />
      )}
    </section>
  );
}