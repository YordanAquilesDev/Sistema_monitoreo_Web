import { useRef } from "react";
import "./NavLote.css";

const TABS_LOTE = [
  { id: "general", label: "General" },
  { id: "gastos", label: "Gastos" },
  { id: "pesajes", label: "Pesajes" },
  { id: "registros", label: "Registros" },
   { id: "vacunas", label: "Vacunas lote " },
  { id: "advertencias", label: "Advertencias", warning: true },
  { id: "monitoreo", label: "Monitoreo" },
];

/* ------------------------------------------
   Iconos
   ------------------------------------------ */
const IconBack = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 6 9 12l6 6" />
  </svg>
);

const IconHash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
  </svg>
);

const IconBarn = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9.5L12 3l9 6.5V21" />
    <path d="M3 21h18" />
    <path d="M9.5 21v-6h5v6" />
  </svg>
);

const IconAlertDot = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 2 21h20L12 3z" />
    <path d="M12 10v5" />
    <circle cx="12" cy="18" r="0.7" fill="currentColor" />
  </svg>
);

export default function NavLote({
  idLote,
  nombreGalpon,
  tabActiva = "general",
  onCambiarTab,
  onVolver,
}) {
  const tabsRef = useRef([]);

  if (!idLote) {
    return (
      <div className="nav-lote-shell">
        <div className="nav-lote-inner">
          <span className="nav-lote-error">ID de lote no especificado</span>
        </div>
      </div>
    );
  }

  const seleccionarTab = (id) => {
    if (typeof onCambiarTab === "function") {
      onCambiarTab(id);
    }
  };

  const manejarTeclado = (e, index) => {
    const total = TABS_LOTE.length;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const siguiente = (index + 1) % total;
      tabsRef.current[siguiente]?.focus();
      seleccionarTab(TABS_LOTE[siguiente].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const anterior = (index - 1 + total) % total;
      tabsRef.current[anterior]?.focus();
      seleccionarTab(TABS_LOTE[anterior].id);
    }
  };

  return (
    <header className="nav-lote-shell">
      <div className="nav-lote-inner">
        {/* Contexto */}
        <div className="nav-lote-contexto">
          {typeof onVolver === "function" && (
            <button
              type="button"
              className="nav-lote-volver"
              onClick={onVolver}
              title="Volver al listado de lotes"
            >
              <span className="nav-lote-volver__icon">
                <IconBack />
              </span>
              <span>Lotes</span>
            </button>
          )}

          <div className="nav-lote-badge">
            <span className="nav-lote-badge__id">
              <span className="nav-lote-badge__icon">
                <IconHash />
              </span>
              #{idLote}
            </span>
            {nombreGalpon && (
              <span className="nav-lote-badge__galpon">
                <span className="nav-lote-badge__icon">
                  <IconBarn />
                </span>
                {nombreGalpon}
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <nav
          className="nav-lote-track"
          role="tablist"
          aria-label="Secciones del lote"
        >
          {TABS_LOTE.map((tab, index) => {
            const activa = tabActiva === tab.id;
            const esAdvertencia = Boolean(tab.warning);

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabsRef.current[index] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activa}
                tabIndex={activa ? 0 : -1}
                className={[
                  "nav-lote-tab",
                  activa ? "is-active" : "",
                  esAdvertencia ? "is-warning" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => seleccionarTab(tab.id)}
                onKeyDown={(e) => manejarTeclado(e, index)}
              >
                {esAdvertencia && (
                  <span className="nav-lote-dot" aria-hidden="true" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}