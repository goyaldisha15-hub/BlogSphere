import { Link } from 'react-router-dom';

// Split-screen layout shared by Login and Register
export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <div className="auth-split">
      <aside className="auth-side">
        <div className="blob b1" /><div className="blob b2" />
        <Link to="/" className="auth-logo">✍️ BlogSphere</Link>
        <div className="auth-pitch">
          <h2>Write. Share. Connect.</h2>
          <ul className="perks">
            <li><span>✍️</span> Publish posts with tags &amp; cover images</li>
            <li><span>🔔</span> Live alerts for likes and comments</li>
            <li><span>🔖</span> Save stories to read later</li>
            <li><span>🌙</span> Light &amp; dark reading modes</li>
          </ul>
        </div>
        <small>Join a community of curious writers and readers.</small>
      </aside>

      <section className="auth-main">
        <div className="auth-form">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="muted center-text">{footer}</p>
        </div>
      </section>
    </div>
  );
}
