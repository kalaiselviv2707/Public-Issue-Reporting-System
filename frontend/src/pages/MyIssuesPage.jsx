import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, FilePlus2, X } from 'lucide-react';
import { getMyIssueById, getMyIssues } from '../services/userService';
import { updateIssue } from '../services/issueService';
import { extractErrorMessage } from '../services/api';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../utils/constants';
import IssueCard from '../components/IssueCard';
import IssueDetailModal from '../components/IssueDetailModal';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function MyIssuesPage() {
  const [issues, setIssues] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailIssue, setDetailIssue] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editingIssue, setEditingIssue] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'Road',
    location: '',
    description: '',
  });
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadMyIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getMyIssues();
      const enriched = await Promise.all(
        data.map(async (item) => {
          if (!item.assignedTo) return item;
          try {
            const detail = await getMyIssueById(item._id);
            return detail || item;
          } catch {
            return item;
          }
        })
      );
      const sorted = [...enriched].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setIssues(sorted);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load your submitted complaints.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyIssues();
  }, [loadMyIssues]);

  const handleViewDetails = async (issue) => {
    setDetailIssue(issue);
    try {
      setDetailLoading(true);
      const fresh = await getMyIssueById(issue._id);
      if (fresh) setDetailIssue(fresh);
    } catch {
      // Keep fallback data
    } finally {
      setDetailLoading(false);
    }
  };

  const openEditModal = (issue) => {
    setEditingIssue(issue);
    setEditForm({
      title: issue.title || '',
      category: issue.category || 'Road',
      location: issue.location || '',
      description: issue.description || '',
    });
    setEditError('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError('');

    if (editForm.title.trim().length < 4) {
      setEditError('Title must be at least 4 characters.');
      return;
    }
    if (!editForm.location.trim() || !editForm.description.trim()) {
      setEditError('Location and description are required.');
      return;
    }

    try {
      setEditSaving(true);
      const res = await updateIssue(editingIssue._id, editForm);
      await loadMyIssues();
      setSuccessMsg(res?.message || 'Issue Updated Successfully');
      setEditingIssue(null);
    } catch (err) {
      setEditError(extractErrorMessage(err, 'Unable to update complaint.'));
    } finally {
      setEditSaving(false);
    }
  };

  const filteredIssues = useMemo(() => {
    if (statusFilter === 'All') return issues;
    return issues.filter((issue) => issue.status === statusFilter);
  }, [issues, statusFilter]);

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <span className="section-eyebrow pink">Citizen Submissions</span>
          <h1 className="section-title">
            My <span className="text-gradient-pink-orange">Submitted Complaints</span>
          </h1>
          <p className="section-subtitle">
            Track complaint timelines, inspect assigned personnel, or update details of your
            submitted complaints.
          </p>
        </div>
        <Link to="/report-issue" className="btn btn-primary">
          <FilePlus2 size={17} />
          Report New Complaint
        </Link>
      </div>

      <AlertBanner type="success" message={successMsg} />
      <AlertBanner type="error" message={error} />

      <div className="explore-toolbar" style={{ padding: '14px 18px' }}>
        <div className="filter-row">
          <span className="filter-label">Filter by Status:</span>
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'All' ? 'active' : ''}`}
            onClick={() => setStatusFilter('All')}
          >
            All ({issues.length})
          </button>
          {ISSUE_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-chip ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your submitted complaints..." />
      ) : filteredIssues.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={issues.length === 0 ? 'No complaints submitted yet' : 'No complaints match this status'}
          description={
            issues.length === 0
              ? 'Submit your first civic complaint to start tracking progress.'
              : 'Select a different status filter above to see your other submissions.'
          }
          action={
            <Link to="/report-issue" className="btn btn-primary">
              <FilePlus2 size={16} />
              Report New Complaint
            </Link>
          }
        />
      ) : (
        <div className="issues-grid">
          {filteredIssues.map((issue) => (
            <IssueCard
              key={issue._id}
              issue={issue}
              onView={handleViewDetails}
              onEdit={openEditModal}
            />
          ))}
        </div>
      )}

      <IssueDetailModal
        issue={detailIssue}
        loading={detailLoading}
        onClose={() => setDetailIssue(null)}
      />

      {editingIssue && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Edit complaint"
          onClick={() => setEditingIssue(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="section-eyebrow" style={{ marginBottom: 6 }}>
                  Edit Complaint
                </span>
                <h2 className="modal-title">Update Complaint Details</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close edit modal"
                onClick={() => setEditingIssue(null)}
              >
                <X size={18} />
              </button>
            </div>

            <AlertBanner type="error" message={editError} />

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-title">
                  Title<span className="required-star">*</span>
                </label>
                <input
                  id="edit-title"
                  type="text"
                  className="form-control"
                  value={editForm.title}
                  onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              <div className="auth-grid-two">
                <div className="form-group">
                  <label className="form-label" htmlFor="edit-category">
                    Category<span className="required-star">*</span>
                  </label>
                  <select
                    id="edit-category"
                    className="form-control"
                    value={editForm.category}
                    onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {ISSUE_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label} ({cat.value})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="edit-location">
                    Location<span className="required-star">*</span>
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    className="form-control"
                    value={editForm.location}
                    onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-description">
                  Description<span className="required-star">*</span>
                </label>
                <textarea
                  id="edit-description"
                  className="form-control"
                  value={editForm.description}
                  onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingIssue(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={editSaving}>
                  {editSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
