import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  Layers,
  Loader,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllIssues } from '../services/issueService';
import { extractErrorMessage } from '../services/api';
import { ISSUE_STATUSES, computeIssueStats, formatDate } from '../utils/constants';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import CategoryBadge from '../components/CategoryBadge';
import IssueCard from '../components/IssueCard';
import IssueDetailModal from '../components/IssueDetailModal';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AssignedIssuesPage() {
  const { user } = useAuth();
  const [assignedIssues, setAssignedIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedIssue, setSelectedIssue] = useState(null);

  const loadAssigned = useCallback(async () => {
    if (!user?._id) return;
    try {
      setLoading(true);
      setError('');
      const all = await getAllIssues();
      const mine = all
        .filter((item) => String(item.assignedTo?._id || item.assignedTo) === String(user._id))
        .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
      setAssignedIssues(mine);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load assigned complaints.'));
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadAssigned();
  }, [loadAssigned]);

  const stats = useMemo(() => computeIssueStats(assignedIssues), [assignedIssues]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignedIssues.filter((issue) => {
      const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
      const matchesQuery =
        !q ||
        issue._id?.toLowerCase().includes(q) ||
        issue.title?.toLowerCase().includes(q) ||
        issue.location?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [assignedIssues, searchQuery, statusFilter]);

  if (loading) {
    return <LoadingSpinner label="Loading complaints assigned to you..." />;
  }

  return (
    <div className="fade-up">
      <div className="dashboard-hero staff-theme">
        <div>
          <div className="role-pill blue">
            <Briefcase size={13} />
            Assigned Person / Staff Workspace
          </div>
          <h1>
            Assigned <span className="text-gradient-blue">Complaints</span>
          </h1>
          <p>
            Inspect complaints assigned to <strong>{user?.name}</strong> by an administrator,
            including full location details, timelines, and current status.
          </p>
        </div>
      </div>

      <AlertBanner
        type="info"
        message={
          <span>
            <strong>Backend Role &amp; Permission Note:</strong> The existing backend supports only{' '}
            <code>user</code> and <code>Admin</code> roles (no dedicated <code>Staff</code> role),
            and restricts status updates (<code>PUT /updateIssueStatus/:id</code>) and complaint
            owner lookup to <code>Admin</code> accounts. Assigned complaints are displayed here from{' '}
            <code>GET /issue</code> where <code>assignedTo</code> matches your user ID.
          </span>
        }
      />

      <AlertBanner type="error" message={error} />

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard label="Assigned To Me" value={stats.total} icon={Layers} tone="blue" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} tone="orange" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Loader} tone="pink" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
      </div>

      {assignedIssues.length > 0 && (
        <section className="panel-card accent-pink" style={{ marginBottom: 24 }}>
          <div className="panel-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} style={{ color: 'var(--hot-pink)' }} />
              Assignment Notifications
            </h2>
            <span className="status-badge assigned">{assignedIssues.length} Assigned</span>
          </div>
          <div className="activity-list">
            {assignedIssues.slice(0, 4).map((issue) => (
              <div key={`notif-${issue._id}`} className="activity-item pink-highlight">
                <div>
                  <h4>New Complaint Assigned!</h4>
                  <p>
                    Complaint ID: <strong>#{issue._id.slice(-6)}</strong> &bull; Title:{' '}
                    <strong>{issue.title}</strong>
                  </p>
                  <p style={{ marginTop: 3 }}>
                    An administrator has assigned this complaint to you. (Updated{' '}
                    {formatDate(issue.updatedAt)})
                  </p>
                </div>
                <StatusBadge status={issue.status} />
              </div>
            ))}
          </div>
          <p style={{ margin: '12px 0 0', fontSize: '0.77rem', color: 'var(--text-muted)' }}>
            Synced from backend <code>GET /issue</code> (<code>assignedTo</code> match). Note:
            <code>GET /myNotifications</code> in the backend is shadowed by status-history
            queries for reported complaints and does not return the separate{' '}
            <code>Notification</code> collection.
          </p>
        </section>
      )}

      <div className="explore-toolbar">
        <div className="search-row" style={{ marginBottom: 0 }}>
          <div className="search-input-box">
            <span className="input-icon">
              <Search size={16} />
            </span>
            <input
              type="text"
              className="form-control with-icon"
              placeholder="Search assigned complaints by ID, title, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 155 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter assigned complaints by status"
          >
            <option value="All">All Statuses</option>
            {ISSUE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredIssues.length === 0 ? (
        <EmptyState
          icon={Info}
          title={
            assignedIssues.length === 0
              ? 'No complaints assigned to you yet'
              : 'No assigned complaints match this filter'
          }
          description={
            assignedIssues.length === 0
              ? 'When an administrator assigns a complaint to your account, it will appear here with full location and tracking details.'
              : 'Adjust your search query or status filter above.'
          }
        />
      ) : (
        <>
          <div className="panel-card accent-blue" style={{ marginBottom: 24 }}>
            <div className="panel-header">
              <h2>Assigned Work Queue</h2>
            </div>
            <div className="admin-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Title &amp; Location</th>
                    <th>Category</th>
                    <th>Reported Date</th>
                    <th>Last Updated</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue) => (
                    <tr key={issue._id}>
                      <td>
                        <span className="complaint-id-tag">#{issue._id.slice(-6)}</span>
                      </td>
                      <td>
                        <strong>{issue.title}</strong>
                        <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                          {issue.location}
                        </div>
                      </td>
                      <td>
                        <CategoryBadge category={issue.category} />
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDate(issue.createdAt)}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{formatDate(issue.updatedAt)}</td>
                      <td>
                        <StatusBadge status={issue.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-blue btn-sm"
                          onClick={() =>
                            setSelectedIssue({
                              ...issue,
                              assignedTo: { _id: user._id, name: user.name, email: user.email },
                            })
                          }
                        >
                          <Eye size={14} />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="issues-grid">
            {filteredIssues.map((issue) => (
              <IssueCard
                key={issue._id}
                issue={issue}
                onView={(item) =>
                  setSelectedIssue({
                    ...item,
                    assignedTo: { _id: user._id, name: user.name, email: user.email },
                  })
                }
              />
            ))}
          </div>
        </>
      )}

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </div>
  );
}
