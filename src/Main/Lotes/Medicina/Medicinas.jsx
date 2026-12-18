import { useCallback, useEffect, useState } from "react";
import { apiServer } from "../../../utils/apiServer";
import "./Medicinas.css";

function Medicinas({ idLote, onActualizado }) {
  const [aplicaciones, setAplicaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [errorAccion, setErrorAccion] = useState(null);
  const [actualizando, setActualizando] = useState(null);

  const cargar = useCallback(async () => {
    if (idLote == null) return;
    try {
      setCargando(true);
      setError(null);
      const res = await apiServer(`aplicacion_medicina/${idLote}`);
      if (res && typeof res === "object" && res.success === false) {
        throw new Error(res.message || "No se pudieron cargar las medicinas.");
      }
      setAplicaciones(res?.data ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [idLote]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiarEstado = async (aplicacion) => {
    const nuevoEstado = !aplicacion.estado;
    setActualizando(aplicacion.id_aplicacion);
    setErrorAccion(null);
    try {
      const res = await apiServer(
        `aplicacion_medicina/${aplicacion.id_aplicacion}/${nuevoEstado}`,
        { method: "POST" }
      );
      if (res && typeof res === "object" && res.success === false) {
        throw new Error(res.message || "No se pudo actualizar el estado.");
      }
      setAplicaciones((prev) =>
        prev.map((a) =>
          a.id_aplicacion === aplicacion.id_aplicacion
            ? { ...a, estado: res.data?.estado ?? nuevoEstado }
            : a
        )
      );
      if (typeof onActualizado === "function") {
        onActualizado();
      }
    } catch (e) {
      setErrorAccion(e.message);
    } finally {
      setActualizando(null);
    }
  };

  if (cargando) {
    return (
      <div className="med-estado">
        <div className="med-spinner" />
        <p>Cargando medicinas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="med-estado med-estado--error">
        <p>No se pudo cargar: {error}</p>
        <button className="med-btn" onClick={cargar}>Reintentar</button>
      </div>
    );
  }

  if (aplicaciones.length === 0) {
    return (
      <div className="med-estado">
        <p>No hay aplicaciones para este lote.</p>
      </div>
    );
  }

  const aplicadas = aplicaciones.filter((a) => a.estado).length;
  const total = aplicaciones.length;
  const porcentaje = Math.round((aplicadas / total) * 100);

  return (
    <section className="med">
      <header className="med-header">
        <div>
          <h3 className="med-titulo">Plan de medicinas</h3>
          <p className="med-subtitulo">Lote #{idLote}</p>
        </div>
        <div className="med-resumen">
          <strong>{porcentaje}%</strong>
          <span>{aplicadas} de {total}</span>
        </div>
      </header>

      <div
        className="med-progreso"
        role="progressbar"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="med-progreso__barra" style={{ width: `${porcentaje}%` }} />
      </div>

      {errorAccion && (
        <div className="med-alerta" role="alert">
          <span>{errorAccion}</span>
          <button
            type="button"
            onClick={() => setErrorAccion(null)}
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
      )}

      <ol className="med-timeline">
        {aplicaciones.map((a) => {
          const ocupado = actualizando === a.id_aplicacion;
          const diaAplicacion = a.calendario?.dia_aplicacion ?? a.diaAplicacion;
          const descripcion =
            a.calendario?.descripcion?.trim() || a.observacion || "Sin descripción";

          return (
            <li
              key={a.id_aplicacion}
              className={`med-paso ${a.estado ? "med-paso--ok" : ""}`}
            >
              <span className="med-paso__punto">{a.estado ? "✓" : ""}</span>

              <div className="med-paso__card">
                <div className="med-paso__texto">
                  <span className="med-paso__dia">
                    {diaAplicacion != null
                      ? `Día ${diaAplicacion}`
                      : `Aplicación #${a.id_aplicacion}`}
                  </span>
                  <span className="med-paso__obs">{descripcion}</span>
                </div>

                <button
                  type="button"
                  className={`med-accion ${a.estado ? "med-accion--deshacer" : ""}`}
                  disabled={ocupado}
                  onClick={() => cambiarEstado(a)}
                >
                  {ocupado ? "..." : a.estado ? "Deshacer" : "Marcar aplicada"}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default Medicinas;