import { useEffect, useState } from "react";
import "./Header.css";

const ENLACES = [
  {
    id: "home",
    label: "Inicio",
    icono: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5.5 9.5V21h13V9.5" />
        <path d="M10 21v-6h4v6" />
      </>
    ),
  },
  {
    id: "galpones",
    label: "Galpones",
    icono: (
      <>
        <path d="M3 21V9.5L12 3l9 6.5V21" />
        <path d="M3 21h18" />
        <path d="M9.5 21v-6h5v6" />
        <path d="M8 11h8" />
      </>
    ),
  },
  {
    id: "lotes",
    label: "Lotes",
    icono: (
      <>
        <path d="M3 6.5 9 3l6 3.5L21 3v14.5L15 21l-6-3.5L3 21z" />
        <path d="M9 3v14.5" />
        <path d="M15 6.5V21" />
      </>
    ),
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icono: (
      <>
        <rect x="3" y="3" width="7.5" height="8" rx="1.5" />
        <rect x="13.5" y="3" width="7.5" height="5" rx="1.5" />
        <rect x="13.5" y="11" width="7.5" height="10" rx="1.5" />
        <rect x="3" y="14" width="7.5" height="7" rx="1.5" />
      </>
    ),
  },
];

function Header({ seccionActiva = "home", onNavegar }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Cierra el menú al cambiar de sección
  useEffect(() => {
    setMenuAbierto(false);
  }, [seccionActiva]);

  // Bloquea el scroll del body y cierra con ESC cuando el menú está abierto
  useEffect(() => {
    if (!menuAbierto) return;

    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const alPresionarTecla = (e) => {
      if (e.key === "Escape") setMenuAbierto(false);
    };
    window.addEventListener("keydown", alPresionarTecla);

    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", alPresionarTecla);
    };
  }, [menuAbierto]);

  const manejarClick = (e, idDestino) => {
    e.preventDefault();
    if (typeof onNavegar === "function") onNavegar(idDestino);
    setMenuAbierto(false);
  };

  return (
    <header className="header">
      <div className="header__inner">
        {/* Logo */}
        <a
          className="logo"
          href="#home"
          onClick={(e) => manejarClick(e, "home")}
          aria-label="Ir al inicio"
        >
          <span className="logo__icon">
            <img
              src="/garacunca.jpg"
              alt="Pollo Garacunca"
              className="logo__img"
            />
          </span>
          <span className="logo__text">
            GARACUNCA
            <small>gestion</small>
          </span>
        </a>

        {/* Botón hamburguesa (solo móvil) */}
        <button
          type="button"
          className={`header__toggle ${menuAbierto ? "is-open" : ""}`}
          onClick={() => setMenuAbierto((v) => !v)}
          aria-expanded={menuAbierto}
          aria-controls="nav-principal"
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
        >
          <span />
          <span />
          <span />
        </button>

        {/* Navegación */}
        <nav
          id="nav-principal"
          className={`nav ${menuAbierto ? "nav--open" : ""}`}
          aria-label="Navegación principal"
        >
          {ENLACES.map((item) => {
            const activo = seccionActiva === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav__link ${activo ? "active" : ""}`}
                aria-current={activo ? "page" : undefined}
                onClick={(e) => manejarClick(e, item.id)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {item.icono}
                </svg>
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default Header;