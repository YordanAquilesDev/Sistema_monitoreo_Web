import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiServer } from "../../../utils/apiServer";
import "./Registros.css";

/* Muertes en un día a partir de las cuales se considera mortalidad alta */
const UMBRAL_CRITICO = 15;

const NOTAS_RAPIDAS = [
  "Mortalidad normal",
  "Ventilación estable",
  "Aves con baja actividad",
  "Sin novedades",
];

/* ───────────── Utilidades ───────────── */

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

function parsearFechaLocal(valor) {
  if (!valor) return null;
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor.trim())) {
    const [y, m, d] = valor.trim().split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const f = new Date(valor);
  return Number.isNaN(f.getTime()) ? null : f;
}

function formatearFecha(valor, opciones) {
  const d = parsearFechaLocal(valor);
  if (!d) return valor ? String(valor) : "—";
  return d.toLocaleDateString("es-PE", opciones);
}

const fechaLarga = (v) =>
  formatearFecha(v, { day: "2-digit", month: "short", year: "numeric" });
const fechaCorta = (v) => formatearFecha(v, { day: "2-digit", month: "short" });
const diaSemana = (v) => formatearFecha(v, { weekday: "long" });

function nivelDe(muertes) {
  if (muertes >= UMBRAL_CRITICO) return "critico";
  if (muertes > 0) return "alerta";
  return "normal";
}

const ETIQUETA_NIVEL = {
  normal: "Sin muertes",
  alerta: "Con muertes",
  critico: "Mortalidad alta",
};

const claveFecha = (v) => {
  const d = parsearFechaLocal(v);
  return d ? d.toDateString() : String(v);
};

/* ───────────── Gráfico de barras: muertes por día ───────────── */

function GraficoMuertes({ datos }) {
  if (datos.length < 2) return null;

  const W = 640;
  const H = 190;
  const m = { l: 34, r: 12, t: 14, b: 28 };

  const maxVal = Math.max(...datos.map((d) => d.muertes));
  const yMax = Math.max(Math.ceil(maxVal * 1.15), 5);
  const ancho = W - m.l - m.r;
  const paso = ancho / datos.length;
  const barra = Math.max(Math.min(paso * 0.68, 26), 3);
  const sy = (v) => H - m.b - (v / yMax) * (H - m.t - m.b);
  const ticks = [0, Math.round(yMax / 2), yMax];

  return (
    <figure className="registros-grafico">
      <figcaption>
        Muertes por día
        <span> (últimos {datos.length} registros)</span>
      </figcaption>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Muertes diarias, máximo ${maxVal} aves en un día`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="rg-grid" x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} />
            <text className="rg-eje" x={m.l - 8} y={sy(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}

        {UMBRAL_CRITICO <= yMax && (
          <g>
            <line
              className="rg-umbral"
              x1={m.l}
              x2={W - m.r}
              y1={sy(UMBRAL_CRITICO)}
              y2={sy(UMBRAL_CRITICO)}
            />
            <text className="rg-umbral-txt" x={W - m.r} y={sy(UMBRAL_CRITICO) - 5} textAnchor="end">
              Mortalidad alta ({UMBRAL_CRITICO}+)
            </text>
          </g>
        )}

        {datos.map((d, i) => {
          const x = m.l + paso * i + (paso - barra) / 2;
          const alto = Math.max(H - m.b - sy(d.muertes), d.muertes === 0 ? 2 : 3);
          return (
            <rect
              key={d.clave}
              className={`rg-barra ${nivelDe(d.muertes)}`}
              x={x}
              y={H - m.b - alto}
              width={barra}
              height={alto}
              rx="2"
            >
              <title>{`${fechaLarga(d.fecha)}: ${d.muertes} ${d.muertes === 1 ? "ave" : "aves"}`}</title>
            </rect>
          );
        })}

        <text className="rg-eje" x={m.l} y={H - 8} textAnchor="start">
          {fechaCorta(datos[0].fecha)}
        </text>
        <text className="rg-eje" x={W - m.r} y={H - 8} textAnchor="end">
          {fechaCorta(datos[datos.length - 1].fecha)}
        </text>
      </svg>
    </figure>
  );
}

/* ───────────── Fila del historial ───────────── */

function FilaRegistro({ registro, nuevo }) {
  const muertes = Number(registro.muertes ?? 0);
  const nivel = nivelDe(muertes);
  const obs = registro.observaciones?.trim();

  return (
    <li className={`registro-fila ${nivel}${nuevo ? " nuevo" : ""}`}>
      <div className="registro-fila-fecha">
        <strong>{fechaLarga(registro.fecha)}</strong>
        <span>{diaSemana(registro.fecha)}</span>
      </div>

      <div className="registro-fila-muertes">
        <strong>{muertes.toLocaleString("es-PE")}</strong>
        <span>{muertes === 1 ? "ave" : "aves"}</span>
        <em className={`registro-nivel ${nivel}`}>{ETIQUETA_NIVEL[nivel]}</em>
      </div>

      <p className="registro-fila-obs">
        {obs || <span className="registro-vacio">Sin observaciones</span>}
      </p>
    </li>
  );
}

/* ───────────── Modal de registro ───────────── */

function ModalNuevoRegistro({ idLote, fechasExistentes, onCerrar, onCreado }) {
  const [form, setForm] = useState(() => ({
    fecha: obtenerHoyLocalISO(),
    muertes: "0",
    observaciones: "",
  }));
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");
  const inputMuertes = useRef(null);

  useEffect(() => {
    inputMuertes.current?.select();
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

  const muertesNum = Number.parseInt(form.muertes, 10);
  const muertesValidas = !Number.isNaN(muertesNum) && muertesNum >= 0;

  const ajustar = (delta) =>
    setForm((prev) => {
      const actual = Number.parseInt(prev.muertes, 10);
      const base = Number.isNaN(actual) ? 0 : actual;
      return { ...prev, muertes: String(Math.max(0, base + delta)) };
    });

  const agregarNota = (nota) =>
    setForm((prev) => {
      if (prev.observaciones.includes(nota)) return prev;
      const texto = prev.observaciones.trim()
        ? `${prev.observaciones.trim()}. ${nota}`
        : nota;
      return { ...prev, observaciones: texto };
    });

  const fechaRepetida =
    form.fecha && fechasExistentes.has(claveFecha(form.fecha));
  const mortalidadAlta = muertesValidas && muertesNum >= UMBRAL_CRITICO;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm("");

    if (!form.fecha) {
      setErrorForm("Elige la fecha del registro.");
      return;
    }
    if (!muertesValidas) {
      setErrorForm("Escribe cuántas aves murieron (0 o más).");
      inputMuertes.current?.focus();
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
        throw new Error(res.message || "El servidor rechazó el registro.");
      }

      await onCreado();
      onCerrar();
    } catch (err) {
      setErrorForm(
        err?.message || "No se pudo guardar el registro. Revisa tu conexión e inténtalo otra vez."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="registro-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-registro"
      onClick={(e) => {
        if (e.target === e.currentTarget && !enviando) onCerrar();
      }}
    >
      <div className="registro-modal">
        <div className="registro-modal-head">
          <div>
            <h3 id="titulo-modal-registro">Registro del día</h3>
            <p>Lote #{idLote}</p>
          </div>
          <button
            type="button"
            className="registro-modal-close"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <form className="registro-form" onSubmit={handleSubmit} noValidate>
          <div className="registro-field">
            <label htmlFor="reg-muertes">Aves muertas</label>
            <div className="registro-contador">
              <button
                type="button"
                onClick={() => ajustar(-1)}
                disabled={enviando || !muertesValidas || muertesNum <= 0}
                aria-label="Restar una"
              >
                −
              </button>
              <input
                ref={inputMuertes}
                id="reg-muertes"
                name="muertes"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={form.muertes}
                onChange={handleChange}
                disabled={enviando}
                aria-describedby="ayuda-muertes"
              />
              <button
                type="button"
                onClick={() => ajustar(1)}
                disabled={enviando}
                aria-label="Sumar una"
              >
                +
              </button>
            </div>
            <p
              id="ayuda-muertes"
              className={`registro-ayuda${mortalidadAlta ? " alerta" : ""}`}
            >
              {mortalidadAlta
                ? "Es una mortalidad alta. Describe la causa probable en las observaciones."
                : "Deja 0 si hoy no hubo muertes."}
            </p>
          </div>

          <div className="registro-field">
            <label htmlFor="reg-fecha">Fecha</label>
            <input
              id="reg-fecha"
              name="fecha"
              type="date"
              value={form.fecha}
              onChange={handleChange}
              disabled={enviando}
            />
            {fechaRepetida && (
              <p className="registro-ayuda alerta">
                Ya hay un registro para esta fecha. Si guardas, quedarán dos.
              </p>
            )}
          </div>

          <div className="registro-field">
            <label htmlFor="reg-observaciones">
              Observaciones <span className="registro-opcional">(opcional)</span>
            </label>
            <textarea
              id="reg-observaciones"
              name="observaciones"
              rows="2"
              placeholder="Qué notaste hoy en el galpón"
              value={form.observaciones}
              onChange={handleChange}
              disabled={enviando}
            />
            <div className="registro-chips" aria-label="Notas rápidas">
              {NOTAS_RAPIDAS.map((nota) => (
                <button
                  key={nota}
                  type="button"
                  className="registro-chip"
                  onClick={() => agregarNota(nota)}
                  disabled={enviando}
                >
                  + {nota}
                </button>
              ))}
            </div>
          </div>

          {errorForm && (
            <div className="registro-form-error" role="alert">
              {errorForm}
            </div>
          )}

          <div className="registro-modal-actions">
            <button
              type="button"
              className="registro-btn-secundario"
              onClick={onCerrar}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button type="submit" className="registro-btn-primario" disabled={enviando}>
              {enviando ? "Guardando…" : "Guardar registro"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ───────────── Componente principal ─────────────
   Prop opcional: avesIniciales → permite mostrar el % de mortalidad acumulada. */

function Registros({ idLote, avesIniciales, onActualizado }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [aviso, setAviso] = useState("");
  const [resaltar, setResaltar] = useState(false);

  const cargarRegistros = useCallback(
    async (silencioso = false) => {
      if (!idLote) {
        setCargando(false);
        setError("No se indicó el lote.");
        return;
      }
      if (!silencioso) setCargando(true);
      setError(null);

      try {
        const datos = await apiServer(`lote/registros/${idLote}`);
        if (datos && typeof datos === "object" && datos.success === false) {
          throw new Error(datos.message || "No se pudieron obtener los registros.");
        }
        setRegistros(extraerLista(datos));
      } catch (err) {
        console.error("Error al cargar registros del lote:", err);
        setError(err?.message || "No se pudieron obtener los registros del lote.");
      } finally {
        setCargando(false);
      }
    },
    [idLote]
  );

  useEffect(() => {
    cargarRegistros();
  }, [cargarRegistros]);

  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => {
      setAviso("");
      setResaltar(false);
    }, 4500);
    return () => clearTimeout(t);
  }, [aviso]);

  // Más reciente primero, sin depender del orden del servidor
  const ordenados = useMemo(
    () =>
      [...registros].sort((a, b) => {
        const fa = parsearFechaLocal(a.fecha)?.getTime() ?? 0;
        const fb = parsearFechaLocal(b.fecha)?.getTime() ?? 0;
        return fb - fa;
      }),
    [registros]
  );

  const { total, promedio, ultimos7, peorDia, serie } = useMemo(() => {
    const n = ordenados.length;
    const valores = ordenados.map((r) => Number(r.muertes ?? 0));
    const suma = valores.reduce((a, v) => a + v, 0);
    const peor = ordenados.reduce(
      (acc, r) =>
        Number(r.muertes ?? 0) > (acc ? Number(acc.muertes ?? 0) : -1) ? r : acc,
      null
    );
    return {
      total: suma,
      promedio: n > 0 ? suma / n : 0,
      ultimos7: valores.slice(0, 7).reduce((a, v) => a + v, 0),
      peorDia: peor,
      serie: ordenados
        .slice(0, 30)
        .reverse()
        .map((r, i) => ({
          clave: `${claveFecha(r.fecha)}-${i}`,
          fecha: r.fecha,
          muertes: Number(r.muertes ?? 0),
        })),
    };
  }, [ordenados]);

  const fechasExistentes = useMemo(
    () => new Set(registros.map((r) => claveFecha(r.fecha))),
    [registros]
  );

  const porcentaje =
    Number(avesIniciales) > 0 ? (total / Number(avesIniciales)) * 100 : null;

  const handleCreado = useCallback(async () => {
    setAviso("Registro guardado.");
    setResaltar(true);
    await cargarRegistros(true);
    if (typeof onActualizado === "function") {
      await onActualizado();
    }
  }, [cargarRegistros, onActualizado]);

  const hayDatos = !cargando && !error && registros.length > 0;

  return (
    <section className="registros-wrapper" aria-labelledby="registros-titulo">
      <header className="registros-hero">
        <div>
          <h3 id="registros-titulo" className="registros-titulo">
            Mortalidad del lote #{idLote}
          </h3>

          {registros.length > 0 ? (
            <>
              <div className="registros-total">
                <strong>{total.toLocaleString("es-PE")}</strong>
                <span>aves muertas en total</span>
                {porcentaje != null && (
                  <em>{porcentaje.toFixed(2)} % del lote</em>
                )}
              </div>
              <p className="registros-sub">
                En {registros.length} {registros.length === 1 ? "día registrado" : "días registrados"}.
              </p>
            </>
          ) : (
            <p className="registros-sub">
              Anota cada día cuántas aves mueren y qué notas en el galpón.
            </p>
          )}
        </div>

        <button
          type="button"
          className="registro-btn-primario registros-cta"
          onClick={() => setModalAbierto(true)}
          disabled={!idLote}
        >
          Registrar día
        </button>
      </header>

      {hayDatos && (
        <dl className="registros-stats">
          <div>
            <dt>Promedio por día</dt>
            <dd>{promedio.toFixed(1)} aves</dd>
          </div>
          <div>
            <dt>Últimos 7 registros</dt>
            <dd>{ultimos7.toLocaleString("es-PE")} aves</dd>
          </div>
          <div>
            <dt>Día más alto</dt>
            <dd>
              {Number(peorDia?.muertes ?? 0).toLocaleString("es-PE")} aves
              <small>{peorDia ? fechaCorta(peorDia.fecha) : ""}</small>
            </dd>
          </div>
        </dl>
      )}

      {cargando && (
        <div className="registros-skeletons" aria-busy="true" aria-label="Cargando registros">
          <div className="registro-skeleton grande" />
          <div className="registro-skeleton" />
          <div className="registro-skeleton" />
        </div>
      )}

      {!cargando && error && (
        <div className="registros-mensaje error" role="alert">
          <p>{error}</p>
          <button type="button" className="registro-btn-secundario" onClick={() => cargarRegistros()}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && registros.length === 0 && (
        <div className="registros-mensaje">
          <p>
            Este lote todavía no tiene registros diarios. Empieza con el de hoy,
            aunque no haya habido muertes.
          </p>
          <button
            type="button"
            className="registro-btn-primario"
            onClick={() => setModalAbierto(true)}
          >
            Registrar el primer día
          </button>
        </div>
      )}

      {hayDatos && (
        <>
          <GraficoMuertes datos={serie} />

          <ol
            className="registros-lista"
            aria-label="Registros diarios, del más reciente al más antiguo"
          >
            {ordenados.map((registro, index) => {
              const idKey = registro.id_regitro ?? registro.id_registro;
              return (
                <FilaRegistro
                  key={idKey ? `${idKey}-${index}` : index}
                  registro={registro}
                  nuevo={resaltar && index === 0}
                />
              );
            })}
          </ol>
        </>
      )}

      {aviso && (
        <div className="registros-toast" role="status">
          {aviso}
        </div>
      )}

      {modalAbierto && (
        <ModalNuevoRegistro
          idLote={idLote}
          fechasExistentes={fechasExistentes}
          onCerrar={() => setModalAbierto(false)}
          onCreado={handleCreado}
        />
      )}
    </section>
  );
}

export default Registros;