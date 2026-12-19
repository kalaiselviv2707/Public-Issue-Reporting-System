import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FilePlus2, RotateCcw, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllIssues, searchIssuesByTitle } from '../services/issueService';
import { extractErrorMessage } from '../services/api';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../utils/constants';
import IssueCard from '../components/IssueCard';
import IssueDetailModal from '../components/IssueDetailModal';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ExploreIssuesPage() {
  const { isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [issues, setIssues] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);

  const loadAllIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAllIssues();
      const sorted = [...data].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setIssues(sorted);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load issues from the server.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllIssues();
  }, [loadAllIssues]);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const handleBackendSearch = async (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      loadAllIssues();
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await searchIssuesByTitle(trimmed);
      setIssues(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Search request failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSearchParams({});
    loadAllIssues();
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesCategory =
        selectedCategory === 'All' || issue.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || issue.status === selectedStatus;
      const matchesQuery =
        !q ||
        issue.title?.toLowerCase().includes(q) ||
        issue.description?.toLowerCase().includes(q) ||
        issue.location?.toLowerCase().includes(q);
      return matchesCategory && matchesStatus && matchesQuery;
    });
  }, [issues, searchQuery, selectedCategory, selectedStatus]);

  return (
    <div className="fade-up">
      <div className="section-header">
          <div>
            <span className="section-eyebrow blue">Community Directory</span>
            <h1 className="section-title">
              Explore <span className="text-gradient-blue">Reported Issues</span>
            </h1>
            <p className="section-subtitle">
              Search reported civic problems across your city, filter by category or status,
              and inspect details.
            </p>
          </div>
          {!isAdmin && (
            <Link to="/report-issue" className="btn btn-primary">
              <FilePlus2 size={17} />
              Report an Issue
            </Link>
          )}
        </div>

        <div className="explore-toolbar">
          <form className="search-row" onSubmit={handleBackendSearch}>
            <div className="search-input-box">
              <span className="input-icon">
                <Search size={17} />
              </span>
              <input
                type="text"
                className="form-control with-icon"
                placeholder="Search by issue title, location, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-blue">
              <Search size={16} />
              Search
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              <RotateCcw size={16} />
              Reset
            </button>
          </form>

          <div className="filter-groups">
            <div className="filter-row">
              <span className="filter-label">Category:</span>
              <button
                type="button"
                className={`filter-chip ${selectedCategory === 'All' ? 'active' : ''}`}
                onClick={() => handleCategorySelect('All')}
              >
                All
              </button>
              {ISSUE_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  className={`filter-chip ${selectedCategory === cat.value ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(cat.value)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="filter-row">
              <span className="filter-label">Status:</span>
              <button
                type="button"
                className={`filter-chip ${selectedStatus === 'All' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('All')}
              >
                All
              </button>
              {ISSUE_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-chip ${selectedStatus === status ? 'active' : ''}`}
                  onClick={() => setSelectedStatus(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        <AlertBanner type="error" message={error} />

        {loading ? (
          <LoadingSpinner label="Loading reported issues..." />
        ) : filteredIssues.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching issues found"
            description="Try clearing your search query or adjusting the category and status filters."
            action={
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                Clear All Filters
              </button>
            }
          />
        ) : (
          <>
            <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Showing <strong>{filteredIssues.length}</strong>{' '}
              {filteredIssues.length === 1 ? 'issue' : 'issues'}
            </p>
            <div className="issues-grid">
              {filteredIssues.map((issue) => (
                <IssueCard
                  key={issue._id}
                  issue={issue}
                  onView={(item) => setSelectedIssue(item)}
                />
              ))}
            </div>
          </>
        )}

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </div>
  );
}
