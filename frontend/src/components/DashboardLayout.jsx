import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  Home,
  Layers,
  LayoutDashboard,
  Loader,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ title, children }) {
  const { user, isAdmin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setSidebarOpen(false);
    navigate('/');
  };

  const closeSidebar = () => setSidebarOpen(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  const params = new URLSearchParams(location.search);
  const adminTab = params.get('tab') || 'issues';
  const adminFilter = params.get('filter') || 'All';

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Workspace Sidebar">
        <div className="sidebar-top">
          <div className="sidebar-header">
            <Link to="/" className="brand-link" onClick={closeSidebar}>
              <div className="brand-mark">
                <ShieldCheck size={20} />
              </div>
              <div className="brand-text">
                <span className="brand-name">Issue Reporting</span>
                <span className="brand-tagline">
                  {isAdmin ? 'Admin Control' : 'Citizen Portal'}
                </span>
              </div>
            </Link>

            <button
              type="button"
              className="sidebar-close-btn"
              aria-label="Close sidebar"
              onClick={closeSidebar}
            >
              <X size={18} />
            </button>
          </div>

          <div>
            <div className="sidebar-section-label">
              {isAdmin ? 'Admin Operations' : 'Citizen Workspace'}
            </div>
            <nav className="sidebar-nav">
              {isAdmin ? (
                <>
                  <Link
                    to="/admin?tab=issues&filter=All"
                    className={`sidebar-link ${
                      location.pathname === '/admin' &&
                      adminTab === 'issues' &&
                      adminFilter === 'All'
                        ? 'active'
                        : ''
                    }`}
                    onClick={closeSidebar}
                  >
                    <Layers size={18} />
                    All Complaints
                  </Link>
                  <Link
                    to="/admin?tab=issues&filter=In%20Progress"
                    className={`sidebar-link ${
                      location.pathname === '/admin' &&
                      adminTab === 'issues' &&
                      adminFilter === 'In Progress'
                        ? 'active'
                        : ''
                    }`}
                    onClick={closeSidebar}
                  >
                    <Loader size={18} />
                    In Progress
                  </Link>
                  <Link
                    to="/admin?tab=issues&filter=Resolved"
                    className={`sidebar-link ${
                      location.pathname === '/admin' &&
                      adminTab === 'issues' &&
                      adminFilter === 'Resolved'
                        ? 'active'
                        : ''
                    }`}
                    onClick={closeSidebar}
                  >
                    <CheckCircle2 size={18} />
                    Completed / Resolved
                  </Link>
                  <Link
                    to="/admin?tab=users"
                    className={`sidebar-link ${
                      location.pathname === '/admin' && adminTab === 'users' ? 'active' : ''
                    }`}
                    onClick={closeSidebar}
                  >
                    <Users size={18} />
                    Available Persons
                  </Link>
                </>
              ) : (
                <>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={closeSidebar}
                  >
                    <LayoutDashboard size={18} />
                    User Dashboard
                  </NavLink>
                  <NavLink
                    to="/report-issue"
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={closeSidebar}
                  >
                    <FilePlus2 size={18} />
                    Report Complaint
                  </NavLink>
                  <NavLink
                    to="/my-issues"
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={closeSidebar}
                  >
                    <ClipboardList size={18} />
                    My Complaints
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          <div>
            <div className="sidebar-section-label">Account</div>
            <nav className="sidebar-nav">
              <NavLink
                to="/profile"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={closeSidebar}
              >
                <User size={18} />
                Profile
              </NavLink>
              <Link to="/" className="sidebar-link" onClick={closeSidebar}>
                <Home size={18} />
                Public Landing
              </Link>
            </nav>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <span className="user-avatar-sm">{initials}</span>
            <div className="sidebar-user-meta">
              <strong>{user?.name || 'Citizen'}</strong>
              <span>{isAdmin ? 'Admin Role' : 'User Role'}</span>
            </div>
          </div>

          <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="sidebar-toggle-btn"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={19} />
            </button>
            <h2 className="topbar-title">{title}</h2>
          </div>

          <div className="topbar-actions">
            {isAdmin ? (
              <Link to="/admin?tab=issues" className="btn btn-pink btn-sm">
                <Shield size={15} />
                Admin Console
              </Link>
            ) : (
              <Link to="/report-issue" className="btn btn-primary btn-sm">
                <FilePlus2 size={15} />
                Report Complaint
              </Link>
            )}
            <Link to="/profile" className="user-pill">
              <span className="user-avatar-sm">{initials}</span>
              <span>{user?.name}</span>
            </Link>
          </div>
        </header>

        <main key={user?._id || 'session'} className="app-content">
          {children}
        </main>
      </div>
    </div>
  );
}
