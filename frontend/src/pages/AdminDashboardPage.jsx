import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  Loader,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  assignIssue,
  deleteUserById,
  getAdminAllIssues,
  getAdminAllUsers,
  getIssueStatusHistory,
  updateIssueStatus,
} from '../services/adminService';
import { extractErrorMessage } from '../services/api';
import {
  ISSUE_CATEGORIES,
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

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'users' ? 'users' : 'issues';
  const urlFilter = searchParams.get('filter');
  const setActiveTab = (tab) => setSearchParams({ tab });
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(urlFilter || 'All');

  useEffect(() => {
    if (urlFilter) {
      setStatusFilter(urlFilter);
    }
  }, [urlFilter]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  // View Details Modal
  const [detailIssue, setDetailIssue] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);

  // View Assigned Complaints Modal (for a selected responsible person)
  const [viewingAssignee, setViewingAssignee] = useState(null);

  // Dedicated Assign Person Modal
  const [assignModalIssue, setAssignModalIssue] = useState(null);
  const [assigneeId, setAssigneeId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState('');
  const [assignmentConfirm, setAssignmentConfirm] = useState(null);

  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [issuesData, usersData] = await Promise.all([
        getAdminAllIssues(),
        getAdminAllUsers(),
      ]);
      const sorted = [...issuesData].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setIssues(sorted);
      setUsers(usersData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load administrative records.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const userLookup = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      map[String(u._id)] = u;
    });
    return map;
  }, [users]);

  // Enrich every complaint with full owner info (including phone from /allUsers) and full assignee info
  const enrichedIssues = useMemo(() => {
    return issues.map((issue) => {
      const ownerId = issue.reportedBy?._id || issue.reportedBy;
      const fullOwner = ownerId ? userLookup[String(ownerId)] : null;
      const reportedBy =
        fullOwner || (typeof issue.reportedBy === 'object' ? issue.reportedBy : null);

      const assigneeRawId = issue.assignedTo?._id || issue.assignedTo;
      const fullAssignee = assigneeRawId ? userLookup[String(assigneeRawId)] : null;
      const assignedTo =
        fullAssignee || (typeof issue.assignedTo === 'object' ? issue.assignedTo : null);

      return {
        ...issue,
        reportedBy: reportedBy
          ? {
              _id: reportedBy._id,
              name: reportedBy.name || issue.reportedBy?.name || 'User',
              email: reportedBy.email || issue.reportedBy?.email || '',
              phonenumber: reportedBy.phonenumber || '',
            }
          : issue.reportedBy,
        assignedTo: assignedTo || issue.assignedTo,
      };
    });
  }, [issues, userLookup]);

  const stats = useMemo(() => computeIssueStats(enrichedIssues), [enrichedIssues]);

  // Backend PUT /assignIssue/:id requires userData.role === "user"
  const assignableUsers = useMemo(() => users.filter((u) => u.role === 'user'), [users]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedIssues.filter((issue) => {
      const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
      const matchesCat = categoryFilter === 'All' || issue.category === categoryFilter;

      const assignedUserId = issue.assignedTo?._id || issue.assignedTo || '';
      const matchesAssignee =
        assigneeFilter === 'All'
          ? true
          : assigneeFilter === 'Unassigned'
          ? !assignedUserId
          : String(assignedUserId) === assigneeFilter;

      const matchesQuery =
        !q ||
        issue._id?.toLowerCase().includes(q) ||
        issue.title?.toLowerCase().includes(q) ||
        issue.description?.toLowerCase().includes(q) ||
        issue.location?.toLowerCase().includes(q) ||
        issue.reportedBy?.name?.toLowerCase().includes(q) ||
        issue.reportedBy?.email?.toLowerCase().includes(q) ||
        issue.reportedBy?.phonenumber?.toLowerCase().includes(q);

      return matchesStatus && matchesCat && matchesAssignee && matchesQuery;
    });
  }, [enrichedIssues, searchQuery, statusFilter, categoryFilter, assigneeFilter]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setAssigneeFilter('All');
  };

  const handleOpenDetails = async (issue) => {
    setDetailIssue(issue);
    setStatusHistory([]);
    try {
      const history = await getIssueStatusHistory(issue._id);
      setStatusHistory(history);
    } catch {
      setStatusHistory([]);
    }
  };

  const handleOpenAssignModal = (issue) => {
    setAssignModalIssue(issue);
    setAssigneeId(issue.assignedTo?._id || (typeof issue.assignedTo === 'string' ? issue.assignedTo : '') || '');
    setAssignError('');
    setAssignmentConfirm(null);
  };

  const handleViewAssignedForPerson = (person) => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setAssigneeFilter(String(person._id));
    setViewingAssignee(person);
  };

  const viewingAssigneeIssues = useMemo(() => {
    if (!viewingAssignee) return [];
    return enrichedIssues.filter(
      (i) => String(i.assignedTo?._id || i.assignedTo) === String(viewingAssignee._id)
    );
  }, [viewingAssignee, enrichedIssues]);

  const handleStatusChange = async (issueId, newStatus) => {
    setActionMsg('');
    setError('');
    try {
      const res = await updateIssueStatus(issueId, newStatus);
      setActionMsg(res?.message || 'Issue Status Updated Successfully');
      await loadAdminData();
      if (detailIssue?._id === issueId) {
        setDetailIssue((prev) => (prev ? { ...prev, status: newStatus } : prev));
        const history = await getIssueStatusHistory(issueId).catch(() => []);
        setStatusHistory(history);
      }
      if (assignModalIssue?._id === issueId) {
        setAssignModalIssue((prev) => (prev ? { ...prev, status: newStatus } : prev));
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update complaint status.'));
    }
  };

  const handleAssignComplaint = async (e) => {
    e.preventDefault();
    if (!assignModalIssue || !assigneeId) return;
    setAssignError('');
    setActionMsg('');
    setAssignmentConfirm(null);

    try {
      setAssigning(true);
      const res = await assignIssue(assignModalIssue._id, assigneeId);
      const updatedIssue = res?.data;
      const notificationDoc = res?.notification;
      const assignedPerson = userLookup[assigneeId] || updatedIssue?.assignedTo;

      setActionMsg(
        `${res?.message || 'Issue Assigned Successfully'} — Complaint #${assignModalIssue._id.slice(
          -6
        )} assigned to ${assignedPerson?.name || 'selected person'}.`
      );
      setAssignmentConfirm({
        issueId: assignModalIssue._id,
        issueTitle: assignModalIssue.title,
        assigneeName: assignedPerson?.name || 'Assigned User',
        assigneeEmail: assignedPerson?.email || '',
        assigneePhone: assignedPerson?.phonenumber || '',
        assignedAt: updatedIssue?.updatedAt || notificationDoc?.createdAt || new Date().toISOString(),
        status: updatedIssue?.status || assignModalIssue.status,
        notification: notificationDoc || null,
      });

      setAssignModalIssue((prev) =>
        prev
          ? {
              ...prev,
              status: updatedIssue?.status || prev.status,
              updatedAt: updatedIssue?.updatedAt || prev.updatedAt,
              assignedTo: assignedPerson || assigneeId,
            }
          : prev
      );
      await loadAdminData();
    } catch (err) {
      setAssignError(extractErrorMessage(err, 'Unable to assign complaint.'));
    } finally {
      setAssigning(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    setActionMsg('');
    setError('');
    try {
      const res = await deleteUserById(userId);
      setActionMsg(res?.message || `Deleted user ${userName}`);
      await loadAdminData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to delete user.'));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Admin Complaint Management Dashboard..." />;
  }

  return (
    <div className="fade-up">
      <div className="dashboard-hero admin-theme">
        <div>
          <div className="role-pill">
            <Shield size={13} />
            Administrator Complaint Management
          </div>
          <h1>
            Welcome, <span className="text-gradient-pink-orange">{user?.name || 'Admin'}.</span>
          </h1>
          <p>
            View all user-submitted complaints, inspect reporter contact details, assign
            responsible personnel, and manage complaint statuses.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'issues' ? 'btn-pink' : 'btn-secondary'}`}
            onClick={() => setActiveTab('issues')}
          >
            <Layers size={16} />
            All Complaints ({enrichedIssues.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'users' ? 'btn-blue' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={16} />
            Registered Users ({users.length})
          </button>
        </div>
      </div>

      <AlertBanner type="success" message={actionMsg} />
      <AlertBanner type="error" message={error} />

      {/* 4 Colourful Admin Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard label="Total Complaints" value={stats.total} icon={Layers} tone="blue" />
        <StatCard label="Pending Complaints" value={stats.pending} icon={Clock} tone="orange" />
        <StatCard
          label="In Progress Complaints"
          value={stats.inProgress}
          icon={Loader}
          tone="indigo"
        />
        <StatCard
          label="Completed / Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {activeTab === 'issues' ? (
        <>
          <section className="panel-card accent-pink">
          <div className="panel-header">
            <div>
              <h2>All User Complaints</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Showing {filteredIssues.length} of {enrichedIssues.length} total complaints &bull;{' '}
                <span style={{ color: 'var(--hot-pink)', fontWeight: 600 }}>
                  {stats.assigned} assigned
                </span>
              </p>
            </div>

            <div className="filter-row">
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'All' ? 'active' : ''}`}
                onClick={() => setStatusFilter('All')}
              >
                All Complaints ({stats.total})
              </button>
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'Pending' ? 'active' : ''}`}
                onClick={() => setStatusFilter('Pending')}
              >
                Pending ({stats.pending})
              </button>
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'In Progress' ? 'active' : ''}`}
                onClick={() => setStatusFilter('In Progress')}
              >
                In Progress ({stats.inProgress})
              </button>
              <button
                type="button"
                className={`filter-chip ${statusFilter === 'Resolved' ? 'active' : ''}`}
                onClick={() => setStatusFilter('Resolved')}
              >
                Completed / Resolved ({stats.resolved})
              </button>
              {stats.rejected > 0 && (
                <button
                  type="button"
                  className={`filter-chip ${statusFilter === 'Rejected' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('Rejected')}
                >
                  Rejected ({stats.rejected})
                </button>
              )}
            </div>
          </div>

          {/* Search and Multi-Filters */}
          <div className="search-row" style={{ marginBottom: 16 }}>
            <div className="search-input-box">
              <span className="input-icon">
                <Search size={16} />
              </span>
              <input
                type="text"
                className="form-control with-icon"
                placeholder="Search by complaint ID, user name, email, or complaint title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 160 }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 160 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {ISSUE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 185 }}
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Filter by assigned person"
            >
              <option value="All">All Assigned Persons</option>
              <option value="Unassigned">Unassigned Only</option>
              {assignableUsers.map((u) => (
                <option key={u._id} value={String(u._id)}>
                  {u.name}
                </option>
              ))}
            </select>

            <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
              <RotateCcw size={14} />
              Reset
            </button>
          </div>

          {filteredIssues.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-secondary)' }}>
              No complaints match your current search or filters.
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Submitted User</th>
                    <th>Complaint Details</th>
                    <th>Category &amp; Location</th>
                    <th>Reported Date</th>
                    <th>Current Status</th>
                    <th>Assigned Person</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue) => {
                    const assignee =
                      issue.assignedTo && typeof issue.assignedTo === 'object'
                        ? issue.assignedTo
                        : null;
                    return (
                      <tr key={issue._id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className="complaint-id-tag" title={issue._id}>
                            #{issue._id.slice(-6)}
                          </span>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                            {issue._id}
                          </div>
                        </td>

                        <td style={{ minWidth: 190 }}>
                          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <User size={13} style={{ color: 'var(--neon-green)' }} />
                            {issue.reportedBy?.name || 'Registered User'}
                          </div>
                          {issue.reportedBy?.email && (
                            <div
                              style={{
                                fontSize: '0.77rem',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 5,
                                marginTop: 3,
                              }}
                            >
                              <Mail size={12} />
                              {issue.reportedBy.email}
                            </div>
                          )}
                          {issue.reportedBy?.phonenumber && (
                            <div
                              style={{
                                fontSize: '0.77rem',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 5,
                                marginTop: 2,
                              }}
                            >
                              <Phone size={12} />
                              {issue.reportedBy.phonenumber}
                            </div>
                          )}
                        </td>

                        <td style={{ minWidth: 230, maxWidth: 290 }}>
                          <div style={{ fontWeight: 700, marginBottom: 4 }}>{issue.title}</div>
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--text-secondary)',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {issue.description}
                          </div>
                        </td>

                        <td style={{ minWidth: 165 }}>
                          <CategoryBadge category={issue.category} />
                          <div
                            style={{
                              fontSize: '0.79rem',
                              color: 'var(--text-secondary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 5,
                              marginTop: 6,
                            }}
                          >
                            <MapPin size={12} style={{ color: 'var(--orange)', flexShrink: 0 }} />
                            <span>{issue.location}</span>
                          </div>
                        </td>

                        <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)', fontSize: '0.83rem' }}>
                          {formatDate(issue.createdAt)}
                        </td>

                        <td style={{ minWidth: 155 }}>
                          <div style={{ marginBottom: 6 }}>
                            <StatusBadge status={issue.status} />
                          </div>
                          <select
                            className="form-control"
                            style={{ padding: '6px 10px', fontSize: '0.82rem' }}
                            value={issue.status}
                            onChange={(e) => handleStatusChange(issue._id, e.target.value)}
                            aria-label={`Update status for ${issue.title}`}
                          >
                            {ISSUE_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td style={{ minWidth: 185 }}>
                          {assignee?.name ? (
                            <div>
                              <span className="assignee-chip">
                                <UserCheck size={13} />
                                {assignee.name}
                              </span>
                              {assignee.email && (
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                                  {assignee.email}
                                </div>
                              )}
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                                Updated {formatDate(issue.updatedAt)}
                              </div>
                            </div>
                          ) : (
                            <span className="status-badge pending">Unassigned</span>
                          )}
                        </td>

                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-pink btn-sm"
                              onClick={() => handleOpenAssignModal(issue)}
                            >
                              <UserCheck size={14} />
                              {assignee?.name ? 'Reassign' : 'Assign'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-blue btn-sm"
                              onClick={() => handleOpenDetails(issue)}
                            >
                              <Eye size={14} />
                              View Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel-card accent-blue" style={{ marginTop: 24 }}>
          <div className="panel-header">
            <div>
              <h2>Available Responsible Persons</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Accounts with <code>role: &quot;user&quot;</code> eligible for complaint assignment via{' '}
                <code>PUT /assignIssue/:id</code>.
              </p>
            </div>
            <span className="status-badge assigned">
              {assignableUsers.length} Available
            </span>
          </div>

          {assignableUsers.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              No assignable user accounts found in the backend.
            </p>
          ) : (
            <div className="admin-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Person Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Assigned Complaints</th>
                    <th>Filter</th>
                  </tr>
                </thead>
                <tbody>
                  {assignableUsers.map((person) => {
                    const assignedCount = enrichedIssues.filter(
                      (i) => String(i.assignedTo?._id || i.assignedTo) === String(person._id)
                    ).length;
                    return (
                      <tr key={person._id}>
                        <td>
                          <strong>{person.name}</strong>
                        </td>
                        <td>{person.email}</td>
                        <td>{person.phonenumber}</td>
                        <td>
                          <span className="assignee-chip">
                            <UserCheck size={13} />
                            {assignedCount} assigned
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-blue btn-sm"
                            onClick={() => handleViewAssignedForPerson(person)}
                          >
                            <Eye size={14} />
                            View Assigned
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </>
      ) : (
        <section className="panel-card accent-blue">
          <div className="panel-header">
            <h2>Registered Users Directory</h2>
          </div>
          <div className="admin-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Age</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phonenumber}</td>
                    <td>{u.age}</td>
                    <td>
                      <span
                        className={`status-badge ${u.role === 'Admin' ? 'assigned' : 'in-progress'}`}
                      >
                        <UserCheck size={12} />
                        {u.role}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {formatDate(u.createdAt)}
                    </td>
                    <td>
                      {u.role === 'Admin' ? (
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Protected
                        </span>
                      ) : (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-blue btn-sm"
                            onClick={() => handleViewAssignedForPerson(u)}
                          >
                            <Eye size={14} />
                            View Assigned
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteUser(u._id, u.name)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Complete Complaint Details Modal */}
      <IssueDetailModal
        issue={detailIssue}
        statusHistory={statusHistory}
        onClose={() => {
          setDetailIssue(null);
          setStatusHistory([]);
        }}
        adminControls={
          detailIssue && (
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn btn-pink"
                onClick={() => {
                  const target = detailIssue;
                  setDetailIssue(null);
                  handleOpenAssignModal(target);
                }}
              >
                <UserCheck size={16} />
                {detailIssue.assignedTo?.name ? 'Change Assigned Person' : 'Assign Person'}
              </button>
            </div>
          )
        }
      />

      {/* Dedicated Assign Person Modal */}
      {assignModalIssue && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Assign complaint to responsible person"
          onClick={() => setAssignModalIssue(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="section-eyebrow pink" style={{ marginBottom: 6 }}>
                  Complaint Assignment
                </span>
                <h2 className="modal-title">Assign Person to Complaint</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close assignment modal"
                onClick={() => setAssignModalIssue(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-info-grid" style={{ marginTop: 0, marginBottom: 18 }}>
              <div className="profile-meta-item" style={{ gridColumn: '1 / -1' }}>
                <div className="profile-meta-label">Complaint</div>
                <div className="profile-meta-value">
                  <span className="complaint-id-tag" style={{ marginRight: 8 }}>
                    #{assignModalIssue._id.slice(-6)}
                  </span>
                  {assignModalIssue.title}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {assignModalIssue.description}
                </p>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Category &amp; Location</div>
                <div className="profile-meta-value">
                  {assignModalIssue.category} &bull; {assignModalIssue.location}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Current Status</div>
                <div className="profile-meta-value">
                  <StatusBadge status={assignModalIssue.status} />
                </div>
              </div>

              <div className="profile-meta-item" style={{ gridColumn: '1 / -1' }}>
                <div className="profile-meta-label">Complaint Owner</div>
                <div className="profile-meta-value">
                  {assignModalIssue.reportedBy?.name || 'Registered User'}
                  {assignModalIssue.reportedBy?.email
                    ? ` • ${assignModalIssue.reportedBy.email}`
                    : ''}
                  {assignModalIssue.reportedBy?.phonenumber
                    ? ` • ${assignModalIssue.reportedBy.phonenumber}`
                    : ''}
                </div>
              </div>
            </div>

            <div className="assign-panel" style={{ marginTop: 0 }}>
              <div className="profile-meta-label" style={{ color: 'var(--hot-pink)', marginBottom: 8 }}>
                Select Responsible Person
              </div>
              <p style={{ margin: '0 0 14px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Showing all available accounts with <code>role: &quot;user&quot;</code> supported by{' '}
                <code>PUT /assignIssue/:id</code>.
              </p>

              <AlertBanner type="error" message={assignError} />

              <form onSubmit={handleAssignComplaint} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <select
                  className="form-control"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                >
                  <option value="">Choose responsible person...</option>
                  {assignableUsers.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} — {u.email} ({u.phonenumber})
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setAssignModalIssue(null)}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="btn btn-pink"
                    disabled={!assigneeId || assigning}
                  >
                    <UserCheck size={16} />
                    {assigning ? 'Assigning Complaint...' : 'Assign Complaint'}
                  </button>
                </div>
              </form>

              {assignmentConfirm && (
                <div className="alert-banner success" style={{ marginTop: 16, marginBottom: 0 }}>
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Complaint Assigned Successfully</strong>
                    <div style={{ fontSize: '0.85rem', marginTop: 5 }}>
                      <div>
                        <strong>Complaint ID:</strong> {assignmentConfirm.issueId} (
                        {assignmentConfirm.issueTitle})
                      </div>
                      <div>
                        <strong>Assigned Person:</strong> {assignmentConfirm.assigneeName}
                        {assignmentConfirm.assigneeEmail ? ` (${assignmentConfirm.assigneeEmail})` : ''}
                        {assignmentConfirm.assigneePhone ? ` • ${assignmentConfirm.assigneePhone}` : ''}
                      </div>
                      <div>
                        <strong>Assignment Time:</strong>{' '}
                        {formatDateTime(assignmentConfirm.assignedAt)} &bull;{' '}
                        <strong>Status:</strong> {assignmentConfirm.status}
                      </div>
                    </div>
                    {assignmentConfirm.notification && (
                      <div style={{ fontSize: '0.79rem', marginTop: 8, color: '#d1fae5' }}>
                        Backend Notification Created: &ldquo;
                        {assignmentConfirm.notification.message}&rdquo; (ID:{' '}
                        {assignmentConfirm.notification._id}). Note: The backend&apos;s{' '}
                        <code>GET /myNotifications</code> route is shadowed by reporter status
                        updates, so both the owner and assignee view live assignment info directly
                        from complaint records.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* View Assigned Complaints for Selected Responsible Person Modal */}
      {viewingAssignee && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Assigned complaints for person"
          onClick={() => setViewingAssignee(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="section-eyebrow blue" style={{ marginBottom: 6 }}>
                  Assigned Complaints
                </span>
                <h2 className="modal-title">{viewingAssignee.name}</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {viewingAssignee.email}
                  {viewingAssignee.phonenumber ? ` • ${viewingAssignee.phonenumber}` : ''} &bull;{' '}
                  <strong style={{ color: 'var(--hot-pink)' }}>
                    {viewingAssigneeIssues.length} assigned{' '}
                    {viewingAssigneeIssues.length === 1 ? 'complaint' : 'complaints'}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close assigned complaints modal"
                onClick={() => setViewingAssignee(null)}
              >
                <X size={18} />
              </button>
            </div>

            {viewingAssigneeIssues.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 20px' }}>
                <div className="empty-state-icon">
                  <UserCheck size={24} />
                </div>
                <h3>No Assigned Complaints</h3>
                <p style={{ marginBottom: 0 }}>
                  No complaints are currently assigned to {viewingAssignee.name}. Use the{' '}
                  <strong>Assign</strong> button on any complaint to assign it to this person.
                </p>
              </div>
            ) : (
              <div className="activity-list">
                {viewingAssigneeIssues.map((issue) => (
                  <div key={issue._id} className="activity-item pink-highlight">
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                        <span className="complaint-id-tag">#{issue._id.slice(-6)}</span>
                        <CategoryBadge category={issue.category} />
                        <StatusBadge status={issue.status} />
                      </div>
                      <h4 style={{ fontSize: '1rem', marginBottom: 4 }}>{issue.title}</h4>
                      <p style={{ marginBottom: 6 }}>{issue.description}</p>
                      <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                        <strong>Location:</strong> {issue.location} &bull;{' '}
                        <strong>Reported:</strong> {formatDate(issue.createdAt)} &bull;{' '}
                        <strong>Owner:</strong> {issue.reportedBy?.name || 'User'}
                        {issue.reportedBy?.email ? ` (${issue.reportedBy.email})` : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-blue btn-sm"
                      onClick={() => {
                        setViewingAssignee(null);
                        handleOpenDetails(issue);
                      }}
                    >
                      <Eye size={14} />
                      Details
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
