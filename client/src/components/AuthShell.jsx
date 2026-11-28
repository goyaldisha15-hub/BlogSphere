import { Link } from 'react-router-dom';
import Icon from './Icon';

// Split layout shared by Login and Register
export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <div className="auth-split">
      <aside className="auth-side">
        <Link to="/" className="brand"><span className="logo-mark"><Icon name="pen" size={14} /></span>BlogSphere</Link>
        <div>
          <h2>Write. Share.<br />Connect.</h2>
          <ul className="perks">
            <li><Icon name="check" size={16} /> Publish posts with tags and cover images</li>
            <li><Icon name="check" size={16} /> Live alerts for likes and comments</li>
            <li><Icon name="check" size={16} /> Save stories to read later</li>
            <li><Icon name="check" size={16} /> Follow authors and get a personal feed</li>
          </ul>
        </div>
        <small className="muted">A quiet place for good writing.</small>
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
