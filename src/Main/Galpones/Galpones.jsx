import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  actualizarEstadoGalpon,
  actualizarGalpon,
  eliminarGalpon,
  idGalponDe,
  listarGalpones,
  registrarGalpon,
} from "./galponeService";
import CardGalpon from "./CardGalpon";
import "./Galpones.css";

const FORM_INICIAL = {
  capacidad: "",
  area: "",
  tipo_ventilacion: "",
  estado: true,
};

const FILTROS = [
  { id: "TODOS", label: "Todos" },
  { id: "ACTIVOS", label: "Activos" },
  { id: "INACTIVOS", label: "Inactivos" },
];

/* ------------------------------------------
   Iconos inline (sin dependencias)
   ------------------------------------------ */
const IconRefresh = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
    <path d="M3 21v-5h5" />
    <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
    <path d="M21 3v5h-5" />
  </svg>
);

const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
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

const IconBarn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9.5L12 3l9 6.5V21" />
    <path d="M3 21h18" />
    <path d="M9.5 21v-6h5v6" />
    <path d="M8 11h8" />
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

const IconRuler = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17 17 3l4 4L7 21z" />
    <path d="M7 15h2M11 11h2M15 7h2" />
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

const IconEmptyBarn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9.5L12 3l9 6.5V21" />
    <path d="M3 21h18" />
    <path d="M9.5 21v-6h5v6" />
    <path d="M8 11h8" />
  </svg>
);

function Galpones({ onSeleccionarGalpon }) {
  const [galpones, setGalpones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);

  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [modoFormulario, setModoFormulario] = useState("crear");
  const [galponEditando, setGalponEditando] = useState(null);

  const [galponAEliminar, setGalponAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [idEstadoEnProceso, setIdEstadoEnProceso] = useState(null);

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

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const lista = await listarGalpones();
      setGalpones(Array.isArray(lista) ? lista : []);
    } catch (err) {
      setErrorCarga(err?.message || "Error al consultar los galpones.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const esEdicion = modoFormulario === "editar" && Boolean(galponEditando);

  const cerrarModal = useCallback(() => {
    if (guardando) return;
    setModalAbierto(false);
    setForm(FORM_INICIAL);
    setGalponEditando(null);
    setModoFormulario("crear");
  }, [guardando]);

  const abrirCrear = useCallback(() => {
    setModoFormulario("crear");
    setGalponEditando(null);
    setForm(FORM_INICIAL);
    setModalAbierto(true);
  }, []);

  const abrirEditar = useCallback((galpon) => {
    if (!galpon) return;
    setModoFormulario("editar");
    setGalponEditando(galpon);
    setForm({
      capacidad: galpon.capacidad ?? "",
      area: galpon.area ?? galpon.areaM2 ?? "",
      tipo_ventilacion: String(
        galpon.tipo_ventilacion ?? galpon.tipoVentilacion ?? ""
      ).toUpperCase(),
      estado: Boolean(galpon.estado ?? galpon.activo),
    });
    setModalAbierto(true);
  }, []);

  const cerrarConfirmacion = useCallback(() => {
    if (eliminando) return;
    setGalponAEliminar(null);
  }, [eliminando]);

  useEffect(() => {
    if (!modalAbierto && !galponAEliminar) return;
    const onEscape = (e) => {
      if (e.key !== "Escape") return;
      if (galponAEliminar) {
        cerrarConfirmacion();
      } else {
        cerrarModal();
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [modalAbierto, galponAEliminar, cerrarConfirmacion, cerrarModal]);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    const capacidadNum = Number(form.capacidad);
    const areaNum = Number(form.area);
    const idEdicion = galponEditando ? idGalponDe(galponEditando) : null;

    if (esEdicion && idEdicion == null) {
      mostrarToast("No se pudo identificar el galpón a actualizar.", true);
      return;
    }

    if (!capacidadNum || capacidadNum <= 0 || !areaNum || areaNum <= 0 || !form.tipo_ventilacion) {
      mostrarToast("Completa capacidad, área válida y tipo de ventilación.", true);
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        ...form,
        capacidad: capacidadNum,
        area: areaNum,
      };

      if (esEdicion) {
        await actualizarGalpon(idEdicion, payload);
      } else {
        await registrarGalpon(payload);
      }

      setModalAbierto(false);
      setForm(FORM_INICIAL);
      setGalponEditando(null);
      setModoFormulario("crear");
      await cargar();
      mostrarToast(
        esEdicion ? "Galpón actualizado correctamente." : "Galpón registrado correctamente."
      );
    } catch (err) {
      mostrarToast(err?.message || "No se pudo guardar el galpón.", true);
    } finally {
      setGuardando(false);
    }
  };

  const alternarEstado = useCallback(
    async (galpon) => {
      const id = idGalponDe(galpon);
      if (id == null) {
        mostrarToast("No se pudo identificar el galpón.", true);
        return;
      }
      if (idEstadoEnProceso === id) return;

      const nuevoEstado = !(galpon.estado ?? galpon.activo);
      setIdEstadoEnProceso(id);
      try {
        await actualizarEstadoGalpon(id, nuevoEstado);
        setGalpones((prev) =>
          prev.map((g) =>
            idGalponDe(g) === id
              ? { ...g, estado: nuevoEstado, activo: nuevoEstado }
              : g
          )
        );
        mostrarToast(
          nuevoEstado
            ? "Galpón activado correctamente."
            : "Galpón desactivado correctamente."
        );
      } catch (err) {
        mostrarToast(err?.message || "No se pudo cambiar el estado del galpón.", true);
      } finally {
        setIdEstadoEnProceso(null);
      }
    },
    [idEstadoEnProceso, mostrarToast]
  );

  const confirmarEliminar = async () => {
    if (!galponAEliminar) return;
    const id = idGalponDe(galponAEliminar);
    if (id == null) {
      mostrarToast("No se pudo identificar el galpón a eliminar.", true);
      return;
    }

    setEliminando(true);
    try {
      await eliminarGalpon(id);
      setGalpones((prev) => prev.filter((g) => idGalponDe(g) !== id));
      setGalponAEliminar(null);
      mostrarToast("Galpón eliminado correctamente.");
    } catch (err) {
      mostrarToast(err?.message || "No se pudo eliminar el galpón.", true);
    } finally {
      setEliminando(false);
    }
  };

  const resumen = useMemo(() => {
    const total = galpones.length;
    const activos = galpones.filter((g) => Boolean(g.estado ?? g.activo)).length;
    const capacidadTotal = galpones.reduce((acc, g) => acc + (Number(g.capacidad) || 0), 0);
    const areaTotal = galpones.reduce((acc, g) => acc + (Number(g.area ?? g.areaM2) || 0), 0);

    return { total, activos, inactivos: total - activos, capacidadTotal, areaTotal };
  }, [galpones]);

  const galponesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();

    return galpones.filter((g) => {
      const activo = Boolean(g.estado ?? g.activo);
      if (filtroEstado === "ACTIVOS" && !activo) return false;
      if (filtroEstado === "INACTIVOS" && activo) return false;

      if (!q) return true;
      const idTexto = String(g.id_galpon ?? g.id ?? "").toLowerCase();
      const ventTexto = String(g.tipo_ventilacion ?? g.tipoVentilacion ?? "").toLowerCase();
      const nombreTexto = String(g.nombre ?? "").toLowerCase();
      return idTexto.includes(q) || ventTexto.includes(q) || nombreTexto.includes(q);
    });
  }, [galpones, filtroEstado, busqueda]);

  const handleSeleccionar = useCallback(
    (galpon) => {
      if (typeof onSeleccionarGalpon === "function") {
        onSeleccionarGalpon(galpon);
      }
    },
    [onSeleccionarGalpon]
  );

  const subtitulo = cargando
    ? "Sincronizando infraestructura de la granja..."
    : errorCarga
    ? "No se pudo establecer conexión con el servidor"
    : `${resumen.total} galp${resumen.total === 1 ? "ón registrado" : "ones registrados"} · ${resumen.activos} operativ${resumen.activos === 1 ? "o" : "os"}`;

  const hayDatos = !cargando && !errorCarga && galpones.length > 0;
  const sinCoincidencias = hayDatos && galponesFiltrados.length === 0;

  return (
    <main className="galpones-page">
      {/* ============================================
          HEADER
          ============================================ */}
      <header className="page-header">
        <div className="page-header__info">
          <span className="page-eyebrow">
            <span className="page-eyebrow__dot" />
            Infraestructura avícola
          </span>
          <h1 className="page-title">Gestión de Galpones</h1>
          <p className="page-subtitle">{subtitulo}</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={cargar}
            disabled={cargando}
            title="Actualizar lista"
          >
            <span className={`btn__icon ${cargando ? "is-spinning" : ""}`}>
              <IconRefresh />
            </span>
            Actualizar
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={abrirCrear}
          >
            <span className="btn__icon">
              <IconPlus />
            </span>
            Nuevo galpón
          </button>
        </div>
      </header>

      {/* ============================================
          KPIs
          ============================================ */}
      {hayDatos && (
        <section className="kpi-strip" aria-label="Resumen de galpones">
          <article className="kpi-card">
            <span className="kpi-card__icon kpi-card__icon--verde">
              <IconBarn />
            </span>
            <div className="kpi-card__body">
              <span className="kpi-label">Galpones activos</span>
              <strong className="kpi-value">
                {resumen.activos} <small>/ {resumen.total}</small>
              </strong>
            </div>
          </article>

          <article className="kpi-card">
            <span className="kpi-card__icon kpi-card__icon--teal">
              <IconBirds />
            </span>
            <div className="kpi-card__body">
              <span className="kpi-label">Capacidad instalada</span>
              <strong className="kpi-value">
                {resumen.capacidadTotal.toLocaleString("es-PE")} <small>aves</small>
              </strong>
            </div>
          </article>

          <article className="kpi-card">
            <span className="kpi-card__icon kpi-card__icon--ambar">
              <IconRuler />
            </span>
            <div className="kpi-card__body">
              <span className="kpi-label">Área total cubierta</span>
              <strong className="kpi-value">
                {resumen.areaTotal.toLocaleString("es-PE", { maximumFractionDigits: 2 })}{" "}
                <small>m²</small>
              </strong>
            </div>
          </article>
        </section>
      )}

      {/* ============================================
          FILTROS + BÚSQUEDA
          ============================================ */}
      {hayDatos && (
        <section className="filter-bar" aria-label="Filtros de galpones">
          <div className="segmented-control" role="tablist" aria-label="Filtrar por estado">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filtroEstado === f.id}
                className={`segment-btn ${filtroEstado === f.id ? "is-active" : ""}`}
                onClick={() => setFiltroEstado(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="search-box">
            <span className="search-box__icon">
              <IconSearch />
            </span>
            <input
              type="search"
              className="search-input"
              placeholder="Buscar por #ID, nombre o ventilación..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar galpón"
            />
            {busqueda && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
              >
                <IconClose />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ============================================
          SKELETON
          ============================================ */}
      {cargando && (
        <div className="cards-grid" aria-busy="true" aria-label="Cargando galpones">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton-card" aria-hidden="true">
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
      {!cargando && errorCarga && (
        <div className="estado-box estado-box--error">
          <div className="estado-box__icon estado-box__icon--error">
            <IconAlert />
          </div>
          <h3>No se pudieron cargar los galpones</h3>
          <p>{errorCarga}</p>
          <button type="button" className="btn btn--primary" onClick={cargar}>
            <span className="btn__icon">
              <IconRefresh />
            </span>
            Reintentar conexión
          </button>
        </div>
      )}

      {/* ============================================
          SIN GALPONES
          ============================================ */}
      {!cargando && !errorCarga && galpones.length === 0 && (
        <div className="estado-box">
          <div className="estado-box__icon">
            <IconEmptyBarn />
          </div>
          <h3>Aún no tienes galpones registrados</h3>
          <p>Registra el primer galpón para asignar lotes y monitorear su capacidad.</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={abrirCrear}
          >
            <span className="btn__icon">
              <IconPlus />
            </span>
            Crear primer galpón
          </button>
        </div>
      )}

      {/* ============================================
          SIN COINCIDENCIAS
          ============================================ */}
      {sinCoincidencias && (
        <div className="estado-box">
          <div className="estado-box__icon estado-box__icon--neutral">
            <IconSearch />
          </div>
          <h3>Sin resultados con los filtros actuales</h3>
          <p>Prueba limpiando la búsqueda o cambiando el filtro de estado.</p>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              setFiltroEstado("TODOS");
              setBusqueda("");
            }}
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* ============================================
          GRID
          ============================================ */}
      {!cargando && !errorCarga && galponesFiltrados.length > 0 && (
        <section className="cards-grid" aria-label="Listado de galpones">
          {galponesFiltrados.map((galpon, i) => (
            <CardGalpon
              key={galpon.id_galpon ?? galpon.id ?? i}
              galpon={galpon}
              onSeleccionar={handleSeleccionar}
              onEditar={abrirEditar}
              onEliminar={setGalponAEliminar}
              onCambiarEstado={alternarEstado}
              cambiandoEstado={idEstadoEnProceso === idGalponDe(galpon)}
            />
          ))}
        </section>
      )}

      {/* ============================================
          MODAL
          ============================================ */}
      {modalAbierto && (
        <div
          className="modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && cerrarModal()}
        >
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
          >
            <div className="modal-header">
              <div>
                <h2 id="modal-titulo" className="modal-title">
                  {esEdicion ? "Editar galpón" : "Nuevo galpón"}
                </h2>
                <p className="modal-subtitle">
                  {esEdicion
                    ? `Actualiza los datos del galpón #${idGalponDe(galponEditando) ?? "—"}`
                    : "Define capacidad, área y sistema de ventilación"}
                </p>
              </div>
              <button
                type="button"
                className="btn-icon-close"
                aria-label="Cerrar modal"
                onClick={cerrarModal}
              >
                <IconClose />
              </button>
            </div>

            <form onSubmit={manejarSubmit} className="modal-form">
              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="capacidad">
                    Capacidad (aves) <span className="req">*</span>
                  </label>
                  <input
                    type="number"
                    id="capacidad"
                    name="capacidad"
                    className="form-control"
                    placeholder="Ej. 5000"
                    min="1"
                    step="1"
                    value={form.capacidad}
                    onChange={manejarCambio}
                    required
                    autoFocus
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="area">
                    Área (m²) <span className="req">*</span>
                  </label>
                  <input
                    type="number"
                    id="area"
                    name="area"
                    className="form-control"
                    placeholder="Ej. 1200.50"
                    min="0.01"
                    step="0.01"
                    value={form.area}
                    onChange={manejarCambio}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="tipo_ventilacion">
                  Tipo de ventilación <span className="req">*</span>
                </label>
                <select
                  id="tipo_ventilacion"
                  name="tipo_ventilacion"
                  className="form-control"
                  value={form.tipo_ventilacion}
                  onChange={manejarCambio}
                  required
                >
                  <option value="">Selecciona un sistema...</option>
                  <option value="NATURAL">Natural</option>
                  <option value="FORZADA">Forzada</option>
                  <option value="MIXTA">Mixta</option>
                </select>
              </div>

              <label className="switch-row">
                <span className="switch">
                  <input
                    type="checkbox"
                    name="estado"
                    checked={form.estado}
                    onChange={manejarCambio}
                  />
                  <span className="switch__slider" />
                </span>
                <span className="switch__text">
                  <strong>Galpón operativo</strong>
                  <small>Disponible para asignar lotes</small>
                </span>
              </label>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn--primary" disabled={guardando}>
                  {guardando
                    ? "Guardando..."
                    : esEdicion
                    ? "Guardar cambios"
                    : "Guardar galpón"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================
          MODAL CONFIRMAR ELIMINACIÓN
          ============================================ */}
      {galponAEliminar && (
        <div
          className="modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && cerrarConfirmacion()}
        >
          <div
            className="modal-panel modal-panel--sm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="modal-eliminar-titulo"
            aria-describedby="modal-eliminar-desc"
          >
            <div className="modal-header">
              <div>
                <h2 id="modal-eliminar-titulo" className="modal-title">
                  Eliminar galpón
                </h2>
                <p className="modal-subtitle">
                  Esta acción no se puede deshacer
                </p>
              </div>
              <button
                type="button"
                className="btn-icon-close"
                aria-label="Cerrar modal"
                onClick={cerrarConfirmacion}
              >
                <IconClose />
              </button>
            </div>

            <div className="modal-form">
              <div className="confirm-box">
                <span className="confirm-box__icon">
                  <IconTrash />
                </span>
                <p id="modal-eliminar-desc" className="confirm-box__text">
                  ¿Seguro que deseas eliminar el{" "}
                  <strong>
                    galpón #{idGalponDe(galponAEliminar) ?? "—"}
                  </strong>
                  ? Se quitará del listado de infraestructura de la granja.
                </p>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={cerrarConfirmacion}
                  disabled={eliminando}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={confirmarEliminar}
                  disabled={eliminando}
                >
                  <span className="btn__icon">
                    <IconTrash />
                  </span>
                  {eliminando ? "Eliminando..." : "Eliminar galpón"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================
          TOAST
          ============================================ */}
      <div
        className={`toast-banner ${toast.visible ? "is-visible" : ""} ${
          toast.esError ? "is-error" : ""
        }`}
        role="status"
        aria-live="polite"
      >
        <span className="toast-banner__icon">
          {toast.esError ? <IconAlert /> : <IconCheck />}
        </span>
        <span className="toast-banner__msg">{toast.mensaje}</span>
      </div>
    </main>
  );
}

export default Galpones;