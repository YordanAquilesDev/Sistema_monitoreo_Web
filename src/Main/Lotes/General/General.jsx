import { useCallback, useEffect, useState } from "react";
import { apiServer } from "../../../utils/apiServer";
import NavLote from "./NavLote";
import "./General.css";
import Gastos from "../Gastos/Gastos";
import Pesos from "../Pesos/Pesos";
import Registros from "../Registros/Registros";
import Medicinas from "../Medicina/Medicinas";

/* ------------------------------------------
   Iconos
   ------------------------------------------ */
const IconHash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
  </svg>
);

const IconBarn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9.5L12 3l9 6.5V21" />
    <path d="M3 21h18" />
    <path d="M9.5 21v-6h5v6" />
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

const IconDownTrend = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7l6 6 4-4 8 8" />
    <path d="M15 17h6v-6" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

const IconMoney = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 8h4a3 3 0 0 1 0 6H8m0 0v3m0-9v12" />
  </svg>
);

const IconCoin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="7" rx="8" ry="3" />
    <path d="M4 7v6c0 1.7 3.6 3 8 3s8-1.3 8-3V7" />
    <path d="M4 13v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
  </svg>
);

const IconWeight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 8h14l2 12H3L5 8z" />
    <circle cx="12" cy="5" r="2.5" />
  </svg>
);

const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
    <path d="M8 3v3.5M16 3v3.5M3 10h18" />
  </svg>
);

const IconClock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const IconActivity = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12h4l3-8 4 16 3-8h4" />
  </svg>
);

const IconWind = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8h11a3 3 0 1 0-3-3" />
    <path d="M3 12h15a3 3 0 1 1-3 3" />
    <path d="M3 16h7a2 2 0 1 1-2 2" />
  </svg>
);

const IconRuler = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17 17 3l4 4L7 21z" />
    <path d="M7 15h2M11 11h2M15 7h2" />
  </svg>
);

const IconInfo = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5" />
    <circle cx="12" cy="8" r="0.7" fill="currentColor" />
  </svg>
);

const IconAlert = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 2 21h20L12 3z" />
    <path d="M12 10v5" />
    <circle cx="12" cy="18" r="0.7" fill="currentColor" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

/* ------------------------------------------
   Formateadores
   ------------------------------------------ */
function obtenerNombreGalpon(galpon, fallback = "Galpón sin asignar") {
  if (!galpon) return fallback;
  if (typeof galpon === "string") return galpon;
  if (typeof galpon === "object") {
    return galpon.id_galpon != null ? `Galpón #${galpon.id_galpon}` : fallback;
  }
  return String(galpon);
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

function formatoMoneda(valor, decimales = 2) {
  if (valor == null || Number.isNaN(Number(valor))) return "—";
  return `S/ ${Number(valor).toLocaleString("es-PE", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })}`;
}

function formatoNumero(valor, decimales = 0) {
  if (valor == null || Number.isNaN(Number(valor))) return "—";
  return Number(valor).toLocaleString("es-PE", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

/* ------------------------------------------
   DetalleGeneral
   ------------------------------------------ */
function DetalleGeneral({ lote }) {
  const activo = Boolean(lote.estado);
  const inicial = Number(lote.cantidad_inicial ?? 0);
  const actual = Number(lote.cantidad_actual ?? 0);
  const muertes =
    lote.muertes != null ? Number(lote.muertes) : Math.max(0, inicial - actual);

  const pctMuerte = inicial > 0 ? (muertes / inicial) * 100 : 0;
  const supervivencia = inicial > 0 ? Math.max(0, 100 - pctMuerte) : 0;
  const dias = Number(lote.dias_produccion ?? 0);
  const codigoLote =
    lote.lote_id != null ? String(lote.lote_id).padStart(3, "0") : "—";

  const costoTotal = Number(lote.costo_produccion ?? 0);
  const pesoActual = lote.peso_actual != null ? Number(lote.peso_actual) : null;
  const biomasaTotalKg =
    pesoActual != null && actual > 0 ? pesoActual * actual : 0;
  const costoPorAve = actual > 0 && costoTotal > 0 ? costoTotal / actual : null;
  const costoPorKg =
    biomasaTotalKg > 0 && costoTotal > 0 ? costoTotal / biomasaTotalKg : null;

  const nivelRiesgo =
    pctMuerte > 5 ? "riesgo-alto" : pctMuerte > 2 ? "riesgo-medio" : "riesgo-ok";

  const textoRiesgo =
    pctMuerte > 5
      ? "Mortalidad crítica"
      : pctMuerte > 2
      ? "Mortalidad en alerta"
      : "Mortalidad controlada";

  return (
    <section className="gen-sheet">
      {/* ============================================
          HERO
          ============================================ */}
      <div className={`gen-hero ${activo ? "" : "gen-hero--inactivo"}`}>
        <div className="gen-hero-main">
          <div className="gen-eyebrow">
            <span className="gen-codigo">
              <span className="gen-codigo__icon">
                <IconHash />
              </span>
              LOTE #{codigoLote}
            </span>
            <span
              className={`gen-estado ${activo ? "is-activo" : "is-inactivo"}`}
            >
              <span className="gen-estado__dot" />
              {activo ? "En producción" : "Finalizado"}
            </span>
          </div>
          <h2 className="gen-titulo">
            <span className="gen-titulo__icon">
              <IconBarn />
            </span>
            {obtenerNombreGalpon(lote.galpon)}
          </h2>
          <p className="gen-sub">
            Ingreso: <strong>{formatearFecha(lote.fecha_ingreso)}</strong>
            <span className="gen-sub__sep">·</span>
            Edad del lote:{" "}
            <strong>
              {dias} {dias === 1 ? "día" : "días"}
            </strong>
          </p>
        </div>

        <div className="gen-hero-kpis">
          <div className="gen-hero-kpi">
            <span className="gen-hero-kpi__icon gen-hero-kpi__icon--verde">
              <IconBirds />
            </span>
            <div className="gen-hero-kpi__body">
              <span className="gen-hero-kpi-label">Aves actuales</span>
              <strong className="gen-hero-kpi-num">{formatoNumero(actual)}</strong>
              <span className="gen-hero-kpi-sub">
                de {formatoNumero(inicial)} iniciales
              </span>
            </div>
          </div>

          <div className="gen-hero-kpi gen-hero-kpi--accent">
            <span className="gen-hero-kpi__icon gen-hero-kpi__icon--teal">
              <IconShield />
            </span>
            <div className="gen-hero-kpi__body">
              <span className="gen-hero-kpi-label">Supervivencia</span>
              <strong className="gen-hero-kpi-num">
                {supervivencia.toFixed(1)}%
              </strong>
              <span className="gen-hero-kpi-sub">
                {formatoNumero(muertes)} bajas
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================
          BLOQUE 1 · Población y mortalidad
          ============================================ */}
      <div className="gen-bloque">
        <div className="gen-bloque-head">
          <div className="gen-bloque-head__info">
            <span className="gen-bloque-head__icon gen-bloque-head__icon--verde">
              <IconActivity />
            </span>
            <div>
              <h3>Población y mortalidad</h3>
              <p className="gen-bloque-desc">
                Control sanitario de bajas frente a población inicial
              </p>
            </div>
          </div>
          <span className={`gen-pill-riesgo ${nivelRiesgo}`}>
            <span className="gen-pill-riesgo__dot" />
            {textoRiesgo} · {pctMuerte.toFixed(2)}%
          </span>
        </div>

        <div className="gen-metricas-4">
          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--neutral">
                <IconBirds />
              </span>
              <span className="gen-label">Población inicial</span>
            </div>
            <strong className="gen-valor">{formatoNumero(inicial)}</strong>
            <span className="gen-meta">pollitos ingresados</span>
          </article>

          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--verde">
                <IconBirds />
              </span>
              <span className="gen-label">Población actual</span>
            </div>
            <strong className="gen-valor gen-verde">
              {formatoNumero(actual)}
            </strong>
            <span className="gen-meta">aves registradas</span>
          </article>

          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--rojo">
                <IconDownTrend />
              </span>
              <span className="gen-label">Bajas acumuladas</span>
            </div>
            <strong className="gen-valor gen-rojo">
              {formatoNumero(muertes)}
            </strong>
            <span className="gen-meta">mortalidad total</span>
          </article>

          <article className="gen-card gen-card-barra">
            <div className="gen-barra-top">
              <div className="gen-card__head">
                <span className="gen-card__icon gen-card__icon--ambar">
                  <IconAlert />
                </span>
                <span className="gen-label">Tasa de mortalidad</span>
              </div>
              <strong className={`gen-pct ${nivelRiesgo}`}>
                {pctMuerte.toFixed(2)}%
              </strong>
            </div>
            <div className="gen-barra-track">
              <div
                className={`gen-barra-fill ${nivelRiesgo}`}
                style={{ width: `${Math.min(pctMuerte * 10, 100)}%` }}
              />
            </div>
            <span className="gen-meta">
              Normal ≤ 2% · Alerta &gt; 2% · Crítico &gt; 5%
            </span>
          </article>
        </div>
      </div>

      {/* ============================================
          BLOQUE 2 · Costos y peso
          ============================================ */}
      <div className="gen-bloque">
        <div className="gen-bloque-head">
          <div className="gen-bloque-head__info">
            <span className="gen-bloque-head__icon gen-bloque-head__icon--teal">
              <IconMoney />
            </span>
            <div>
              <h3>Costos y desarrollo de peso</h3>
              <p className="gen-bloque-desc">
                Inversión acumulada y rendimiento unitario estimado
              </p>
            </div>
          </div>
        </div>

        <div className="gen-metricas-4">
          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--ambar">
                <IconCoin />
              </span>
              <span className="gen-label">Precio pollito base</span>
            </div>
            <strong className="gen-valor">
              {formatoMoneda(lote.precio_pollito_base)}
            </strong>
            <span className="gen-meta">costo unitario inicial</span>
          </article>

          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--verde">
                <IconMoney />
              </span>
              <span className="gen-label">Costo de producción</span>
            </div>
            <strong className="gen-valor gen-primario">
              {formatoMoneda(lote.costo_produccion)}
            </strong>
            <span className="gen-meta">
              {costoPorAve != null
                ? `${formatoMoneda(costoPorAve)} / ave`
                : "acumulado"}
            </span>
          </article>

          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--teal">
                <IconWeight />
              </span>
              <span className="gen-label">Peso inicial / actual</span>
            </div>
            <strong className="gen-valor">
              {lote.peso_actual != null
                ? `${formatoNumero(lote.peso_actual, 3)} kg`
                : "—"}
            </strong>
            <span className="gen-meta">
              Inicial:{" "}
              {lote.peso_inicial != null
                ? `${formatoNumero(lote.peso_inicial, 3)} kg`
                : "Sin dato"}
            </span>
          </article>

          <article className="gen-card">
            <div className="gen-card__head">
              <span className="gen-card__icon gen-card__icon--neutral">
                <IconWeight />
              </span>
              <span className="gen-label">Biomasa y costo / kg</span>
            </div>
            <strong className="gen-valor">
              {biomasaTotalKg > 0
                ? `${formatoNumero(biomasaTotalKg, 1)} kg`
                : "—"}
            </strong>
            <span className="gen-meta">
              {costoPorKg != null
                ? `${formatoMoneda(costoPorKg)} / kg vivo`
                : "Sin peso registrado"}
            </span>
          </article>
        </div>
      </div>

      {/* ============================================
          BLOQUE 3 · Ficha técnica
          ============================================ */}
      <div className="gen-bloque">
        <div className="gen-bloque-head">
          <div className="gen-bloque-head__info">
            <span className="gen-bloque-head__icon gen-bloque-head__icon--neutral">
              <IconInfo />
            </span>
            <div>
              <h3>Ficha técnica del lote</h3>
              <p className="gen-bloque-desc">
                Datos de identificación y operación
              </p>
            </div>
          </div>
        </div>

        <dl className="gen-ficha">
          <div className="gen-ficha-item">
            <dt>
              <span className="gen-ficha-item__icon">
                <IconHash />
              </span>
              Identificador
            </dt>
            <dd>#{codigoLote}</dd>
          </div>
          <div className="gen-ficha-item">
            <dt>
              <span className="gen-ficha-item__icon">
                <IconBarn />
              </span>
              Galpón asignado
            </dt>
            <dd>{obtenerNombreGalpon(lote.galpon, "—")}</dd>
          </div>
          {lote.galpon && typeof lote.galpon === "object" && (
            <>
              <div className="gen-ficha-item">
                <dt>
                  <span className="gen-ficha-item__icon">
                    <IconWind />
                  </span>
                  Ventilación
                </dt>
                <dd>{lote.galpon.tipo_ventilacion || "—"}</dd>
              </div>
              <div className="gen-ficha-item">
                <dt>
                  <span className="gen-ficha-item__icon">
                    <IconRuler />
                  </span>
                  Capacidad / Área
                </dt>
                <dd>
                  {formatoNumero(lote.galpon.capacidad)} aves ·{" "}
                  {formatoNumero(lote.galpon.area, 2)} m²
                </dd>
              </div>
            </>
          )}
          <div className="gen-ficha-item">
            <dt>
              <span className="gen-ficha-item__icon">
                <IconCalendar />
              </span>
              Fecha de ingreso
            </dt>
            <dd>{formatearFecha(lote.fecha_ingreso)}</dd>
          </div>
          <div className="gen-ficha-item">
            <dt>
              <span className="gen-ficha-item__icon">
                <IconClock />
              </span>
              Días de producción
            </dt>
            <dd>{dias} días</dd>
          </div>
          <div className="gen-ficha-item">
            <dt>
              <span className="gen-ficha-item__icon">
                {activo ? <IconCheck /> : <IconAlert />}
              </span>
              Estado operativo
            </dt>
            <dd className={activo ? "gen-verde" : "gen-muted"}>
              {activo ? "Activo" : "Inactivo"}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

/* ------------------------------------------
   General (contenedor)
   ------------------------------------------ */
export default function General({ idLote, onVolver }) {
  const [infoLote, setInfoLote] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [tabActiva, setTabActiva] = useState("general");
  const [toast, setToast] = useState({
    visible: false,
    mensaje: "",
    esError: false,
  });

  const notificar = useCallback((mensaje, esError = false) => {
    setToast({ visible: true, mensaje, esError });
  }, []);

  useEffect(() => {
    if (!toast.visible) return;
    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast.visible]);

  const cargarLote = useCallback(
    async ({ silencioso = false } = {}) => {
      if (!idLote) {
        setCargando(false);
        setError("No se recibió un ID de lote válido.");
        return;
      }

      if (!silencioso) setCargando(true);
      setError(null);

      try {
        const res = await apiServer(`lotes/${idLote}`);
        if (res && typeof res === "object" && res.success === false) {
          throw new Error(res.message || "No se pudo obtener el lote.");
        }
        const detalle = res?.data ?? res;
        if (!detalle || typeof detalle !== "object") {
          throw new Error("El lote solicitado no devolvió información.");
        }
        setInfoLote(detalle);
      } catch (err) {
        const msg =
          err?.message || "Error al consultar el lote en el servidor.";
        setError(msg);
        notificar(msg, true);
      } finally {
        if (!silencioso) setCargando(false);
      }
    },
    [idLote, notificar]
  );

  useEffect(() => {
    cargarLote();
  }, [cargarLote]);

  const manejarCambioTab = useCallback(
    (nuevaTab) => {
      setTabActiva(nuevaTab);
      if (nuevaTab === "general") {
        cargarLote({ silencioso: true });
      }
    },
    [cargarLote]
  );

  const refrescarSilencioso = useCallback(() => {
    return cargarLote({ silencioso: true });
  }, [cargarLote]);

  return (
    <main className="gen-shell">
      <NavLote
        idLote={idLote}
        nombreGalpon={obtenerNombreGalpon(infoLote?.galpon, "")}
        tabActiva={tabActiva}
        onCambiarTab={manejarCambioTab}
        onVolver={onVolver}
      />

      <div className="gen-body">
        {tabActiva === "general" && (
          <>
            {cargando && (
              <div className="gen-skeleton" aria-busy="true">
                <div className="sk-box sk-hero" />
                <div className="sk-grid-4">
                  <div className="sk-box sk-card" />
                  <div className="sk-box sk-card" />
                  <div className="sk-box sk-card" />
                  <div className="sk-box sk-card" />
                </div>
                <div className="sk-box sk-panel" />
              </div>
            )}

            {!cargando && error && (
              <div className="gen-vacio gen-vacio--error">
                <div className="gen-vacio__icon gen-vacio__icon--error">
                  <IconAlert />
                </div>
                <h3>No se pudo cargar el lote</h3>
                <p>{error}</p>
                {typeof onVolver === "function" && (
                  <button
                    type="button"
                    className="gen-btn-volver"
                    onClick={onVolver}
                  >
                    Volver a lotes
                  </button>
                )}
              </div>
            )}

            {!cargando && !error && infoLote && (
              <DetalleGeneral lote={infoLote} />
            )}
          </>
        )}

        {tabActiva === "gastos" && (
          <Gastos idLote={idLote} onActualizado={refrescarSilencioso} />
        )}
        {tabActiva === "pesajes" && (
          <Pesos idLote={idLote} onActualizado={refrescarSilencioso} />
        )}
        {tabActiva === "registros" && (
          <Registros idLote={idLote} onActualizado={refrescarSilencioso} />
        )}
        {tabActiva === "vacunas" && (
          <Medicinas idLote={idLote} onActualizado={refrescarSilencioso} />
        )}

        {["advertencias", "monitoreo"].includes(tabActiva) && (
          <div className="gen-vacio">
            <div className="gen-vacio__icon gen-vacio__icon--neutral">
              <IconInfo />
            </div>
            <h3>Sección en preparación</h3>
            <p>
              La vista de <strong>{tabActiva}</strong> para el lote #{idLote}{" "}
              aún no está conectada.
            </p>
          </div>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`gen-toast ${toast.visible ? "is-visible" : ""} ${
          toast.esError ? "is-error" : ""
        }`}
      >
        <span className="gen-toast__icon">
          {toast.esError ? <IconAlert /> : <IconCheck />}
        </span>
        <span>{toast.mensaje}</span>
      </div>
    </main>
  );
}