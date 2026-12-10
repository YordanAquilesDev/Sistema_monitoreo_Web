import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { idGalponDe, listarGalpones } from "../Galpones/galponeService";
import CardLote from "./CardLote";
import General from "./General/General";
import {
  actualizarLote,
  idLoteDe,
  listarLotes,
  registrarLote,
} from "./loteService";
import "./Lotes.css";

const obtenerHoyISO = () => new Date().toISOString().split("T")[0];

const FORM_INICIAL = {
  galponKey: "",
  fecha_ingreso: obtenerHoyISO(),
  cantidad_inicial: "",
  precio_pollito_base: "",
  peso_inicial: "",
};

const FILTROS = [
  { id: "TODOS", label: "Todos" },
  { id: "ACTIVOS", label: "Activos" },
  { id: "INACTIVOS", label: "Inactivos" },
];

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

function obtenerClaveGalpon(galpon, idx) {
  return String(galpon?.id_galpon ?? galpon?.id ?? `idx-${idx}`);
}

function obtenerEtiquetaGalpon(galpon, idx) {
  const id = galpon?.id_galpon ?? galpon?.id ?? idx + 1;
  const base = galpon?.nombre?.trim() || `Galpón #${id}`;
  const detalles = [
    galpon?.capacidad != null
      ? `Cap. ${Number(galpon.capacidad).toLocaleString("es-PE")}`
      : null,
    galpon?.tipo_ventilacion ? galpon.tipo_ventilacion : null,
    galpon?.estado === false ? "Inactivo" : null,
  ].filter(Boolean);

  return detalles.length > 0 ? `${base} (${detalles.join(" · ")})` : base;
}

function normalizarGalpon(galpon) {
  if (!galpon) return null;
  return {
    id_galpon: idGalponDe(galpon),
    capacidad: Number(galpon.capacidad) || 0,
    area: Number(galpon.area) || 0,
    tipo_ventilacion: galpon.tipo_ventilacion ?? "NATURAL",
    estado: galpon.estado ?? true,
  };
}

function construirPayloadLote(form, galponSeleccionado, loteBase = null) {
  const cantidadInicial = Math.max(0, parseInt(form.cantidad_inicial, 10) || 0);
  const pesoInicial = Math.max(0, parseFloat(form.peso_inicial) || 0);
  const precioPollito = Math.max(0, parseFloat(form.precio_pollito_base) || 0);
  const esEdicion = Boolean(loteBase);

  return {
    galpon: normalizarGalpon(galponSeleccionado),
    fecha_ingreso: form.fecha_ingreso || obtenerHoyISO(),
    cantidad_inicial: cantidadInicial,
    cantidad_actual: esEdicion
      ? Number(loteBase.cantidad_actual ?? cantidadInicial)
      : cantidadInicial,
    precio_pollito_base: precioPollito,
    peso_inicial: pesoInicial,
    peso_actual: esEdicion
      ? Number(loteBase.peso_actual ?? pesoInicial)
      : pesoInicial,
    muertes: esEdicion ? Number(loteBase.muertes ?? 0) : 0,
    estado: esEdicion ? Boolean(loteBase.estado) : true,
  };
}

function payloadEstadoLote(lote, estado) {
  return {
    galpon: normalizarGalpon(lote?.galpon),
    fecha_ingreso: fechaInputDesde(lote?.fecha_ingreso),
    cantidad_inicial: Number(lote?.cantidad_inicial ?? 0),
    cantidad_actual: Number(lote?.cantidad_actual ?? lote?.cantidad_inicial ?? 0),
    precio_pollito_base: Number(lote?.precio_pollito_base ?? 0),
    peso_inicial: Number(lote?.peso_inicial ?? 0),
    peso_actual: Number(lote?.peso_actual ?? lote?.peso_inicial ?? 0),
    muertes: Number(lote?.muertes ?? 0),
    estado,
  };
}

/* ------------------------------------------
   Iconos
   ------------------------------------------ */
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

const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

const IconAlert = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 2 21h20L12 3z" />
    <path d="M12 10v5" />
    <circle cx="12" cy="18" r="0.6" fill="currentColor" />
  </svg>
);

const IconRefresh = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
    <path d="M3 21v-5h5" />
    <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
    <path d="M21 3v5h-5" />
  </svg>
);

const IconLots = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6.5 9 3l6 3.5L21 3v14.5L15 21l-6-3.5L3 21z" />
    <path d="M9 3v14.5" />
    <path d="M15 6.5V21" />
  </svg>
);

const IconBirds = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 7a4 4 0 1 0-8 0" />
    <path d="M3 21v-2a6 6 0 0 1 12 0v2" />
    <path d="M17 11a3 3 0 1 1 4 2.8" />
    <path d="M21 21v-1.5a4.5 4.5 0 0 0-3-4.2" />
  </svg>
);

const IconPulse = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12h4l3-8 4 16 3-8h4" />
  </svg>
);

const IconEmptyLots = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6.5 9 3l6 3.5L21 3v14.5L15 21l-6-3.5L3 21z" />
    <path d="M9 3v14.5" />
    <path d="M15 6.5V21" />
  </svg>
);

export default function Lotes() {
  const [listaLotes, setListaLotes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const [galpones, setGalpones] = useState([]);
  const [cargandoGalpones, setCargandoGalpones] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [loteSeleccionado, setLoteSeleccionado] = useState(null);
  const [modoFormulario, setModoFormulario] = useState("crear");
  const [loteEditando, setLoteEditando] = useState(null);
  const [idEstadoEnProceso, setIdEstadoEnProceso] = useState(null);

  const [toast, setToast] = useState({
    visible: false,
    mensaje: "",
    esError: false,
  });

  const toastTimerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      document.body.style.overflow = "";
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const mostrarToast = useCallback((mensaje, esError = false) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, mensaje, esError });
    toastTimerRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setToast((prev) => ({ ...prev, visible: false }));
      }
    }, 3200);
  }, []);

  const cargarLotes = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const lista = await listarLotes();
      if (!mountedRef.current) return;
      setListaLotes(Array.isArray(lista) ? lista : []);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err?.message || "No se pudieron obtener los lotes.");
    } finally {
      if (mountedRef.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarLotes();
  }, [cargarLotes]);

  const cerrarModal = useCallback(() => {
    if (guardando) return;
    setModalAbierto(false);
    setForm({ ...FORM_INICIAL, fecha_ingreso: obtenerHoyISO() });
    setLoteEditando(null);
    setModoFormulario("crear");
    document.body.style.overflow = "";
  }, [guardando]);

  const cargarGalpones = useCallback(async () => {
    setCargandoGalpones(true);
    try {
      const todos = await listarGalpones();
      if (!mountedRef.current) return;
      setGalpones(Array.isArray(todos) ? todos : []);
    } catch (err) {
      if (!mountedRef.current) return;
      mostrarToast(err?.message || "No se pudieron cargar los galpones", true);
    } finally {
      if (mountedRef.current) setCargandoGalpones(false);
    }
  }, [mostrarToast]);

  const abrirModal = async () => {
    setModoFormulario("crear");
    setLoteEditando(null);
    setForm({ ...FORM_INICIAL, fecha_ingreso: obtenerHoyISO() });
    setModalAbierto(true);
    document.body.style.overflow = "hidden";

    await cargarGalpones();
  };

  const abrirEditar = useCallback(
    async (lote) => {
      if (!lote) return;
      const galpon = lote.galpon;
      const galponKey =
        galpon && typeof galpon === "object"
          ? String(idGalponDe(galpon) ?? "")
          : galpon
            ? String(galpon)
            : "";

      setModoFormulario("editar");
      setLoteEditando(lote);
      setForm({
        galponKey,
        fecha_ingreso: fechaInputDesde(lote.fecha_ingreso) || obtenerHoyISO(),
        cantidad_inicial:
          lote.cantidad_inicial != null ? String(lote.cantidad_inicial) : "",
        precio_pollito_base:
          lote.precio_pollito_base != null
            ? String(lote.precio_pollito_base)
            : "",
        peso_inicial:
          lote.peso_inicial != null ? String(lote.peso_inicial) : "",
      });
      setModalAbierto(true);
      document.body.style.overflow = "hidden";

      await cargarGalpones();
    },
    [cargarGalpones]
  );

  useEffect(() => {
    if (!modalAbierto) return;
    const manejarEscape = (e) => {
      if (e.key === "Escape") cerrarModal();
    };
    window.addEventListener("keydown", manejarEscape);
    return () => window.removeEventListener("keydown", manejarEscape);
  }, [modalAbierto, cerrarModal]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();

    const esEdicion = modoFormulario === "editar" && Boolean(loteEditando);
    const idEdicion = loteEditando ? idLoteDe(loteEditando) : null;

    if (esEdicion && idEdicion == null) {
      mostrarToast("No se pudo identificar el lote a actualizar.", true);
      return;
    }

    const galponSeleccionado = galpones.find(
      (g, idx) => obtenerClaveGalpon(g, idx) === form.galponKey
    );

    const payload = construirPayloadLote(
      form,
      galponSeleccionado,
      esEdicion ? loteEditando : null
    );

    if (!galponSeleccionado || payload.cantidad_inicial <= 0) {
      mostrarToast(
        "Selecciona un galpón e ingresa una cantidad inicial mayor a 0",
        true
      );
      return;
    }

    const capacidadGalpon = Number(galponSeleccionado.capacidad) || 0;
    if (capacidadGalpon > 0 && payload.cantidad_inicial > capacidadGalpon) {
      mostrarToast(
        `La cantidad (${payload.cantidad_inicial}) supera la capacidad del galpón (${capacidadGalpon})`,
        true
      );
      return;
    }

    setGuardando(true);
    try {
      if (esEdicion) {
        await actualizarLote(idEdicion, payload);
      } else {
        await registrarLote(payload);
      }

      if (!mountedRef.current) return;

      setModalAbierto(false);
      setForm({ ...FORM_INICIAL, fecha_ingreso: obtenerHoyISO() });
      setLoteEditando(null);
      setModoFormulario("crear");
      document.body.style.overflow = "";

      await Promise.all([cargarLotes(), cargarGalpones()]);
      mostrarToast(
        esEdicion
          ? "Lote actualizado correctamente"
          : "Lote registrado correctamente"
      );
    } catch (err) {
      if (!mountedRef.current) return;
      mostrarToast(err?.message || "No se pudo guardar el lote", true);
    } finally {
      if (mountedRef.current) setGuardando(false);
    }
  };

  const alternarEstado = useCallback(
    async (lote) => {
      const id = idLoteDe(lote);
      if (id == null) {
        mostrarToast("No se pudo identificar el lote.", true);
        return;
      }
      if (idEstadoEnProceso === id) return;

      const nuevoEstado = !Boolean(lote.estado);
      setIdEstadoEnProceso(id);
      try {
        const actualizado = await actualizarLote(
          id,
          payloadEstadoLote(lote, nuevoEstado)
        );
        if (!mountedRef.current) return;

        setListaLotes((prev) =>
          prev.map((l) =>
            idLoteDe(l) === id
              ? {
                ...l,
                ...(actualizado && typeof actualizado === "object"
                  ? actualizado
                  : {}),
                estado: nuevoEstado,
              }
              : l
          )
        );
        mostrarToast(
          nuevoEstado
            ? "Lote activado correctamente."
            : "Lote desactivado correctamente."
        );
      } catch (err) {
        if (!mountedRef.current) return;
        mostrarToast(
          err?.message || "No se pudo cambiar el estado del lote.",
          true
        );
      } finally {
        if (mountedRef.current) setIdEstadoEnProceso(null);
      }
    },
    [idEstadoEnProceso, mostrarToast]
  );

  const resumen = useMemo(() => {
    const total = listaLotes.length;
    const activos = listaLotes.filter((l) => Boolean(l.estado)).length;
    const avesActuales = listaLotes.reduce(
      (acc, l) => acc + (Number(l.cantidad_actual ?? l.cantidad_inicial) || 0),
      0
    );
    const muertesTotales = listaLotes.reduce(
      (acc, l) => acc + (Number(l.muertes) || 0),
      0
    );

    return { total, activos, avesActuales, muertesTotales };
  }, [listaLotes]);

  const lotesFiltrados = useMemo(() => {
    if (filtroEstado === "ACTIVOS") return listaLotes.filter((l) => Boolean(l.estado));
    if (filtroEstado === "INACTIVOS") return listaLotes.filter((l) => !Boolean(l.estado));
    return listaLotes;
  }, [listaLotes, filtroEstado]);

  const esEdicion = modoFormulario === "editar" && Boolean(loteEditando);

  if (loteSeleccionado) {
    return (
      <General
        idLote={idLoteDe(loteSeleccionado)}
        onVolver={() => setLoteSeleccionado(null)}
      />
    );
  }

  const textoContador = cargando
    ? "Sincronizando lotes..."
    : error
      ? "No se pudo establecer conexión con el servidor"
      : `${resumen.total} ${resumen.total === 1 ? "lote registrado" : "lotes registrados"} · ${resumen.activos} activ${resumen.activos === 1 ? "o" : "os"
      }`;

  const hayDatos = !cargando && !error && listaLotes.length > 0;
  const sinCoincidencias = hayDatos && lotesFiltrados.length === 0;

  return (
    <main className="main-container">
      {/* ============================================
          TOOLBAR
          ============================================ */}
      <header className="toolbar">
        <div className="toolbar-info">
          <span className="page-eyebrow">
            <span className="page-eyebrow__dot" />
            Producción avícola
          </span>
          <h1 className="page-title">Monitoreo de Lotes</h1>
          <p className="page-subtitle">{textoContador}</p>
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={cargarLotes}
            disabled={cargando}
          >
            <span className={`btn__icon ${cargando ? "is-spinning" : ""}`}>
              <IconRefresh />
            </span>
            Actualizar
          </button>
          <button type="button" className="btn btn--primary" onClick={abrirModal}>
            <span className="btn__icon">
              <IconPlus />
            </span>
            Nuevo lote
          </button>
        </div>
      </header>

      {/* ============================================
          KPIs + FILTROS
          ============================================ */}
      {hayDatos && (
        <>
          <section className="kpi-row" aria-label="Resumen de lotes">
            <article className="kpi-box">
              <span className="kpi-box__icon kpi-box__icon--verde">
                <IconLots />
              </span>
              <div className="kpi-box__body">
                <span className="kpi-label">Lotes activos</span>
                <strong className="kpi-num">
                  {resumen.activos} <small>/ {resumen.total}</small>
                </strong>
              </div>
            </article>

            <article className="kpi-box">
              <span className="kpi-box__icon kpi-box__icon--teal">
                <IconBirds />
              </span>
              <div className="kpi-box__body">
                <span className="kpi-label">Aves en crianza</span>
                <strong className="kpi-num">
                  {resumen.avesActuales.toLocaleString("es-PE")}
                </strong>
              </div>
            </article>

            <article className="kpi-box">
              <span className="kpi-box__icon kpi-box__icon--ambar">
                <IconPulse />
              </span>
              <div className="kpi-box__body">
                <span className="kpi-label">Muertes registradas</span>
                <strong className="kpi-num">
                  {resumen.muertesTotales.toLocaleString("es-PE")}
                </strong>
              </div>
            </article>
          </section>

          <div className="filter-bar">
            <div
              className="segmented-control"
              role="tablist"
              aria-label="Filtrar lotes"
            >
              {FILTROS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filtroEstado === tab.id}
                  className={`segment-btn ${filtroEstado === tab.id ? "is-active" : ""
                    }`}
                  onClick={() => setFiltroEstado(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ============================================
          SKELETON
          ============================================ */}
      {cargando && (
        <div className="cards-container" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton-card" aria-hidden="true">
              <div className="skeleton-top" />
              <div className="skeleton-line lg" />
              <div className="skeleton-line md" />
              <div className="skeleton-line sm" />
            </div>
          ))}
        </div>
      )}

      {/* ============================================
          ERROR
          ============================================ */}
      {!cargando && error && (
        <div className="estado-vacio estado-vacio--error">
          <div className="estado-vacio__icon estado-vacio__icon--error">
            <IconAlert />
          </div>
          <h3>No se pudieron cargar los lotes</h3>
          <p>{error}</p>
          <button type="button" className="btn btn--primary" onClick={cargarLotes}>
            <span className="btn__icon">
              <IconRefresh />
            </span>
            Reintentar conexión
          </button>
        </div>
      )}

      {/* ============================================
          SIN LOTES
          ============================================ */}
      {!cargando && !error && listaLotes.length === 0 && (
        <div className="estado-vacio">
          <div className="estado-vacio__icon">
            <IconEmptyLots />
          </div>
          <h3>Aún no tienes lotes registrados</h3>
          <p>
            Crea tu primer lote para comenzar el monitoreo sanitario y
            productivo de tus aves.
          </p>
          <button type="button" className="btn btn--primary" onClick={abrirModal}>
            <span className="btn__icon">
              <IconPlus />
            </span>
            Crear primer lote
          </button>
        </div>
      )}

      {/* ============================================
          SIN COINCIDENCIAS
          ============================================ */}
      {sinCoincidencias && (
        <div className="estado-vacio">
          <div className="estado-vacio__icon estado-vacio__icon--neutral">
            <IconLots />
          </div>
          <h3>No hay lotes en este estado</h3>
          <p>Cambia el filtro para ver los demás lotes registrados.</p>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setFiltroEstado("TODOS")}
          >
            Ver todos
          </button>
        </div>
      )}

      {/* ============================================
          GRID
          ============================================ */}
      {!cargando && !error && lotesFiltrados.length > 0 && (
        <div className="cards-container">
          {lotesFiltrados.map((lote, index) => (
            <CardLote
              key={idLoteDe(lote) ?? index}
              lote={lote}
              index={index}
              onSeleccionar={setLoteSeleccionado}
              onEditar={abrirEditar}
              onCambiarEstado={alternarEstado}
              cambiandoEstado={idEstadoEnProceso === idLoteDe(lote)}
            />
          ))}
        </div>
      )}

      {/* ============================================
          MODAL
          ============================================ */}
      {modalAbierto && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-lote-titulo">
            <div className="modal-header">
              <div>
                <h2 id="modal-lote-titulo" className="modal-title">
                  {esEdicion ? "Editar lote" : "Registrar nuevo lote"}
                </h2>
                <p className="modal-subtitle">
                  {esEdicion
                    ? `Actualiza los datos del lote #${idLoteDe(loteEditando) ?? "—"}`
                    : "Asigna un galpón y define los datos iniciales del lote"}
                </p>
              </div>
              <button
                type="button"
                className="btn-cerrar-modal"
                aria-label="Cerrar"
                onClick={cerrarModal}
              >
                <IconClose />
              </button>
            </div>

            <form className="form-grid" onSubmit={manejarSubmit}>
              <div className="form-group full-width">
                <label className="form-label" htmlFor="galponKey">
                  Galpón <span className="req">*</span>
                </label>
                <select
                  id="galponKey"
                  name="galponKey"
                  className="form-select"
                  value={form.galponKey}
                  onChange={manejarCambio}
                  disabled={cargandoGalpones}
                  required
                  autoFocus
                >
                  <option value="">
                    {cargandoGalpones
                      ? "Cargando galpones..."
                      : "Seleccione un galpón"}
                  </option>
                  {galpones.map((g, idx) => {
                    const clave = obtenerClaveGalpon(g, idx);
                    const inactivo = g.estado === false;
                    return (
                      <option
                        key={clave}
                        value={clave}
                        disabled={inactivo && clave !== form.galponKey}
                      >
                        {obtenerEtiquetaGalpon(g, idx)}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cantidad_inicial">
                  Cantidad inicial <span className="req">*</span>
                </label>
                <input
                  type="number"
                  id="cantidad_inicial"
                  name="cantidad_inicial"
                  className="form-input"
                  min="1"
                  placeholder="Ej. 2000"
                  value={form.cantidad_inicial}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="fecha_ingreso">
                  Fecha de ingreso <span className="req">*</span>
                </label>
                <input
                  type="date"
                  id="fecha_ingreso"
                  name="fecha_ingreso"
                  className="form-input"
                  value={form.fecha_ingreso}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="precio_pollito_base">
                  Precio pollito (S/)
                </label>
                <input
                  type="number"
                  id="precio_pollito_base"
                  name="precio_pollito_base"
                  className="form-input"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={form.precio_pollito_base}
                  onChange={manejarCambio}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="peso_inicial">
                  Peso inicial (kg)
                </label>
                <input
                  type="number"
                  id="peso_inicial"
                  name="peso_inicial"
                  className="form-input"
                  step="0.001"
                  min="0"
                  placeholder="0.042"
                  value={form.peso_inicial}
                  onChange={manejarCambio}
                />
              </div>

              <div className="modal-footer full-width">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={guardando}
                >
                  {guardando
                    ? "Guardando..."
                    : esEdicion
                      ? "Guardar cambios"
                      : "Guardar lote"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================
          TOAST
          ============================================ */}
      <div
        className={`toast ${toast.visible ? "show" : ""} ${toast.esError ? "error" : ""
          }`}
        role="status"
        aria-live="polite"
      >
        <span className="toast__icon">
          {toast.esError ? <IconAlert /> : <IconCheck />}
        </span>
        <span className="toast__msg">{toast.mensaje}</span>
      </div>
    </main>
  );
}