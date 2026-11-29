import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listarGalpones, registrarGalpon } from "./galponeService";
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

function Galpones({ onSeleccionarGalpon }) {
  const [galpones, setGalpones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);

  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);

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

  const cerrarModal = useCallback(() => {
    if (guardando) return;
    setModalAbierto(false);
    setForm(FORM_INICIAL);
  }, [guardando]);

  useEffect(() => {
    if (!modalAbierto) return;
    const onEscape = (e) => {
      if (e.key === "Escape") cerrarModal();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [modalAbierto, cerrarModal]);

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

    if (!capacidadNum || capacidadNum <= 0 || !areaNum || areaNum <= 0 || !form.tipo_ventilacion) {
      mostrarToast("Completa capacidad, área válida y tipo de ventilación.", true);
      return;
    }

    setGuardando(true);
    try {
      await registrarGalpon({
        ...form,
        capacidad: capacidadNum,
        area: areaNum,
      });
      setModalAbierto(false);
      setForm(FORM_INICIAL);
      await cargar();
      mostrarToast("Galpón registrado correctamente.");
    } catch (err) {
      mostrarToast(err?.message || "No se pudo guardar el galpón.", true);
    } finally {
      setGuardando(false);
    }
  };

  // KPIs calculados de forma memoizada
  const resumen = useMemo(() => {
    const total = galpones.length;
    const activos = galpones.filter((g) => Boolean(g.estado ?? g.activo)).length;
    const capacidadTotal = galpones.reduce((acc, g) => acc + (Number(g.capacidad) || 0), 0);
    const areaTotal = galpones.reduce((acc, g) => acc + (Number(g.area ?? g.areaM2) || 0), 0);

    return { total, activos, inactivos: total - activos, capacidadTotal, areaTotal };
  }, [galpones]);

  // Filtrado por estado y búsqueda (ID o ventilación)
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

  return (
    <main className="galpones-page">
      {/* Encabezado principal */}
      <header className="page-header">
        <div>
          <span className="page-eyebrow">Infraestructura Avícola</span>
          <h1 className="page-title">Gestión de Galpones</h1>
          <p className="page-subtitle">{subtitulo}</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-secundario"
            onClick={cargar}
            disabled={cargando}
            title="Actualizar lista"
          >
            ↻ Actualizar
          </button>
          <button
            type="button"
            className="btn-primario"
            onClick={() => setModalAbierto(true)}
          >
            + Nuevo galpón
          </button>
        </div>
      </header>

      {/* KPIs */}
      {!cargando && !errorCarga && galpones.length > 0 && (
        <section className="kpi-strip" aria-label="Resumen de galpones">
          <article className="kpi-card">
            <span className="kpi-label">Galpones activos</span>
            <strong className="kpi-value">
              {resumen.activos} <small>/ {resumen.total}</small>
            </strong>
          </article>

          <article className="kpi-card">
            <span className="kpi-label">Capacidad instalada</span>
            <strong className="kpi-value">
              {resumen.capacidadTotal.toLocaleString("es-PE")} <small>aves</small>
            </strong>
          </article>

          <article className="kpi-card">
            <span className="kpi-label">Área total cubierta</span>
            <strong className="kpi-value">
              {resumen.areaTotal.toLocaleString("es-PE", { maximumFractionDigits: 2 })}{" "}
              <small>m²</small>
            </strong>
          </article>
        </section>
      )}

      {/* Barra de filtros y búsqueda */}
      {!cargando && !errorCarga && galpones.length > 0 && (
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
            <input
              type="search"
              className="search-input"
              placeholder="Buscar por #ID o ventilación (natural, forzada...)"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar galpón"
            />
          </div>
        </section>
      )}

      {/* Estado de carga */}
      {cargando && (
        <div className="cards-grid">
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

      {/* Estado de error */}
      {!cargando && errorCarga && (
        <div className="estado-box estado-box--error">
          <h3>No se pudieron cargar los galpones</h3>
          <p>{errorCarga}</p>
          <button type="button" className="btn-primario" onClick={cargar}>
            Reintentar conexión
          </button>
        </div>
      )}

      {/* Sin galpones en la granja */}
      {!cargando && !errorCarga && galpones.length === 0 && (
        <div className="estado-box">
          <h3>Aún no tienes galpones registrados</h3>
          <p>Registra el primer galpón para asignar lotes y monitorear su capacidad.</p>
          <button
            type="button"
            className="btn-primario"
            onClick={() => setModalAbierto(true)}
          >
            + Crear primer galpón
          </button>
        </div>
      )}

      {/* Sin coincidencias tras filtrar */}
      {!cargando && !errorCarga && galpones.length > 0 && galponesFiltrados.length === 0 && (
        <div className="estado-box">
          <h3>Sin resultados con los filtros actuales</h3>
          <p>Prueba limpiando la búsqueda o cambiando el filtro de estado.</p>
          <button
            type="button"
            className="btn-secundario"
            onClick={() => {
              setFiltroEstado("TODOS");
              setBusqueda("");
            }}
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* Grid de tarjetas */}
      {!cargando && !errorCarga && galponesFiltrados.length > 0 && (
        <section className="cards-grid" aria-label="Listado de galpones">
          {galponesFiltrados.map((galpon, i) => (
            <CardGalpon
              key={galpon.id_galpon ?? galpon.id ?? i}
              galpon={galpon}
              onSeleccionar={handleSeleccionar}
            />
          ))}
        </section>
      )}

      {/* Modal crear galpón */}
      {modalAbierto && (
        <div
          className="modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && cerrarModal()}
        >
          <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
            <div className="modal-header">
              <div>
                <h2 id="modal-titulo" className="modal-title">
                  Nuevo galpón
                </h2>
                <p className="modal-subtitle">Define capacidad, área y sistema de ventilación</p>
              </div>
              <button
                type="button"
                className="btn-icon-close"
                aria-label="Cerrar modal"
                onClick={cerrarModal}
              >
                ✕
              </button>
            </div>

            <form onSubmit={manejarSubmit} className="modal-form">
              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="capacidad">
                    Capacidad (aves) *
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
                    Área (m²) *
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
                  Tipo de ventilación *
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
                <input
                  type="checkbox"
                  name="estado"
                  checked={form.estado}
                  onChange={manejarCambio}
                />
                <span>Galpón operativo (disponible para lotes)</span>
              </label>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secundario"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primario" disabled={guardando}>
                  {guardando ? "Guardando..." : "Guardar galpón"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      <div
        className={`toast-banner ${toast.visible ? "is-visible" : ""} ${
          toast.esError ? "is-error" : ""
        }`}
        role="status"
        aria-live="polite"
      >
        {toast.mensaje}
      </div>
    </main>
  );
}

export default Galpones;