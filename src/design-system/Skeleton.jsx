import "./Skeleton.css";

/**
 * Skeleton loading placeholder
 */
export default function Skeleton({
  width = "100%",
  height = "16px",
  variant = "text",
  borderRadius,
  className = "",
  style,
}) {
  const classNames = [
    "ds-skeleton",
    `ds-skeleton--${variant}`,
    className,
  ].filter(Boolean).join(" ");

  const radiusMap = {
    text: "var(--ds-radius-sm)",
    circle: "50%",
    rect: borderRadius || "var(--ds-radius-md)",
  };

  return (
    <div
      className={classNames}
      style={{
        width,
        height,
        borderRadius: radiusMap[variant] || radiusMap.rect,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

/**
 * Convenience: a stack of skeleton lines
 */
export function SkeletonLines({ lines = 3, gap = "var(--ds-space-2)" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="12px"
          width={i === lines - 1 ? "60%" : "100%"}
        />
      ))}
    </div>
  );
}