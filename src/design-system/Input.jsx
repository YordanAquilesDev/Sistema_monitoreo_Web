import "./Input.css";

/**
 * Input component with label, error, and help text support
 */
export default function Input({
  id,
  name,
  type = "text",
  label,
  placeholder,
  value,
  onChange,
  error,
  helpText,
  required = false,
  disabled = false,
  autoFocus = false,
  className = "",
  ...props
}) {
  const inputId = id || name;
  const hasError = Boolean(error);
  const errorId = hasError ? `${inputId}-error` : undefined;
  const helpId = helpText ? `${inputId}-help` : undefined;

  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`ds-input-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="ds-input-label">
          {label}
          {required && <span className="ds-input-label__required" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="ds-input-wrap">
        <input
          id={inputId}
          name={name}
          type={type}
          className={`ds-input ${hasError ? "ds-input--error" : ""}`}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          autoFocus={autoFocus}
          aria-required={required}
          aria-invalid={hasError}
          aria-describedby={describedBy}
          {...props}
        />
      </div>

      {hasError && (
        <p id={errorId} className="ds-input-error" role="alert">
          {error}
        </p>
      )}

      {helpText && !hasError && (
        <p id={helpId} className="ds-input-help">
          {helpText}
        </p>
      )}
    </div>
  );
}