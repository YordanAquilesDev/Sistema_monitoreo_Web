import "./Button.css";

/**
 * Button component with multiple variants, sizes, and states
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  onClick,
  className = "",
  "aria-label": ariaLabel,
  ...props
}) {
  const classNames = [
    "ds-btn",
    `ds-btn--${variant}`,
    `ds-btn--${size}`,
    fullWidth ? "ds-btn--full-width" : "",
    disabled || loading ? "ds-btn--disabled" : "",
    className,
  ].filter(Boolean).join(" ");

  const handleClick = (e) => {
    if (disabled || loading) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };

  return (
    <button
      type={type}
      className={classNames}
      disabled={disabled || loading}
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading && <span className="ds-btn__spinner" aria-hidden="true" />}
      {!loading && leftIcon && <span className="ds-btn__icon ds-btn__icon--left" aria-hidden="true">{leftIcon}</span>}
      <span className="ds-btn__text">{children}</span>
      {!loading && rightIcon && <span className="ds-btn__icon ds-btn__icon--right" aria-hidden="true">{rightIcon}</span>}
    </button>
  );
}