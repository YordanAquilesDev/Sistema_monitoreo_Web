import { useEffect, useState } from "react";
import { apiServer } from "../../utils/apiServer";
import "./Home.css";

const STATS_INICIALES = {
  galpones: "—",
  lotes: "—",
  eficiencia: "—%",
};

const extraerLista = (data) =>
  Array.isArray(data) ? data : data?.array ?? data?.data ?? [];

function animarValor(onTick, destino, sufijo = "", duracion = 900) {
  const inicio = performance.now();
  let frameId;

  const paso = (ahora) => {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const ease = 1 - Math.pow(1 - progreso, 3);
    const valor = Math.floor(destino * ease).toLocaleString("es-ES") + sufijo;

    onTick(valor);
    if (progreso < 1) frameId = requestAnimationFrame(paso);
  };

  frameId = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(frameId);
}

/* ------------------------------------------
   Iconos
   ------------------------------------------ */
const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

const IconArrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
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

const IconLots = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6.5 9 3l6 3.5L21 3v14.5L15 21l-6-3.5L3 21z" />
    <path d="M9 3v14.5" />
    <path d="M15 6.5V21" />
  </svg>
);

const IconDashboard = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7.5" height="8" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="5" rx="1.5" />
    <rect x="13.5" y="11" width="7.5" height="10" rx="1.5" />
    <rect x="3" y="14" width="7.5" height="7" rx="1.5" />
  </svg>
);

const IconTrend = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </svg>
);

const IconGauge = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 14l4-4" />
    <path d="M3.34 19a10 10 0 1 1 17.32 0" />
  </svg>
);

function Home({ onNavegar }) {
  const [stats, setStats] = useState(STATS_INICIALES);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    const cancelaciones = [];

    const animarStat = (clave, destino, sufijo = "") => {
      const cancelar = animarValor((valor) => {
        if (activo) setStats((prev) => ({ ...prev, [clave]: valor }));
      }, destino, sufijo);
      cancelaciones.push(cancelar);
    };

    async function cargarStats() {
      try {
        const [resGalpones, resLotes] = await Promise.all([
          apiServer("galpones").catch(() => []),
          apiServer("lotes").catch(() => []),
        ]);

        if (!activo) return;

        const galpones = extraerLista(resGalpones);
        const lotes = extraerLista(resLotes);


        const galponesActivos = galpones.filter((g) => Boolean(g.estado)).length;


        const lotesActivos = lotes.filter(
          (l) =>  Boolean(l.estado)).length;

        console.log(lotes);

        const eficiencia =
          lotes.length > 0 ? Math.round((lotesActivos / lotes.length) * 100) : 0;

        console.log("GalPONES ACTIVOS", galponesActivos);
        animarStat("galpones", galponesActivos);
        animarStat("lotes", lotesActivos);
        animarStat("eficiencia", eficiencia, "%");
      } catch {
        if (!activo) return;

        animarStat("lotes", 0);
        animarStat("eficiencia", 98, "%");
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarStats();

    return () => {
      activo = false;
      cancelaciones.forEach((cancelar) => cancelar());
    };
  }, []);

  const irA = (e, destino) => {
    e.preventDefault();
    onNavegar?.(destino);
  };

  const eficienciaPct = parseInt(stats.eficiencia, 10) || 0;

  return (
    <div className="home">
      {/* ============================================
          HERO
          ============================================ */}
      <section className="hero">
        <div className="hero__bg" aria-hidden="true">
          <div className="hero__grid" />
          <div className="hero__glow hero__glow--1" />
          <div className="hero__glow hero__glow--2" />
        </div>

        <div className="hero__inner">
          <div className="hero__content">
            <span className="hero__badge">
              <span className="hero__badge-dot" />
              Control avícola en tiempo real
            </span>

            <h1 className="hero__title">
              Gestión avícola{" "}
              <span className="hero__title-accent">profesional</span>
            </h1>

            <p className="hero__lead">
              Monitorea galpones, controla lotes y analiza el rendimiento de tu
              producción desde una sola plataforma con datos en vivo.
            </p>

            <div className="hero__actions">
              <a
                href="#dashboard"
                className="btn btn--primary"
                onClick={(e) => irA(e, "dashboard")}
              >
                Ir al dashboard
                <IconArrow />
              </a>
              <a
                href="#galpones"
                className="btn btn--ghost"
                onClick={(e) => irA(e, "galpones")}
              >
                Explorar galpones
              </a>
            </div>

            <ul className="hero__highlights">
              <li>
                <span className="hero__check">
                  <IconCheck />
                </span>
                Datos en vivo
              </li>
              <li>
                <span className="hero__check">
                  <IconCheck />
                </span>
                Reportes automáticos
              </li>
              <li>
                <span className="hero__check">
                  <IconCheck />
                </span>
                Multi-dispositivo
              </li>
            </ul>
          </div>

          {/* Panel visual */}
          <div className="hero__visual" aria-hidden="true">
            <div className="preview">
              <div className="preview__header">
                <div className="preview__dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="preview__title">Panel general</span>
                <span className="preview__live">
                  <span className="preview__live-dot" /> En vivo
                </span>
              </div>

              <div className="preview__body">
                <div className="preview__row">
                  <span className="preview__label">Galpones activos</span>
                  <strong className="preview__value">{stats.galpones}</strong>
                </div>
                <div className="preview__row">
                  <span className="preview__label">Lotes activos</span>
                  <strong className="preview__value">{stats.lotes}</strong>
                </div>
                <div className="preview__row">
                  <span className="preview__label">Eficiencia</span>
                  <strong className="preview__value">{stats.eficiencia}</strong>
                </div>

                <div className="preview__progress">
                  <div
                    className="preview__progress-fill"
                    style={{ width: `${eficienciaPct}%` }}
                  />
                </div>
                <span className="preview__foot">Actualizado hace instantes</span>
              </div>
            </div>

            <div className="preview-badge preview-badge--top">
              <IconTrend />
              <span>+12% esta semana</span>
            </div>
            <div className="preview-badge preview-badge--bottom">
              <IconGauge />
              <span>Salud óptima</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          STATS
          ============================================ */}
      <section className="stats">
        <div className="stats__inner">
          <article className="stat">
            <div className="stat__icon stat__icon--verde">
              <IconBarn />
            </div>
            <div className="stat__body">
              <span className="stat__label">Galpones activos</span>
              <span className={`stat__value ${cargando ? "is-loading" : ""}`}>
                {stats.galpones}
              </span>
            </div>
          </article>

          <span className="stats__divider" aria-hidden="true" />

          <article className="stat">
            <div className="stat__icon stat__icon--teal">
              <IconLots />
            </div>
            <div className="stat__body">
              <span className="stat__label">Lotes activos</span>
              <span className={`stat__value ${cargando ? "is-loading" : ""}`}>
                {stats.lotes}
              </span>
            </div>
          </article>

          <span className="stats__divider" aria-hidden="true" />

          <article className="stat">
            <div className="stat__icon stat__icon--ambar">
              <IconTrend />
            </div>
            <div className="stat__body">
              <span className="stat__label">Eficiencia</span>
              <span className={`stat__value ${cargando ? "is-loading" : ""}`}>
                {stats.eficiencia}
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* ============================================
          FEATURES
          ============================================ */}
      <section className="features">
        <div className="features__header">
          <span className="features__eyebrow">Módulos del sistema</span>
          <h2>Todo bajo control</h2>
          <p>
            Gestiona cada etapa de tu producción avícola con herramientas
            pensadas para la operación diaria.
          </p>
        </div>

        <div className="features__grid">
          <a
            href="#galpones"
            className="feature"
            onClick={(e) => irA(e, "galpones")}
          >
            <div className="feature__icon feature__icon--verde">
              <IconBarn />
            </div>
            <h3>Gestión de Galpones</h3>
            <p>
              Controla capacidad, ventilación y estado de cada galpón en tiempo
              real desde un único panel.
            </p>
            <span className="feature__link">
              Ver galpones <IconArrow />
            </span>
          </a>

          <a
            href="#lotes"
            className="feature"
            onClick={(e) => irA(e, "lotes")}
          >
            <div className="feature__icon feature__icon--teal">
              <IconLots />
            </div>
            <h3>Monitoreo de Lotes</h3>
            <p>
              Seguimiento detallado de pesos, mortalidad y rendimiento por lote
              con historial completo.
            </p>
            <span className="feature__link">
              Ver lotes <IconArrow />
            </span>
          </a>

          <a
            href="#dashboard"
            className="feature"
            onClick={(e) => irA(e, "dashboard")}
          >
            <div className="feature__icon feature__icon--ambar">
              <IconDashboard />
            </div>
            <h3>Dashboard Inteligente</h3>
            <p>
              Visualiza KPIs, tendencias y toma decisiones basadas en datos
              consolidados al instante.
            </p>
            <span className="feature__link">
              Ver dashboard <IconArrow />
            </span>
          </a>
        </div>
      </section>

      {/* ============================================
          CTA
          ============================================ */}
      <section className="cta">
        <div className="cta__inner">
          <div className="cta__glow" aria-hidden="true" />
          <h2>¿Listo para optimizar tu granja?</h2>
          <p>
            Accede al panel de control y empieza a gestionar tu producción con
            datos en tiempo real.
          </p>
          <a
            href="#dashboard"
            className="btn btn--primary btn--lg"
            onClick={(e) => irA(e, "dashboard")}
          >
            Explorar dashboard
            <IconArrow />
          </a>
        </div>
      </section>

      {/* ============================================
          FOOTER
          ============================================ */}
      <footer className="footer">
        <p>© 2026 Avícola · Sistema de gestión profesional</p>
      </footer>
    </div>
  );
}

export default Home;