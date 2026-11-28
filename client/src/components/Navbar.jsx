import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);   // user dropdown
  const [open, setOpen] = useState(false);   // mobile menu

  const writer = user && ['author', 'admin'].includes(user.role);
  const close = () => { setMenu(false); setOpen(false); };
  const handleLogout = async () => { close(); await logout(); navigate('/'); };

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand" onClick={close}><span className="logo-mark">✍️</span><span className="brand-text">BlogSphere</span></Link>

        <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Explore</NavLink>
          {user && <NavLink to="/feed" onClick={close}>My Feed</NavLink>}
          {writer && <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
        </div>

        <div className="nav-actions">
          {writer && <Link to="/posts/new" className="btn btn-sm" onClick={close}>✏️ Write</Link>}
          <button className="icon-btn" onClick={toggle} title="Toggle theme">{theme === 'dark' ? '☀️' : '🌙'}</button>

          {user ? (
            <>
              <Link to="/notifications" className="icon-btn bell" onClick={close} title="Notifications">
                🔔{unread > 0 && <span className="badge">{unread}</span>}
              </Link>
              <div className="user-menu">
                <button className="avatar-btn" onClick={() => setMenu(!menu)}><Avatar name={user.name} size={34} /></button>
                {menu && (
                  <>
                    <div className="overlay" onClick={close} />
                    <div className="dropdown">
                      <div className="dropdown-head">
                        <b>{user.name}</b>
                        <small>{user.email}</small>
                        <span className={`role role-${user.role}`}>{user.role}</span>
                      </div>
                      <Link to={`/users/${user.id}`} onClick={close}>👤 My profile</Link>
                      <Link to="/bookmarks" onClick={close}>🔖 Saved posts</Link>
                      <Link to="/settings" onClick={close}>⚙️ Settings</Link>
                      <button onClick={handleLogout}>🚪 Logout</button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" onClick={close}>Login</Link>
              <Link to="/register" className="btn btn-sm" onClick={close}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
