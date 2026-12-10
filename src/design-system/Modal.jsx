import { useEffect, useRef } from "react";
import "./Modal.css";

/**
 * Modal component with overlay, header, body, and footer
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  closeOnOverlayClick = true,
  closeOnEscape = true,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  className = "",
}) {
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;
    document.body.style.overflow = "hidden";

    // Auto focus the first focusable element
    const timer = setTimeout(() => {
      const firstFocusable = modalRef.current?.querySelector(
        "button, input, textarea, select, [tabindex]:not([tabindex='-1'])"
      );
      firstFocusable?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (closeOnEscape && e.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose, closeOnEscape]);

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose?.();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="ds-modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy || "ds-modal-title"}
      aria-describedby={describedBy}
    >
      <div
        ref={modalRef}
        className={`ds-modal ds-modal--${size} ${className}`}
        role="document"
      >
        {(title || subtitle) && (
          <header className="ds-modal__header">
            <div>
              {title && (
                <h2 id={labelledBy || "ds-modal-title"} className="ds-modal__title">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p id={describedBy} className="ds-modal__subtitle">
                  {subtitle}
                </p>
              )}
            </div>
            {onClose && (
              <button
                type="button"
                className="ds-modal__close"
                onClick={onClose}
                aria-label="Cerrar modal"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </header>
        )}

        <div className="ds-modal__body">{children}</div>

        {footer && <footer className="ds-modal__footer">{footer}</footer>}
      </div>
    </div>
  );
}