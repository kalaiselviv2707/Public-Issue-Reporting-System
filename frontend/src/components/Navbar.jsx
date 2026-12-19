import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const isAdmin = user?.role === 'Admin';
  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <div className="brand-mark">
            <ShieldCheck size={22} />
          </div>
          <div className="brand-text">
            <span className="brand-name">Public Issue Reporting</span>
            <span className="brand-tagline">Civic Management System</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          {!isAdmin && (
            <NavLink
              to="/report-issue"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Report Complaint
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/explore"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Explore Issues
            </NavLink>
          )}
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About Us
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink
                to={dashboardPath}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {isAdmin ? 'Admin Dashboard' : 'User Dashboard'}
              </NavLink>
              {!isAdmin && (
                <NavLink
                  to="/my-issues"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  Track Complaints
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="user-pill" title="View User Profile">
                <span className="user-avatar-sm">{initials}</span>
                <span>{user?.name}</span>
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>
          {!isAdmin && (
            <NavLink to="/report-issue" className="nav-link" onClick={closeMenu}>
              Report Complaint
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/explore" className="nav-link" onClick={closeMenu}>
              Explore Issues
            </NavLink>
          )}
          <NavLink to="/about" className="nav-link" onClick={closeMenu}>
            About Us
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to={dashboardPath} className="nav-link" onClick={closeMenu}>
                {isAdmin ? 'Admin Dashboard' : 'User Dashboard'}
              </NavLink>
              {!isAdmin && (
                <NavLink to="/my-issues" className="nav-link" onClick={closeMenu}>
                  My Complaints
                </NavLink>
              )}
              <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                Profile ({user?.name})
              </NavLink>
            </>
          )}

          <div className="mobile-drawer-actions">
            {isAuthenticated ? (
              <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
