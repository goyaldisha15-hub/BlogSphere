import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';
import Icon from './Icon';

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
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="logo-mark"><Icon name="pen" size={14} /></span>BlogSphere
        </Link>

        <button className="icon-btn hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
          <Icon name={open ? 'x' : 'menu'} />
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Explore</NavLink>
          {user && <NavLink to="/feed" onClick={close}>Feed</NavLink>}
          {writer && <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
        </nav>

        <div className="nav-actions">
          {writer && <Link to="/posts/new" className="btn btn-sm" onClick={close}><Icon name="plus" size={15} /> Write</Link>}
          <button className="icon-btn" onClick={toggle} title="Toggle theme" aria-label="Toggle theme">
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>

          {user ? (
            <>
              <Link to="/notifications" className="icon-btn bell" onClick={close} title="Notifications">
                <Icon name="bell" />{unread > 0 && <span className="badge">{unread}</span>}
              </Link>
              <div className="user-menu">
                <button className="avatar-btn" onClick={() => setMenu(!menu)}><Avatar name={user.name} size={32} /></button>
                {menu && (
                  <>
                    <div className="overlay" onClick={close} />
                    <div className="dropdown">
                      <div className="dropdown-head">
                        <b>{user.name}</b>
                        <small>{user.email}</small>
                        <span className="role">{user.role}</span>
                      </div>
                      <Link to={`/users/${user.id}`} onClick={close}><Icon name="user" size={16} /> Profile</Link>
                      <Link to="/bookmarks" onClick={close}><Icon name="bookmark" size={16} /> Saved posts</Link>
                      <Link to="/settings" onClick={close}><Icon name="sliders" size={16} /> Settings</Link>
                      <button onClick={handleLogout}><Icon name="logout" size={16} /> Log out</button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" onClick={close}>Log in</Link>
              <Link to="/register" className="btn btn-sm" onClick={close}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
