import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const NavIcon = ({ name }) => {
  const icons = {
    leaf: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>,
    home: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    flag: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>,
    plus: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>,
    trophy: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>,
    shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    user: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    logout: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
    menu: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>,
    x: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>,
  };
  return icons[name] || null;
};

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  useEffect(() => {
    const handleClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: 'home' },
    ...(user ? [
      { to: '/reports', label: 'Reports', icon: 'flag' },
      { to: '/submit', label: 'Report Issue', icon: 'plus', highlight: true },
      { to: '/leaderboard', label: 'Leaderboard', icon: 'trophy' },
      ...(isAdmin ? [{ to: '/admin', label: 'Dashboard', icon: 'shield' }] : []),
    ] : []),
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon"><NavIcon name="leaf" /></div>
          <div className="navbar-logo-text">
            <span className="navbar-logo-main">Smartreporter</span>
            <span className="navbar-logo-sub">Clean India</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="navbar-links hide-mobile">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`navbar-link ${isActive(link.to) ? 'active' : ''} ${link.highlight ? 'highlight' : ''}`}
            >
              <NavIcon name={link.icon} />
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="navbar-right">
          {user ? (
            <div className="navbar-user" ref={dropRef}>
              <button className="navbar-avatar-btn" onClick={() => setDropOpen(!dropOpen)}>
                <div className="navbar-avatar">
                  {user.first_name?.[0] || user.username?.[0] || 'U'}
                </div>
                <div className="navbar-user-info hide-mobile">
                  <span className="navbar-user-name">{user.first_name || user.username}</span>
                  <span className="navbar-user-points">🌿 {user.eco_points} pts</span>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropOpen && (
                <div className="navbar-dropdown fade-in">
                  <div className="navbar-dropdown-header">
                    <div className="dropdown-avatar">{user.first_name?.[0] || user.username?.[0]}</div>
                    <div>
                      <div className="dropdown-name">{user.first_name} {user.last_name}</div>
                      <div className="dropdown-email">{user.email}</div>
                      <span className={`badge ${user.role === 'admin' ? 'badge-red' : 'badge-green'}`} style={{ marginTop: '4px' }}>
                        {user.role}
                      </span>
                    </div>
                  </div>
                  <div className="navbar-dropdown-divider" />
                  <Link to="/profile" className="navbar-dropdown-item" onClick={() => setDropOpen(false)}>
                    <NavIcon name="user" /> My Profile
                  </Link>
                  <Link to="/reports?my_reports=true" className="navbar-dropdown-item" onClick={() => setDropOpen(false)}>
                    <NavIcon name="flag" /> My Reports
                  </Link>
                  <div className="navbar-dropdown-divider" />
                  <button className="navbar-dropdown-item danger" onClick={handleLogout}>
                    <NavIcon name="logout" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth hide-mobile">
              <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button className="navbar-mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
            <NavIcon name={menuOpen ? 'x' : 'menu'} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="navbar-mobile-menu fade-in">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`navbar-mobile-link ${isActive(link.to) ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <NavIcon name={link.icon} />
              {link.label}
            </Link>
          ))}
          <div className="navbar-mobile-divider" />
          {user ? (
            <>
              <Link to="/profile" className="navbar-mobile-link" onClick={() => setMenuOpen(false)}>
                <NavIcon name="user" /> Profile
              </Link>
              <button className="navbar-mobile-link danger" onClick={handleLogout}>
                <NavIcon name="logout" /> Sign Out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', padding: '0.5rem 0' }}>
              <Link to="/login" className="btn btn-secondary w-full" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary w-full" onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
