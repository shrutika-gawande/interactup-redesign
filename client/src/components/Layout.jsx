import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS, WA_DIRECT } from '../data/communityData';
import { useApp } from '../context/AppContext';

export function useCollabModal() {
  const { openModal } = useApp();
  return () =>
    openModal(
      <>
        <h3>🤝 Collaborate with InteractUp</h3>
        <p className="mu sm" style={{ margin: '8px 0 14px' }}>
          Choose how your college or organisation would like to partner (6,000+ members, 45+ campuses):
        </p>
        <div className="card" style={{ marginBottom: 10 }}>
          <b>🏛️ College collaboration / campus chapter</b>
          <p className="mu sm">Immersion programs, speaking and casing cohorts, launch InteractUp on campus.</p>
        </div>
        <div className="card" style={{ marginBottom: 10 }}>
          <b>💼 Pan-India live projects &amp; field audits</b>
          <p className="mu sm">Mystery, fixed asset and stock audits plus field research.</p>
        </div>
        <div className="card" style={{ marginBottom: 14 }}>
          <b>🏆 Branded competition &amp; youth awareness</b>
          <p className="mu sm">Flagship competitions and campus branding across India.</p>
        </div>
        <a className="btn" href={WA_DIRECT} target="_blank" rel="noreferrer">
          Chat on WhatsApp →
        </a>
      </>
    );
}

export default function Layout() {
  const { theme, toggleTheme, toastMsg, toastOpen, modalContent, closeModal, user, isAdmin } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header>
        <div className="wf">
          <div className="top">
            <button
              className="ib menu-btn"
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="primary-nav"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
            <Link className="logo" to="/">
              Interact<i>Up</i>
            </Link>
            <span className="sp" />
            <button className="ib" type="button" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button className="ib" type="button" onClick={() => navigate('/portal')}>
              {isAdmin ? '🛡️ Admin Console' : user ? `🧑‍🎓 ${user.name.split(' ')[0]}` : '🔐 Team Login'}
            </button>
          </div>
          <nav id="primary-nav" className={`lk ${menuOpen ? 'open' : ''}`} aria-label="Primary">
            {NAV_ITEMS.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => (isActive ? 'on' : '')}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="w">
        <div className="pg" key={pathname}>
          <Outlet />
        </div>
      </main>

      <footer>
        <div className="wf footer-in">
          <div>
            <b>InteractUp</b> · A global community of student builders and creative minds.
          </div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/booth">Speak Booth</Link>
            <Link to="/circles">Circle Matches</Link>
            <Link to="/committee">Core Committee</Link>
            <a href={WA_DIRECT} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href="https://www.linkedin.com/company/interactup/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://www.instagram.com/interactup/" target="_blank" rel="noreferrer">Instagram</a>
          </div>
          <div>© 2026 InteractUp Community · MERN Stack Platform</div>
        </div>
      </footer>

      <div
        id="md"
        className={modalContent ? 'on' : ''}
        onClick={(e) => {
          if (e.target.id === 'md') closeModal();
        }}
      >
        <div id="mb">
          <button className="x" type="button" onClick={closeModal} aria-label="Close">
            ×
          </button>
          {modalContent}
        </div>
      </div>

      <div id="toast" className={toastOpen ? 'on' : ''}>
        {toastMsg}
      </div>
    </>
  );
}
