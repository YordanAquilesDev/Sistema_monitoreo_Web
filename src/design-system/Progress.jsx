import "./Progress.css";

/**
 * Progress bar component with animated fill and threshold colors
 */
export default function Progress({
  value = 0,
  max = 100,
  min = 0,
  size = "md",
  showLabel = false,
  label,
  variant = "primary",
  animated = true,
  className = "",
  "aria-label": ariaLabel,
  "aria-valuetext": ariaValueText,
}) {
  const clampedValue = Math.max(min, Math.min(max, value));
  const percentage = max !== min ? ((clampedValue - min) / (max - min)) * 100 : 0;
  const safePercentage = Math.max(0, Math.min(100, percentage));

  const classNames = [
    "ds-progress",
    `ds-progress--${size}`,
    `ds-progress--${variant}`,
    animated ? "ds-progress--animated" : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <div
      className={classNames}
      role="progressbar"
      aria-valuenow={Math.round(clampedValue)}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={ariaValueText || `${Math.round(safePercentage)}%`}
      aria-label={ariaLabel}
    >
      <div
        className="ds-progress__track"
        style={{ "--progress-width": `${safePercentage}%` }}
      >
        <div className="ds-progress__fill" style={{ width: `${safePercentage}%` }} />
      </div>
      {(showLabel || label) && (
        <div className="ds-progress__label">
          {label || `${Math.round(safePercentage)}%`}
        </div>
      )}
    </div>
  );
}