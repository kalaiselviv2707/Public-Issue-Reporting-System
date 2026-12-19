import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  Layers,
  Loader,
  Search,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyIssueById, getMyIssues, getMyNotifications } from '../services/userService';
import { extractErrorMessage } from '../services/api';
import {
  ISSUE_STATUSES,
  computeIssueStats,
  formatDate,
  formatDateTime,
} from '../utils/constants';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import IssueDetailModal from '../components/IssueDetailModal';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage() {
  const { user } = useAuth();
  const [myIssues, setMyIssues] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [issuesRes, notifRes] = await Promise.all([
        getMyIssues(),
        getMyNotifications().catch(() => []),
      ]);

      // Populate assignedTo name/email for any assigned complaint using GET /myissue/:id
      const enriched = await Promise.all(
        issuesRes.map(async (item) => {
          if (!item.assignedTo) return item;
          try {
            const detail = await getMyIssueById(item._id);
            return detail || item;
          } catch {
            return item;
          }
        })
      );

      const sortedIssues = [...enriched].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      const sortedNotifs = [...notifRes].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setMyIssues(sortedIssues);
      setNotifications(sortedNotifs);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => computeIssueStats(myIssues), [myIssues]);

  const assignedComplaints = useMemo(
    () => myIssues.filter((item) => item.assignedTo?.name),
    [myIssues]
  );

  const filteredTableIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myIssues.filter((issue) => {
      const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
      const matchesQuery =
        !q ||
        issue._id?.toLowerCase().includes(q) ||
        issue.title?.toLowerCase().includes(q) ||
        issue.location?.toLowerCase().includes(q) ||
        issue.category?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [myIssues, searchQuery, statusFilter]);

  const handleOpenIssue = async (issue) => {
    setSelectedIssue(issue);
    try {
      setDetailLoading(true);
      const fresh = await getMyIssueById(issue._id);
      if (fresh) setSelectedIssue(fresh);
    } catch {
      // Keep already-loaded issue if single fetch fails
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your citizen dashboard..." />;
  }

  return (
    <div className="fade-up">
      <div className="dashboard-hero">
        <div>
          <div className="role-pill emerald">
            <User size={13} />
            Citizen Dashboard
          </div>
          <h1>
            Welcome back, <span className="text-gradient-emerald">{user?.name || 'Citizen'}!</span>
          </h1>
          <p>
            Submit complaints, follow 5-stage tracking timelines, and monitor assigned personnel
            and status updates.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/report-issue" className="btn btn-primary">
            <FilePlus2 size={17} />
            Report New Complaint
          </Link>
          <Link to="/my-issues" className="btn btn-blue">
            My Complaints
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <AlertBanner type="error" message={error} />

      {/* Colourful Metrics */}
      <div className="stats-grid">
        <StatCard label="Total Complaints" value={stats.total} icon={Layers} tone="blue" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} tone="orange" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Loader} tone="pink" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
      </div>

      <div className="dashboard-main-grid">
        {/* Submitted Complaints Table */}
        <section className="panel-card accent-blue">
          <div className="panel-header">
            <h2>My Submitted Complaints</h2>
            <Link to="/my-issues" className="btn btn-blue btn-sm">
              Full Card View
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="search-row" style={{ marginBottom: 14 }}>
            <div className="search-input-box">
              <span className="input-icon">
                <Search size={16} />
              </span>
              <input
                type="text"
                className="form-control with-icon"
                placeholder="Search by complaint ID, title, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 155 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter complaints by status"
            >
              <option value="All">All Statuses</option>
              {ISSUE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredTableIssues.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--text-secondary)' }}>
              <p style={{ margin: '0 0 14px' }}>
                {myIssues.length === 0
                  ? "You haven't submitted any complaints yet."
                  : 'No complaints match your current search or filter.'}
              </p>
              {myIssues.length === 0 && (
                <Link to="/report-issue" className="btn btn-primary btn-sm">
                  <FilePlus2 size={15} />
                  Submit First Complaint
                </Link>
              )}
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>Category</th>
                    <th>Assigned To</th>
                    <th>Status</th>
                    <th>Track</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTableIssues.slice(0, 8).map((issue) => (
                    <tr key={issue._id}>
                      <td>
                        <span className="complaint-id-tag">#{issue._id.slice(-6)}</span>
                        <div style={{ fontWeight: 700, marginTop: 4 }}>{issue.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {issue.location} &bull; {formatDate(issue.createdAt)}
                        </div>
                      </td>
                      <td>
                        <CategoryBadge category={issue.category} />
                      </td>
                      <td>
                        {issue.assignedTo?.name ? (
                          <div>
                            <span className="assignee-chip">
                              <UserCheck size={13} />
                              {issue.assignedTo.name}
                            </span>
                            {issue.assignedTo.email && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                                {issue.assignedTo.email}
                              </div>
                            )}
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                              Updated {formatDate(issue.updatedAt)}
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={issue.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleOpenIssue(issue)}
                        >
                          <Eye size={14} />
                          Track
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Notifications & Profile Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section className="panel-card accent-pink">
            <div className="panel-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={18} style={{ color: 'var(--hot-pink)' }} />
                Notifications &amp; Assignments
              </h2>
            </div>

            {assignedComplaints.length === 0 && notifications.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                No assignment or status updates recorded yet.
              </p>
            ) : (
              <div className="activity-list">
                {assignedComplaints.slice(0, 4).map((issue) => (
                  <div key={`assign-${issue._id}`} className="activity-item pink-highlight">
                    <div>
                      <h4>Your Complaint Has Been Assigned!</h4>
                      <p>
                        Complaint #{issue._id.slice(-6)} ({issue.title}) has been assigned to{' '}
                        <strong>{issue.assignedTo.name}</strong>
                        {issue.assignedTo.email ? ` (${issue.assignedTo.email})` : ''}.
                      </p>
                      <p style={{ marginTop: 4, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        Updated {formatDateTime(issue.updatedAt)} &bull; Status: {issue.status} — You
                        can now track your complaint progress.
                      </p>
                    </div>
                    <StatusBadge status="Assigned" />
                  </div>
                ))}

                {notifications.slice(0, 5).map((item) => (
                  <div key={item._id} className="activity-item">
                    <div>
                      <h4>{item.issueId?.title || item.message || 'Status Update'}</h4>
                      <p>{formatDateTime(item.createdAt)}</p>
                    </div>
                    {item.status && <StatusBadge status={item.status} />}
                  </div>
                ))}
              </div>
            )}

            <p style={{ margin: '14px 0 0', fontSize: '0.77rem', color: 'var(--text-muted)' }}>
              Assignment names are synced from <code>GET /myissue/:id</code>. Status changes come
              from <code>GET /myNotifications</code>.
            </p>
          </section>

          <section className="panel-card accent-emerald">
            <div className="panel-header">
              <h2>Profile Summary</h2>
              <Link to="/profile" className="btn btn-secondary btn-sm">
                Manage
              </Link>
            </div>
            <div className="profile-meta-list">
              <div className="profile-meta-item">
                <div className="profile-meta-label">Name</div>
                <div className="profile-meta-value">{user?.name}</div>
              </div>
              <div className="profile-meta-item">
                <div className="profile-meta-label">Phone</div>
                <div className="profile-meta-value">{user?.phonenumber}</div>
              </div>
              <div className="profile-meta-item" style={{ gridColumn: '1 / -1' }}>
                <div className="profile-meta-label">Email</div>
                <div className="profile-meta-value">{user?.email}</div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <IssueDetailModal
        issue={selectedIssue}
        loading={detailLoading}
        onClose={() => setSelectedIssue(null)}
      />
    </div>
  );
}
