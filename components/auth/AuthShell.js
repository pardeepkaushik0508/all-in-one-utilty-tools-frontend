import Link from 'next/link';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <div className="auth-shell-bg" aria-hidden>
        <div className="auth-shell-orb auth-shell-orb--1" />
        <div className="auth-shell-orb auth-shell-orb--2" />
      </div>
      <div className="auth-shell-wrap">
        <div className="auth-shell-brand">
          <Link href="/" className="auth-brand-link">
            <span className="auth-brand-icon" aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="auth-brand-text">Utility<span className="gradient-text">Tools</span></span>
          </Link>
        </div>
        <div className="auth-card card">
          <h1 className="auth-card-title">{title}</h1>
          {subtitle && <p className="auth-card-subtitle">{subtitle}</p>}
          {children}
        </div>
        {footer && <div className="auth-shell-footer">{footer}</div>}
      </div>
    </div>
  );
}
