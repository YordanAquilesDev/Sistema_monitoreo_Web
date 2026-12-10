import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiServer } from "../../../utils/apiServer";
import "./Pesos.css";

/* ───────────── Utilidades ───────────── */

function fechaHoyInput() {
  const hoy = new Date();
  const local = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000);
  return local.toISOString().split("T")[0];
}

function extraerData(res) {
  if (res && typeof res === "object" && "success" in res) {
    if (!res.success) {
      throw new Error(res.message || "El servidor rechazó la operación.");
    }
    return res.data;
  }
  return res;
}

function extraerLista(res) {
  const data = extraerData(res);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.array)) return data.array;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

// Soporta tanto "FECHA: ... DIAS: ..." como fechas ISO ("2026-12-10T00:00:00.000Z") o "YYYY-MM-DD"
function parsearFechaYDias(textoFecha) {
  if (!textoFecha) return { fechaTexto: "—", dias: null };
  const partes = String(textoFecha).split(/DIAS:\s*/i);
  const fechaTexto = partes[0].replace(/^FECHA:\s*/i, "").trim() || String(textoFecha);
  const dias = partes[1] != null && partes[1].trim() !== "" ? Number(partes[1].trim()) : null;
  return { fechaTexto, dias: Number.isFinite(dias) ? dias : null };
}

function obtenerTimestamp(valorFecha) {
  if (!valorFecha) return 0;
  const { fechaTexto } = parsearFechaYDias(valorFecha);
  const candidato = (fechaTexto && fechaTexto !== "—" ? fechaTexto : String(valorFecha)).trim();

  // Si es solo YYYY-MM-DD, construir en hora local para evitar desfases UTC
  const matchIsoDia = candidato.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (matchIsoDia) {
    const [, y, m, d] = matchIsoDia;
    return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
  }

  // Si es DD/MM/YYYY o DD-MM-YYYY
  const matchLatam = candidato.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (matchLatam) {
    const [, d, m, y] = matchLatam;
    return new Date(Number(y), Number(m) - 1, Number(d)).getTime();
  }

  const ms = Date.parse(candidato);
  return Number.isFinite(ms) ? ms : 0;
}

function formatearFechaCorta(valorFecha) {
  const { fechaTexto } = parsearFechaYDias(valorFecha);
  if (!fechaTexto || fechaTexto === "—") return "—";
  if (/^\d{4}-\d{2}-\d{2}/.test(fechaTexto)) {
    return fechaTexto.split("T")[0];
  }
  const matchLatam = fechaTexto.trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (matchLatam) {
    const [, d, m, y] = matchLatam;
    return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  return fechaTexto;
}

const kg = (n) => Number(n).toFixed(3);

function formatearGramos(difKg) {
  const g = Math.round(difKg * 1000);
  return `${g > 0 ? "+" : g < 0 ? "−" : ""}${Math.abs(g)} g`;
}

/* ───────────── Gráfico de crecimiento (SVG, sin librerías) ───────────── */

function GraficoPeso({ serie }) {
  if (serie.length < 2) return null;

  const W = 640;
  const H = 220;
  const m = { l: 48, r: 20, t: 22, b: 30 };

  const ys = serie.map((p) => p.y);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);
  if (yMin === yMax) {
    yMin -= 0.1;
    yMax += 0.1;
  }
  const pad = (yMax - yMin) * 0.12;
  yMin = Math.max(0, yMin - pad);
  yMax += pad;

  const xMin = serie[0].x;
  const xMax = serie[serie.length - 1].x;
  const sx = (v) =>
    m.l + ((v - xMin) / (xMax - xMin || 1)) * (W - m.l - m.r);
  const sy = (v) => H - m.b - ((v - yMin) / (yMax - yMin)) * (H - m.t - m.b);

  const linea = serie.map((p, i) => `${i ? "L" : "M"}${sx(p.x)},${sy(p.y)}`).join(" ");
  const area = `${linea} L${sx(xMax)},${H - m.b} L${sx(xMin)},${H - m.b} Z`;
  const ticks = [0, 0.5, 1].map((t) => yMin + (yMax - yMin) * t);
  const ultimo = serie[serie.length - 1];

  return (
    <figure className="pesos-grafico">
      <figcaption>Curva de crecimiento</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Peso del lote de ${kg(serie[0].y)} kg a ${kg(ultimo.y)} kg`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="pg-grid" x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} />
            <text className="pg-eje" x={m.l - 8} y={sy(t) + 4} textAnchor="end">
              {t.toFixed(2)}
            </text>
          </g>
        ))}
        <path className="pg-area" d={area} />
        <path className="pg-linea" d={linea} />
        {serie.map((p, i) => (
          <circle
            key={`${p.x}-${p.etiqueta}-${i}`}
            className="pg-punto"
            cx={sx(p.x)}
            cy={sy(p.y)}
            r="3.5"
          >
            <title>{`${p.etiqueta}: ${kg(p.y)} kg`}</title>
          </circle>
        ))}
        <circle className="pg-actual" cx={sx(ultimo.x)} cy={sy(ultimo.y)} r="6" />
        <text
          className="pg-valor"
          x={Math.min(sx(ultimo.x), W - m.r - 24)}
          y={sy(ultimo.y) - 12}
          textAnchor="middle"
        >
          {kg(ultimo.y)} kg
        </text>
        <text className="pg-eje" x={m.l} y={H - 8} textAnchor="start">
          {serie[0].etiqueta}
        </text>
        <text className="pg-eje" x={W - m.r} y={H - 8} textAnchor="end">
          {ultimo.etiqueta}
        </text>
      </svg>
    </figure>
  );
}

/* ───────────── Fila del historial ───────────── */

function FilaPeso({ registro, anterior, numero, nuevo }) {
  const { dias } = parsearFechaYDias(registro.fecha);
  const fechaMostrar = formatearFechaCorta(registro.fecha);
  const peso = Number(registro.peso_obtenido);
  const dif =
    anterior && anterior.peso_obtenido != null
      ? peso - Number(anterior.peso_obtenido)
      : null;

  const claseDif = dif == null ? "" : dif > 0 ? "sube" : dif < 0 ? "baja" : "";

  return (
    <li className={`peso-fila${nuevo ? " nuevo" : ""}`}>
      <div className="peso-fila-id" data-label="Control">
        <span className="peso-control">#{numero}</span>
        {dias != null && <span className="peso-dia">Día {dias}</span>}
      </div>

      <div className="peso-fila-peso" data-label="Peso">
        <strong>{Number.isFinite(peso) ? kg(peso) : "—"}</strong>
        <span>kg</span>
      </div>

      <div className={`peso-fila-dif ${claseDif}`} data-label="Cambio">
        {dif == null ? (
          <span className="peso-dif-vacio">Primer registro</span>
        ) : (
          formatearGramos(dif)
        )}
      </div>

      <div className="peso-fila-fecha" data-label="Fecha">
        {fechaMostrar}
      </div>

      <p className="peso-fila-obs">
        {registro.observaciones || <span className="peso-dif-vacio">Sin observaciones</span>}
      </p>
    </li>
  );
}

/* ───────────── Modal de registro ───────────── */

const NOTAS_RAPIDAS = [
  "Buena uniformidad",
  "Muestreo de 20 aves",
  "Cambio de alimento",
  "Calor intenso",
];

function ModalNuevoPeso({ idLote, ultimo, onCerrar, onCreado }) {
  const [form, setForm] = useState({
    fecha: fechaHoyInput(),
    peso_obtenido: "",
    observaciones: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");
  const inputPeso = useRef(null);

  const fechaUltimoRegistro = ultimo ? formatearFechaCorta(ultimo.fecha) : null;
  const esMismoDia =
    Boolean(form.fecha) &&
    Boolean(fechaUltimoRegistro) &&
    fechaUltimoRegistro !== "—" &&
    form.fecha === fechaUltimoRegistro;

  useEffect(() => {
    inputPeso.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" && !enviando) onCerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enviando, onCerrar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorForm) setErrorForm("");
  };

  const agregarNota = (nota) =>
    setForm((prev) => {
      if (prev.observaciones.includes(nota)) return prev;
      const texto = prev.observaciones.trim()
        ? `${prev.observaciones.trim()}. ${nota}`
        : nota;
      return { ...prev, observaciones: texto.slice(0, 250) };
    });

  const pesoNum = Number(form.peso_obtenido);
  const bajoElAnterior =
    ultimo != null && form.peso_obtenido !== "" && pesoNum > 0 && pesoNum < ultimo.peso;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm("");

    if (esMismoDia) {
      setErrorForm(
        "El peso del día de hoy ya está registrado, espera hasta mañana para generar un nuevo historial de pesos."
      );
      return;
    }

    if (!form.peso_obtenido || Number.isNaN(pesoNum) || pesoNum <= 0) {
      setErrorForm("Escribe un peso mayor a 0 kg.");
      inputPeso.current?.focus();
      return;
    }
    if (!form.fecha) {
      setErrorForm("Elige la fecha del pesaje.");
      return;
    }

    setEnviando(true);
    try {
      const res = await apiServer("pesos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lote: Number(idLote),
          fecha: form.fecha,
          peso_obtenido: pesoNum,
          observaciones: form.observaciones.trim(),
        }),
      });
      extraerData(res);
      await onCreado();
      onCerrar();
    } catch (err) {
      setErrorForm(err?.message || "No se pudo guardar el peso. Revisa tu conexión e inténtalo otra vez.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="peso-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-peso"
      onClick={(e) => {
        if (e.target === e.currentTarget && !enviando) onCerrar();
      }}
    >
      <div className="peso-modal">
        <div className="peso-modal-head">
          <div>
            <h3 id="titulo-modal-peso">Registrar peso</h3>
            <p>Lote #{idLote}</p>
          </div>
          <button
            type="button"
            className="peso-modal-close"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="peso-form" noValidate>
          <div className="peso-field">
            <label htmlFor="peso_obtenido">Peso promedio del muestreo</label>
            <div className="peso-input-kg">
              <input
                ref={inputPeso}
                id="peso_obtenido"
                name="peso_obtenido"
                type="number"
                inputMode="decimal"
                step="0.001"
                min="0.001"
                placeholder="1.450"
                value={form.peso_obtenido}
                onChange={handleChange}
                disabled={enviando}
                aria-describedby="ayuda-peso"
              />
              <span>kg</span>
            </div>
            <p id="ayuda-peso" className={`peso-ayuda${bajoElAnterior ? " alerta" : ""}`}>
              {bajoElAnterior
                ? `Es menor que el último registro (${kg(ultimo.peso)} kg). Si es correcto, puedes guardarlo.`
                : ultimo
                ? `Último registro: ${kg(ultimo.peso)} kg${ultimo.dias != null ? ` (día ${ultimo.dias})` : ""}.`
                : "Es el primer pesaje de este lote."}
            </p>
          </div>

          <div className="peso-field">
            <label htmlFor="fecha_peso">Fecha del pesaje</label>
            <input
              id="fecha_peso"
              name="fecha"
              type="date"
              value={form.fecha}
              onChange={handleChange}
              disabled={enviando}
            />
            {esMismoDia && (
              <p className="peso-ayuda alerta">
                El peso del día de hoy ya está registrado, espera hasta mañana para generar un nuevo historial de pesos.
              </p>
            )}
          </div>

          <div className="peso-field">
            <label htmlFor="observaciones_peso">
              Observaciones <span className="peso-opcional">(opcional)</span>
            </label>
            <textarea
              id="observaciones_peso"
              name="observaciones"
              rows={2}
              maxLength={250}
              placeholder="Qué viste durante el pesaje"
              value={form.observaciones}
              onChange={handleChange}
              disabled={enviando}
            />
            <div className="peso-chips" aria-label="Notas rápidas">
              {NOTAS_RAPIDAS.map((nota) => (
                <button
                  key={nota}
                  type="button"
                  className="peso-chip"
                  onClick={() => agregarNota(nota)}
                  disabled={enviando}
                >
                  + {nota}
                </button>
              ))}
            </div>
          </div>

          {errorForm && (
            <div className="peso-form-error" role="alert">
              {errorForm}
            </div>
          )}

          <div className="peso-modal-actions">
            <button
              type="button"
              className="peso-btn-secundario"
              onClick={onCerrar}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="peso-btn-primario"
              disabled={enviando || esMismoDia}
            >
              {enviando ? "Guardando…" : "Guardar peso"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ───────────── Componente principal ───────────── */

function Pesos({ idLote, onActualizado }) {
  const [pesos, setPesos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [aviso, setAviso] = useState("");
  const [resaltar, setResaltar] = useState(false);

  const cargarPesos = useCallback(
    async (silencioso = false) => {
      if (!idLote) {
        setCargando(false);
        setError("No se indicó el lote.");
        return;
      }
      if (!silencioso) setCargando(true);
      setError(null);
      try {
        const res = await apiServer(`pesos/${idLote}`);
        setPesos(extraerLista(res));
      } catch (err) {
        setError(err?.message || "No se pudo cargar el historial de pesos.");
      } finally {
        setCargando(false);
      }
    },
    [idLote]
  );

  useEffect(() => {
    cargarPesos();
  }, [cargarPesos]);

  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => {
      setAviso("");
      setResaltar(false);
    }, 4500);
    return () => clearTimeout(t);
  }, [aviso]);

  // 1. `cronologico`: más antiguo -> más reciente (izquierda a derecha en el gráfico)
  // 2. `descendente`: más reciente -> más antiguo (arriba hacia abajo en la lista/pila)
  const { ultimo, penultimo, promedio, gananciaDiaria, serie, listaOrdenada } = useMemo(() => {
    const validos = pesos.filter((p) => p.peso_obtenido != null);
    if (validos.length === 0) {
      return {
        ultimo: null,
        penultimo: null,
        promedio: null,
        gananciaDiaria: null,
        serie: [],
        listaOrdenada: [],
      };
    }

    const parsed = validos.map((p, idx) => {
      const { dias } = parsearFechaYDias(p.fecha);
      return {
        ...p,
        _idxOriginal: idx,
        peso: Number(p.peso_obtenido),
        dias,
        ts: obtenerTimestamp(p.fecha),
      };
    });

    const cronologico = [...parsed].sort((a, b) => {
      if (a.ts !== b.ts) return a.ts - b.ts;
      if (a.dias != null && b.dias != null && a.dias !== b.dias) return a.dias - b.dias;
      if (a.id != null && b.id != null && a.id !== b.id) return Number(a.id) - Number(b.id);
      return a._idxOriginal - b._idxOriginal;
    });

    const descendente = [...cronologico].reverse();
    const todosConDias = cronologico.every((p) => p.dias != null);
    const todosConFechaValida = cronologico.every((p) => p.ts > 0);
    const primero = cronologico[0];
    const ultimoReg = cronologico[cronologico.length - 1];
    const span = todosConDias ? ultimoReg.dias - primero.dias : 0;

    return {
      ultimo: descendente[0],
      penultimo: descendente[1] ?? null,
      promedio: parsed.reduce((a, p) => a + p.peso, 0) / parsed.length,
      gananciaDiaria:
        span > 0 ? ((ultimoReg.peso - primero.peso) * 1000) / span : null,
      listaOrdenada: descendente,
      serie: cronologico.map((p, i) => ({
        x: todosConDias ? p.dias : todosConFechaValida ? p.ts : i,
        y: p.peso,
        etiqueta:
          p.dias != null
            ? `Día ${p.dias}`
            : formatearFechaCorta(p.fecha) || `Control ${i + 1}`,
      })),
    };
  }, [pesos]);

  const cambioUltimo =
    ultimo && penultimo ? ultimo.peso - penultimo.peso : null;

  const handleCreado = useCallback(async () => {
    setAviso("Peso registrado.");
    setResaltar(true);
    await cargarPesos(true);
    if (typeof onActualizado === "function") {
      await onActualizado();
    }
  }, [cargarPesos, onActualizado]);

  return (
    <section className="pesos-wrapper" aria-labelledby="pesos-titulo">
      <header className="pesos-hero">
        <div className="pesos-hero-info">
          <h3 id="pesos-titulo" className="pesos-titulo">
            Pesos del lote #{idLote}
          </h3>

          {ultimo ? (
            <>
              <div className="pesos-actual">
                <strong>{kg(ultimo.peso)}</strong>
                <span>kg</span>
                {cambioUltimo != null && (
                  <em
                    className={`pesos-cambio ${
                      cambioUltimo > 0 ? "sube" : cambioUltimo < 0 ? "baja" : ""
                    }`}
                  >
                    {formatearGramos(cambioUltimo)} desde el control anterior
                  </em>
                )}
              </div>
              <p className="pesos-sub">
                {ultimo.dias != null ? `Último control: día ${ultimo.dias}. ` : ""}
                {listaOrdenada.length}{" "}
                {listaOrdenada.length === 1 ? "registro" : "registros"}.
              </p>
            </>
          ) : (
            <p className="pesos-sub">Aquí verás cómo crece el lote en cada control.</p>
          )}
        </div>

        <button
          type="button"
          className="peso-btn-primario pesos-cta"
          onClick={() => setModalAbierto(true)}
          disabled={!idLote}
        >
          Registrar peso
        </button>
      </header>

      {ultimo && !cargando && (
        <dl className="pesos-stats">
          <div>
            <dt>Promedio de controles</dt>
            <dd>{kg(promedio)} kg</dd>
          </div>
          <div>
            <dt>Ganancia diaria</dt>
            <dd>
              {gananciaDiaria != null ? `${Math.round(gananciaDiaria)} g/día` : "—"}
            </dd>
          </div>
          <div>
            <dt>Primer peso</dt>
            <dd>{kg(serie[0].y)} kg</dd>
          </div>
        </dl>
      )}

      {cargando && (
        <div className="pesos-skeletons" aria-busy="true" aria-label="Cargando pesos">
          <div className="peso-skeleton grande" />
          <div className="peso-skeleton" />
          <div className="peso-skeleton" />
        </div>
      )}

      {!cargando && error && (
        <div className="pesos-mensaje error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn-reintentar-peso" onClick={() => cargarPesos()}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && listaOrdenada.length === 0 && (
        <div className="pesos-mensaje">
          <p>
            Este lote todavía no tiene pesajes. Registra el primero para empezar a
            ver su curva de crecimiento.
          </p>
          <button
            type="button"
            className="peso-btn-primario"
            onClick={() => setModalAbierto(true)}
          >
            Registrar primer peso
          </button>
        </div>
      )}

      {!cargando && !error && listaOrdenada.length > 0 && (
        <>
          <GraficoPeso serie={serie} />

          <ol className="pesos-lista" aria-label="Historial de pesajes, del más reciente al más antiguo">
            {listaOrdenada.map((registro, index) => (
              <FilaPeso
                key={`${registro.lote ?? idLote}-${registro.fecha}-${registro._idxOriginal}`}
                registro={registro}
                anterior={listaOrdenada[index + 1]}
                numero={listaOrdenada.length - index}
                nuevo={resaltar && index === 0}
              />
            ))}
          </ol>
        </>
      )}

      {aviso && (
        <div className="pesos-toast" role="status">
          {aviso}
        </div>
      )}

      {modalAbierto && (
        <ModalNuevoPeso
          idLote={idLote}
          ultimo={ultimo}
          onCerrar={() => setModalAbierto(false)}
          onCreado={handleCreado}
        />
      )}
    </section>
  );
}

export default Pesos;