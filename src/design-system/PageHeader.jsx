import "./PageHeader.css";

/**
 * Page header with eyebrow, title, subtitle, and actions
 */
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
  className = "",
}) {
  const classNames = ["ds-page-header", className].filter(Boolean).join(" ");

  return (
    <header className={classNames}>
      <div className="ds-page-header__main">
        {eyebrow && <span className="ds-page-header__eyebrow">{eyebrow}</span>}
        <h1 className="ds-page-header__title">{title}</h1>
        {subtitle && <p className="ds-page-header__subtitle">{subtitle}</p>}
      </div>

      {actions && (
        <div className="ds-page-header__actions">{actions}</div>
      )}

      {children}
    </header>
  );
}