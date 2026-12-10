import { useEffect, useRef, useState } from "react";
import "./Toast.css";

/**
 * Toast notification component with auto-dismiss
 */
export default function Toast({
  message,
  type = "info",
  duration = 3200,
  onClose,
  visible,
  "aria-live": ariaLive = "polite",
}) {
  const timerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(visible ?? Boolean(message));

  useEffect(() => {
    setIsVisible(visible ?? Boolean(message));
  }, [visible, message]);

  useEffect(() => {
    if (!isVisible || !message) return;

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, duration);

    return () => clearTimeout(timerRef.current);
  }, [isVisible, message, duration, onClose]);

  const icons = {
    success: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    error: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
      </svg>
    ),
    warning: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    info: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  };

  return (
    <div className={`ds-toast-container ${isVisible && message ? "is-visible" : ""}`}>
      <div
        className={`ds-toast ds-toast--${type}`}
        role="status"
        aria-live={ariaLive}
        aria-atomic="true"
      >
        <span className="ds-toast__icon" aria-hidden="true">{icons[type]}</span>
        <span className="ds-toast__message">{message}</span>
        {onClose && (
          <button
            type="button"
            className="ds-toast__close"
            onClick={onClose}
            aria-label="Cerrar notificación"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
        <span className="ds-toast__progress" style={{ animationDuration: `${duration}ms` }} />
      </div>
    </div>
  );
}