import "./Badge.css";

/**
 * Badge component for status indicators, labels, and counts
 */
export default function Badge({
  children,
  variant = "default",
  size = "md",
  dot = false,
  className = "",
}) {
  const classNames = [
    "ds-badge",
    `ds-badge--${variant}`,
    `ds-badge--${size}`,
    className,
  ].filter(Boolean).join(" ");

  return (
    <span className={classNames}>
      {dot && <span className="ds-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}