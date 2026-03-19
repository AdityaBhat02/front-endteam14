import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const handleHashLink = (e, hash) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  const getRoleDashboardLink = () => {
    if (!user) return null;
    switch (user.role) {
      case 'CUSTOMER':
        return { text: 'My Plots', path: '/dashboard' };
      case 'BUILDER':
        return { text: 'My Projects', path: '/builder-dashboard' };
      case 'ADMIN':
        return { text: 'Analytics', path: '/analytics-dashboard' };
      default:
        return null;
    }
  };

  const dashboardLink = getRoleDashboardLink();

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">S</div>
          <div className="brand-full">
            <span className="brand-name gradient-text">SPIP</span>
            <span className="brand-sub">Smart Plot Investment</span>
          </div>
        </Link>

        <div
          className={`navbar-toggle ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={isActive('/')}>Home</Link>
          {!isAuthenticated && (
            <>
              <a href="/#features" onClick={(e) => handleHashLink(e, '#features')}>Features</a>
              <a href="/#how-it-works" onClick={(e) => handleHashLink(e, '#how-it-works')}>How It Works</a>
            </>
          )}
          
          {isAuthenticated && dashboardLink && (
            <Link to={dashboardLink.path} className={isActive(dashboardLink.path)}>
              {dashboardLink.text}
            </Link>
          )}

          {isAuthenticated ? (
            <div className="user-menu-container">
              <button
                className="user-menu-toggle"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <span className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user?.name}</span>
                <span className="dropdown-arrow">▼</span>
              </button>

              {showUserMenu && (
                <div className="user-dropdown-menu">
                  <div className="user-menu-header">
                    <div className="user-avatar-large">{user?.name?.charAt(0).toUpperCase()}</div>
                    <div className="user-info">
                      <div className="user-name-full">{user?.name}</div>
                      <div className="user-email">{user?.email}</div>
                      <div className="user-role-badge">{user?.role}</div>
                    </div>
                  </div>
                  <div className="user-menu-divider"></div>
                  <Link className="user-menu-item" to="/settings" onClick={() => setShowUserMenu(false)}>
                    ⚙️ Settings
                  </Link>
                  <Link className="user-menu-item" to="/profile" onClick={() => setShowUserMenu(false)}>
                    📋 Profile
                  </Link>
                  <Link className="user-menu-item" to="/support" onClick={() => setShowUserMenu(false)}>
                    💬 Support
                  </Link>
                  <div className="user-menu-divider"></div>
                  <button
                    className="user-menu-item logout"
                    onClick={handleLogout}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className={isActive('/login')}>Login</Link>
              <Link to="/signup" className={`navbar-cta ${isActive('/signup')}`}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
