import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useState } from 'react';
import ThemeToggle from '../components/ThemeToggle.jsx';

export default function SharedLayout() {
  const { role, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/', { replace: true });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <NavLink className="brand" to="/issues" aria-label="Campus Fix home" onClick={closeMenu}>
            <svg className="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="30" height="30" rx="10" fill="url(#brand-gradient)" />
              <path d="M21.5 10.5A8 8 0 1 0 22 21l-4.3-4.3H13v-4h4.7l3.8-2.2Z" fill="white" />
              <defs><linearGradient id="brand-gradient" x1="2" y1="2" x2="30" y2="30"><stop stopColor="#4361ee" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
            </svg>
            <span>Campus Fix</span>
          </NavLink>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <nav id="primary-navigation" className={menuOpen ? 'navigation-menu is-open' : 'navigation-menu'} aria-label="Main navigation">
            {role === 'admin' ? (
              <>
                <NavLink to="/admin" onClick={closeMenu}>Dashboard</NavLink>
                <NavLink to="/issues" onClick={closeMenu}>All Issues</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/issues" end onClick={closeMenu}>All Issues</NavLink>
                <NavLink to="/report" onClick={closeMenu}>Report Issue</NavLink>
                <span className="navbar-user">{user?.name}</span>
              </>
            )}
            <ThemeToggle />
            <button className="secondary" onClick={handleLogout}>Log out</button>
          </nav>
        </div>
      </header>
      <main className="container page-content">
        <Outlet />
      </main>
    </>
  );
}
