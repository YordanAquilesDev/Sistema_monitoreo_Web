import { useCallback, useEffect, useState } from "react";
import { apiServer } from "../../../utils/apiServer";
import "./Registros.css";

const FORM_INICIAL = {
  fecha: "",
  muertes: "0",
  observaciones: "",
};

function obtenerHoyLocalISO() {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, "0");
  const d = String(ahora.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function extraerLista(data) {
  const payload = data?.data ?? data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.array)) return payload.array;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function parsearFechaLocal(fechaValor) {
  if (!fechaValor) return null;
  if (typeof fechaValor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fechaValor.trim())) {
    const [y, m, d] = fechaValor.trim().split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const fecha = new Date(fechaValor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function formatearFecha(fechaValor) {
  const d = parsearFechaLocal(fechaValor);
  if (!d) return fechaValor ? String(fechaValor) : "—";
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function CardRegistro({ registro }) {
  const muertes = Number(registro.muertes ?? 0);
  const idValor = registro.id_regitro ?? registro.id_registro;
  const idFormateado =
    idValor != null && idValor !== 0 ? String(idValor).padStart(3, "0") : "—";

  let nivelClase = "normal";
  if (muertes >= 15) nivelClase = "critico";
  else if (muertes > 0) nivelClase = "alerta";

  return (
    <article className={`registro-card ${nivelClase}`}>
      <div className="registro-card-top">
        <span className="registro-id">Registro #{idFormateado}</span>
        <span className="registro-fecha">{formatearFecha(registro.fecha)}</span>
      </div>

      <div className="registro-muertes-box">
        <span className="registro-muertes-label">Muertes registradas</span>
        <div className="registro-muertes-valor-wrap">
          <span className={`registro-muertes-valor ${nivelClase}`}>
            {muertes.toLocaleString("es-PE")}
          </span>
          <span className="registro-muertes-unidad">aves</span>
        </div>
      </div>

      <div className="registro-obs">
        <span className="registro-obs-label">Observaciones</span>
        <p className="registro-obs-texto">
          {registro.observaciones?.trim()
            ? registro.observaciones
            : "Sin observaciones registradas."}
        </p>
      </div>
    </article>
  );
}

function ModalNuevoRegistro({ idLote, onCerrar, onCreado }) {
  const [form, setForm] = useState(() => ({
    ...FORM_INICIAL,
    fecha: obtenerHoyLocalISO(),
  }));
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  useEffect(() => {
    const manejarEscape = (e) => {
      if (e.key === "Escape" && !enviando) onCerrar();
    };
    window.addEventListener("keydown", manejarEscape);
    return () => window.removeEventListener("keydown", manejarEscape);
  }, [enviando, onCerrar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm("");

    const muertesNum = Number.parseInt(form.muertes, 10);
    if (!form.fecha) {
      setErrorForm("Selecciona una fecha para el registro.");
      return;
    }
    if (Number.isNaN(muertesNum) || muertesNum < 0) {
      setErrorForm("Ingresa una cantidad de muertes válida (0 o mayor).");
      return;
    }

    setEnviando(true);
    try {
      const payload = {
        id_regitro: 0,
        id_lote: Number(idLote),
        fecha: form.fecha,
        muertes: muertesNum,
        observaciones: form.observaciones.trim(),
      };

      const res = await apiServer("lote/registros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res && typeof res === "object" && res.success === false) {
        throw new Error(res.message || "No se pudo guardar el registro.");
      }

      onCreado(res?.data ?? payload);
      onCerrar();
    } catch (err) {
      setErrorForm(err?.message || "Error al guardar el registro en el servidor.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-registro"
      onClick={(e) => {
        if (e.target === e.currentTarget && !enviando) onCerrar();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <span className="registro-id">LOTE #{idLote}</span>
            <h3 id="titulo-modal-registro" className="modal-title">
              Nuevo registro diario
            </h3>
          </div>
          <button
            type="button"
            className="btn-cerrar-modal"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          {errorForm && (
            <div className="registros-mensaje error full-width">
              <p>{errorForm}</p>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="reg-fecha">
              Fecha *
            </label>
            <input
              id="reg-fecha"
              name="fecha"
              type="date"
              className="form-input"
              value={form.fecha}
              onChange={handleChange}
              disabled={enviando}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-muertes">
              Muertes registradas *
            </label>
            <input
              id="reg-muertes"
              name="muertes"
              type="number"
              min="0"
              step="1"
              className="form-input"
              value={form.muertes}
              onChange={handleChange}
              disabled={enviando}
              required
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label" htmlFor="reg-observaciones">
              Observaciones
            </label>
            <textarea
              id="reg-observaciones"
              name="observaciones"
              rows="3"
              className="form-input"
              placeholder="Ej. Mortalidad normal, ventilación estable, sin novedades..."
              value={form.observaciones}
              onChange={handleChange}
              disabled={enviando}
            />
          </div>

          <div className="modal-footer full-width">
            <button
              type="button"
              className="btn-cancelar"
              onClick={onCerrar}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-guardar" disabled={enviando}>
              {enviando ? "Guardando..." : "Guardar registro"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Registros({ idLote }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);

  const cargarRegistros = useCallback(async () => {
    if (!idLote) {
      setCargando(false);
      setError("ID de lote no especificado.");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const datos = await apiServer(`lote/registros/${idLote}`);
      if (datos && typeof datos === "object" && datos.success === false) {
        throw new Error(datos.message || "No se pudieron obtener los registros del lote.");
      }
      setRegistros(extraerLista(datos));
    } catch (err) {
      console.error("Error al cargar registros del lote:", err);
      setError(err?.message || "No se pudieron obtener los registros del lote.");
    } finally {
      setCargando(false);
    }
  }, [idLote]);

  useEffect(() => {
    cargarRegistros();
  }, [cargarRegistros]);

  const handleCreado = async (nuevoRegistro) => {
    if (nuevoRegistro && typeof nuevoRegistro === "object") {
      setRegistros((prev) => [nuevoRegistro, ...prev]);
    }
    await cargarRegistros();
  };

  const totalMuertes = registros.reduce(
    (acc, item) => acc + Number(item.muertes ?? 0),
    0
  );

  const promedioMuertes =
    registros.length > 0 ? (totalMuertes / registros.length).toFixed(1) : "0.0";

  return (
    <section className="registros-wrapper">
      <div className="registros-header">
        <div>
          <h3 className="registros-titulo">Historial de registros diarios</h3>
          <p className="registros-subtitulo">
            Control de novedades y mortalidad para el lote #{idLote}
          </p>
        </div>

        <div className="registros-acciones-resumen">
          <div className="registros-resumen">
            <div className="registro-pill">
              <span className="registro-pill-label">Días registrados</span>
              <strong className="registro-pill-valor">{registros.length}</strong>
            </div>
            <div className="registro-pill">
              <span className="registro-pill-label">Promedio / día</span>
              <strong className="registro-pill-valor">{promedioMuertes}</strong>
            </div>
            <div className="registro-pill alerta">
              <span className="registro-pill-label">Total muertes</span>
              <strong className="registro-pill-valor">
                {totalMuertes.toLocaleString("es-PE")}
              </strong>
            </div>
          </div>

          <button
            type="button"
            className="btn-nuevo"
            onClick={() => setModalAbierto(true)}
            disabled={!idLote}
          >
            + Nuevo registro
          </button>
        </div>
      </div>

      {cargando && (
        <div className="registros-grid">
          <div className="registro-skeleton" />
          <div className="registro-skeleton" />
          <div className="registro-skeleton" />
        </div>
      )}

      {!cargando && error && (
        <div className="registros-mensaje error">
          <p>{error}</p>
          <button
            type="button"
            className="btn-reintentar-registro"
            onClick={cargarRegistros}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && registros.length === 0 && (
        <div className="registros-mensaje">
          <p>Aún no hay registros diarios para este lote.</p>
        </div>
      )}

      {!cargando && !error && registros.length > 0 && (
        <div className="registros-grid">
          {registros.map((registro, index) => {
            const idKey = registro.id_regitro ?? registro.id_registro;
            return (
              <CardRegistro
                key={idKey ? `${idKey}-${index}` : index}
                registro={registro}
              />
            );
          })}
        </div>
      )}

      {modalAbierto && (
        <ModalNuevoRegistro
          idLote={idLote}
          onCerrar={() => setModalAbierto(false)}
          onCreado={handleCreado}
        />
      )}
    </section>
  );
}

export default Registros;