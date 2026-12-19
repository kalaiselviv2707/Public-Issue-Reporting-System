import { Link } from 'react-router-dom';
import { CheckCircle2, FilePlus2, Search, ShieldCheck, Users } from 'lucide-react';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';

export default function AboutPage() {
  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">About CivicPulse</span>
            <h1 className="section-title">
              Transparent <span className="text-gradient-emerald">Civic Issue</span> Reporting
            </h1>
            <p className="section-subtitle">
              CivicPulse bridges the gap between citizens and municipal administrators so local
              infrastructure issues are documented, assigned, and resolved efficiently.
            </p>
          </div>
          <Link to="/report-issue" className="btn btn-primary">
            <FilePlus2 size={17} />
            Report an Issue
          </Link>
        </div>

        <div className="steps-grid" style={{ marginBottom: 32 }}>
          <div className="step-card">
            <div className="step-number emerald">
              <Users size={18} />
            </div>
            <h3>Citizen-First Reporting</h3>
            <p>
              Registered citizens can submit issues with exact locations, clear descriptions,
              and category tags, and track every stage from their personal dashboard.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number blue">
              <ShieldCheck size={18} />
            </div>
            <h3>Accountable Administration</h3>
            <p>
              Authorized administrators oversee incoming complaints, assign responsible persons,
              and record status changes with timestamped audit entries.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number pink">
              <CheckCircle2 size={18} />
            </div>
            <h3>End-to-End Visibility</h3>
            <p>
              Every issue carries an explicit status badge and 5-stage timeline so reporters
              always know whether a complaint is Pending, Assigned, In Progress, or Resolved.
            </p>
          </div>
        </div>

        <div className="dashboard-main-grid">
          <div className="panel-card accent-blue">
            <div className="panel-header">
              <h2>Supported Issue Categories</h2>
            </div>
            <div className="activity-list">
              {ISSUE_CATEGORIES.map((cat) => (
                <div key={cat.value} className="activity-item">
                  <div>
                    <h4>{cat.label}</h4>
                    <p>{cat.description}</p>
                  </div>
                  <Link
                    to={`/explore?category=${encodeURIComponent(cat.value)}`}
                    className="btn btn-blue btn-sm"
                  >
                    <Search size={14} />
                    Browse
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card accent-emerald">
            <div className="panel-header">
              <h2>Issue Status Lifecycle</h2>
            </div>
            <div className="activity-list">
              {ISSUE_STATUSES.map((status) => (
                <div key={status} className="activity-item">
                  <div>
                    <StatusBadge status={status} />
                    <p style={{ marginTop: 8 }}>
                      {status === 'Pending' &&
                        'Submitted by a citizen and awaiting initial administrative review.'}
                      {status === 'In Progress' &&
                        'Reviewed by authorities and currently undergoing investigation or repair.'}
                      {status === 'Resolved' &&
                        'Action has been completed and the reported issue is marked resolved.'}
                      {status === 'Rejected' &&
                        'Closed by administrators after review (e.g., duplicate or invalid report).'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
