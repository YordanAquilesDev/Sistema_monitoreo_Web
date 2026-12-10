import "./Card.css";

/**
 * Card component with multiple variants and flexible structure
 */
export default function Card({ children, variant = "default", elevation = 1, borderRadius = "md", className = "", ...props }) {
  const borderRadiusMap = {
    sm: "var(--ds-radius-sm)",
    md: "var(--ds-radius-md)",
    lg: "var(--ds-radius-lg)",
    xl: "var(--ds-radius-xl)",
    full: "var(--ds-radius-full)",
  };

  const elevationMap = {
    0: "var(--ds-shadow-xs)",
    1: "var(--ds-shadow-sm)",
    2: "var(--ds-shadow-md)",
    3: "var(--ds-shadow-lg)",
    4: "var(--ds-shadow-xl)",
  };

  const classNames = [
    "ds-card",
    `ds-card--${variant}`,
    `ds-border--radius-${borderRadius}`,
    elevationMap[elevation] ? `ds-shadow--${elevation}` : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <div className={classNames} role="region" aria-roledescription="card" {...props}>
      {children}
    </div>
  );
}