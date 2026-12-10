import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  actualizarGasto,
  idGastoDe,
  listarGastosPorLote,
  registrarGasto,
} from "./gastoService";
import "./Gastos.css";

const TIPOS_GASTO = [
  "ALIMENTO_INICIO",
  "ALIMENTO_ENGORDE",
  "TRANSPORTE",
  "MEDICINA",
  "ALIMENTO_CRECIMIENTO",
];

/* ------------------------------------------
   Iconos inline
   ------------------------------------------ */
const IconMoney = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 8h4a3 3 0 0 1 0 6H8m0 0v3m0-9v12" />
  </svg>
);

const IconReceipt = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3v18l2-1.5L9 21l2-1.5L13 21l2-1.5L17 21l2-1.5V3l-2 1.5L15 3l-2 1.5L11 3 9 4.5 7 3 5 4.5" />
    <path d="M9 9h6M9 13h6M9 17h4" />
  </svg>
);

const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IconClose = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const IconAlert = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 2 21h20L12 3z" />
    <path d="M12 10v5" />
    <circle cx="12" cy="18" r="0.7" fill="currentColor" />
  </svg>
);

const IconEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

/* Iconos por tipo de gasto */
const IconSeed = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22c5-4 7-8 7-12a7 7 0 0 0-14 0c0 4 2 8 7 12z" />
    <path d="M12 8v6" />
  </svg>
);

const IconWheat = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22V8" />
    <path d="M8 6c1.5 0 4 1 4 4-1.5 0-4-1-4-4z" />
    <path d="M16 6c-1.5 0-4 1-4 4 1.5 0 4-1 4-4z" />
    <path d="M8 11c1.5 0 4 1 4 4-1.5 0-4-1-4-4z" />
    <path d="M16 11c-1.5 0-4 1-4 4 1.5 0 4-1 4-4z" />
    <path d="M8 16c1.5 0 4 1 4 4-1.5 0-4-1-4-4z" />
    <path d="M16 16c-1.5 0-4 1-4 4 1.5 0 4-1 4-4z" />
  </svg>
);

const IconTruck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="6" width="14" height="11" rx="1.5" />
    <path d="M15 9h4l3 3v5h-7" />
    <circle cx="6.5" cy="17.5" r="2" />
    <circle cx="17.5" cy="17.5" r="2" />
  </svg>
);

const IconPill = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.5 20.5a6 6 0 0 1-8.5-8.5l9.5-9.5a6 6 0 0 1 8.5 8.5z" />
    <path d="m8.5 8.5 7 7" />
  </svg>
);

const IconEmpty = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3v18l2-1.5L9 21l2-1.5L13 21l2-1.5L17 21l2-1.5V3l-2 1.5L15 3l-2 1.5L11 3 9 4.5 7 3 5 4.5" />
    <path d="M9 9h6M9 13h6M9 17h4" />
  </svg>
);

const ICONOS_TIPO = {
  "alimento-inicio": IconSeed,
  "alimento-engorde": IconWheat,
  transporte: IconTruck,
  medicina: IconPill,
  "compra-pollito": IconReceipt,
  general: IconReceipt,
};

const IconosTipoFallback = IconReceipt;

/* ------------------------------------------
   Utilidades
   ------------------------------------------ */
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

function fechaInputDesde(valor) {
  if (!valor) return "";
  if (typeof valor === "string") return valor.slice(0, 10);
  if (Array.isArray(valor)) {
    const [anio, mes, dia] = valor;
    if (!anio || !mes || !dia) return "";
    return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
  }
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().split("T")[0];
}

function formatearTipo(tipo) {
  return String(tipo || "GENERAL").replaceAll("_", " ");
}

function slugTipo(tipo) {
  return String(tipo || "general")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

/* ------------------------------------------
   CardGasto
   ------------------------------------------ */
function CardGasto({ gasto, totalGeneral, onEditar }) {
  const tipo = String(gasto.tipo_gasto || "GENERAL").toUpperCase();
  const claseTipo = slugTipo(tipo);
  const monto = Number(gasto.monto_total ?? 0);
  const pesoPct =
    totalGeneral > 0 ? Math.min(100, (monto / totalGeneral) * 100) : 0;

  const Icono = ICONOS_TIPO[claseTipo] || ICONOS_TIPO.general;

  return (
    <article className={`gst-card gst-card--${claseTipo}`}>
      <div className="gst-card-top">
        <span className={`gst-badge gst-badge--${claseTipo}`}>
          <span className="gst-badge__icon">
            <Icono />
          </span>
          {formatearTipo(tipo)}
        </span>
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

      <div className="gst-card-actions">
        <button
          type="button"
          className="gst-card-action"
          onClick={() => onEditar?.(gasto)}
          disabled={typeof onEditar !== "function"}
          title="Editar gasto"
        >
          <IconEdit />
          Editar
        </button>
      </div>
    </article>
  );
}

/* ------------------------------------------
   ModalGasto (crear / editar)
   ------------------------------------------ */
function ModalGasto({ idLote, gasto, onCerrar, onGuardado }) {
  const idGasto = gasto ? idGastoDe(gasto) : null;
  const esEdicion = idGasto != null;

  const [form, setForm] = useState(() => ({
    tipo_gasto: String(gasto?.tipo_gasto ?? TIPOS_GASTO[0]).toUpperCase(),
    fecha: fechaInputDesde(gasto?.fecha) || fechaHoyInput(),
    monto_total:
      gasto?.monto_total != null && gasto?.monto_total !== ""
        ? String(gasto.monto_total)
        : "",
    concepto: gasto?.concepto ?? "",
  }));
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  const tiposDisponibles = useMemo(() => {
    const actual = String(form.tipo_gasto || "").toUpperCase();
    if (actual && !TIPOS_GASTO.includes(actual)) {
      return [...TIPOS_GASTO, actual];
    }
    return TIPOS_GASTO;
  }, [form.tipo_gasto]);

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
        tipo_gasto: form.tipo_gasto.toUpperCase(),
        fecha: form.fecha,
        monto_total: montoNum,
        concepto: form.concepto.trim(),
      };

      const guardado = esEdicion
        ? await actualizarGasto(idGasto, idLote, payload)
        : await registrarGasto(idLote, payload);

      await onGuardado(guardado ?? payload, esEdicion);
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
            <span className="gst-modal-tag">
              LOTE #{idLote}
              {esEdicion ? ` · GASTO #${String(idGasto).padStart(3, "0")}` : ""}
            </span>
            <h3 id="titulo-modal-gasto">
              {esEdicion ? "Editar gasto" : "Registrar nuevo gasto"}
            </h3>
            <p className="gst-modal-sub">
              {esEdicion
                ? "Actualiza el tipo, monto o detalle del egreso"
                : "Añade un egreso al lote y manten el control al día"}
            </p>
          </div>
          <button
            type="button"
            className="gst-modal-close"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar modal"
          >
            <IconClose />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="gst-form">
          <div className="gst-field">
            <label>Tipo de gasto</label>
            <div className="gst-tipo-selector">
              {tiposDisponibles.map((tipo) => {
                const slug = slugTipo(tipo);
                const Icono = ICONOS_TIPO[slug] || IconosTipoFallback;
                return (
                  <button
                    key={tipo}
                    type="button"
                    className={`gst-tipo-chip gst-tipo-chip--${slug} ${
                      form.tipo_gasto === tipo ? "is-selected" : ""
                    }`}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, tipo_gasto: tipo }))
                    }
                    disabled={enviando}
                  >
                    <span className="gst-tipo-chip__icon">
                      <Icono />
                    </span>
                    {formatearTipo(tipo)}
                  </button>
                );
              })}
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

          {errorForm && (
            <div className="gst-form-error">
              <span className="gst-form-error__icon">
                <IconAlert />
              </span>
              {errorForm}
            </div>
          )}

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
              {enviando
                ? "Guardando..."
                : esEdicion
                ? "Guardar cambios"
                : "Guardar gasto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------
   Componente principal
   ------------------------------------------ */
export default function Gastos({ idLote, onActualizado }) {
  const [gastos, setGastos] = useState([]);
  const [filtroTipo, setFiltroTipo] = useState("TODOS");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [gastoEditando, setGastoEditando] = useState(null);

  const [toast, setToast] = useState({ visible: false, mensaje: "", esError: false });
  const timerRef = useRef(null);

  const mostrarToast = useCallback((mensaje, esError = false) => {
    clearTimeout(timerRef.current);
    setToast({ visible: true, mensaje, esError });
    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const cargarGastos = useCallback(async () => {
    if (!idLote) {
      setCargando(false);
      setError("ID de lote no especificado.");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const lista = await listarGastosPorLote(idLote);
      setGastos(Array.isArray(lista) ? lista : []);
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

  const manejarGastoGuardado = useCallback(
    async (_guardado, esEdicion) => {
      await cargarGastos();
      if (typeof onActualizado === "function") {
        await onActualizado();
      }
      mostrarToast(
        esEdicion
          ? "Gasto actualizado correctamente."
          : "Gasto registrado correctamente."
      );
    },
    [cargarGastos, onActualizado, mostrarToast]
  );

  const abrirCrear = useCallback(() => {
    setGastoEditando(null);
    setModalAbierto(true);
  }, []);

  const abrirEditar = useCallback((gasto) => {
    if (!gasto) return;
    setGastoEditando(gasto);
    setModalAbierto(true);
  }, []);

  const cerrarModal = useCallback(() => {
    setModalAbierto(false);
    setGastoEditando(null);
  }, []);

  return (
    <section className="gst-shell">
      {/* ============================================
          TOP / CABECERA
          ============================================ */}
      <div className="gst-top">
        <div className="gst-top-info">
          <span className="gst-eyebrow">
            <span className="gst-eyebrow__dot" />
            Finanzas del lote
          </span>
          <h3 className="gst-titulo">Gastos del lote #{idLote}</h3>
          <p className="gst-subtitulo">
            Control de egresos por alimento, transporte y medicina
          </p>
        </div>

        <div className="gst-top-right">
          <div className="gst-metrica">
            <span className="gst-metrica__icon gst-metrica__icon--neutral">
              <IconReceipt />
            </span>
            <div className="gst-metrica__body">
              <span>Registros</span>
              <strong>{gastosFiltrados.length}</strong>
            </div>
          </div>

          <div className="gst-metrica is-destacada">
            <span className="gst-metrica__icon gst-metrica__icon--verde">
              <IconMoney />
            </span>
            <div className="gst-metrica__body">
              <span>
                {filtroTipo === "TODOS" && !busqueda.trim()
                  ? "Total acumulado"
                  : "Subtotal filtrado"}
              </span>
              <strong>{formatoMoneda(totalMostrado)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="gst-btn-primario"
            onClick={abrirCrear}
            disabled={!idLote}
          >
            <span className="gst-btn-primario__icon">
              <IconPlus />
            </span>
            Nuevo gasto
          </button>
        </div>
      </div>

      {/* ============================================
          DISTRIBUCIÓN
          ============================================ */}
      {!cargando && !error && gastos.length > 0 && (
        <div className="gst-distribucion" aria-label="Distribución de gastos">
          <div className="gst-dist-head">
            <span className="gst-dist-head__label">
              <span className="gst-dist-head__icon">
                <IconReceipt />
              </span>
              Composición del gasto
            </span>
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
            {desgloseTipos.map((item) => {
              const Icono = ICONOS_TIPO[item.slug] || ICONOS_TIPO.general;
              return (
                <span key={item.tipo} className="gst-leyenda-item">
                  <i className={`gst-dot gst-dot--${item.slug}`}>
                    <Icono />
                  </i>
                  {formatearTipo(item.tipo)} ·{" "}
                  <strong>{item.pct.toFixed(0)}%</strong>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================
          FILTROS + BÚSQUEDA
          ============================================ */}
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

        <div className="gst-search-wrap">
          <span className="gst-search__icon">
            <IconSearch />
          </span>
          <input
            type="search"
            className="gst-search"
            placeholder="Buscar concepto..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar gasto por concepto"
          />
          {busqueda && (
            <button
              type="button"
              className="gst-search__clear"
              onClick={() => setBusqueda("")}
              aria-label="Limpiar búsqueda"
            >
              <IconClose />
            </button>
          )}
        </div>
      </div>

      {/* ============================================
          ESTADOS
          ============================================ */}
      {cargando && (
        <div className="gst-grid" aria-busy="true">
          <div className="gst-sk" />
          <div className="gst-sk" />
          <div className="gst-sk" />
        </div>
      )}

      {!cargando && error && (
        <div className="gst-vacio is-error">
          <div className="gst-vacio__icon gst-vacio__icon--error">
            <IconAlert />
          </div>
          <h4>No se pudieron cargar los gastos</h4>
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
          <div className="gst-vacio__icon">
            <IconEmpty />
          </div>
          <h4>
            {gastos.length === 0
              ? "Aún no hay gastos registrados"
              : "Sin resultados con los filtros actuales"}
          </h4>
          <p>
            {gastos.length === 0
              ? "Registra el primer gasto del lote para empezar a controlar las finanzas."
              : "Prueba limpiando la búsqueda o cambiando el filtro de tipo."}
          </p>
          {gastos.length === 0 ? (
            <button
              type="button"
              className="gst-btn-primario"
              onClick={abrirCrear}
            >
              <span className="gst-btn-primario__icon">
                <IconPlus />
              </span>
              Registrar primer gasto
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

      {/* ============================================
          GRID
          ============================================ */}
      {!cargando && !error && gastosFiltrados.length > 0 && (
        <div className="gst-grid">
          {gastosFiltrados.map((gasto, idx) => (
            <CardGasto
              key={gasto.id_gasto ?? `${gasto.tipo_gasto}-${idx}`}
              gasto={gasto}
              totalGeneral={totalGeneral}
              onEditar={abrirEditar}
            />
          ))}
        </div>
      )}

      {/* ============================================
          MODAL
          ============================================ */}
      {modalAbierto && (
        <ModalGasto
          key={gastoEditando ? `editar-${idGastoDe(gastoEditando)}` : "nuevo"}
          idLote={idLote}
          gasto={gastoEditando}
          onCerrar={cerrarModal}
          onGuardado={manejarGastoGuardado}
        />
      )}

      {/* ============================================
          TOAST
          ============================================ */}   
             
      <div 
        className={`gst-toast ${toast.visible ? "is-visible" : ""} ${
          toast.esError ? "is-error" : ""
        }`}
        role="status"
        aria-live="polite"
      >
        <span className="gst-toast__icon">
          {toast.esError ? <IconAlert /> : <IconCheck />}
        </span>
        <span className="gst-toast__msg">{toast.mensaje}</span>
      </div>
    </section>
  );
}