import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Layers,
  Loader,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAdminAllIssues } from '../services/adminService';
import { getMyIssues } from '../services/userService';
import { extractErrorMessage } from '../services/api';
import { ISSUE_CATEGORIES, computeIssueStats } from '../utils/constants';
import { CategoryIcon } from '../components/CategoryBadge';
import StatCard from '../components/StatCard';
import IssueCard from '../components/IssueCard';
import IssueDetailModal from '../components/IssueDetailModal';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchFeed() {
      if (!isAuthenticated) {
        setIssues([]);
        setError('');
        return;
      }

      try {
        setLoading(true);
        setError('');
        const data = isAdmin ? await getAdminAllIssues() : await getMyIssues();
        if (active) {
          const sorted = [...data].sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
          setIssues(sorted);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Unable to load issue statistics.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchFeed();
    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin]);

  const stats = useMemo(() => computeIssueStats(issues), [issues]);
  const recentIssues = useMemo(() => issues.slice(0, 6), [issues]);

  return (
    <>
      {/* Hero Section (Matte Black + Emerald/Blue/Pink Glows) */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="fade-up">
            <div className="hero-badge">
              <ShieldCheck size={15} />
              Civic Infrastructure Intelligence
            </div>
            <h1 className="hero-heading">
              <span className="hero-heading-line">Your City.</span>
              <span className="hero-heading-line text-gradient-emerald">Your Voice.</span>
              <span className="hero-heading-line text-gradient-pink-blue">Your Impact.</span>
            </h1>
            <p className="hero-subtitle">
              Turn everyday problems into meaningful change. Report public issues, track
              progress, and build a better community together.
            </p>

            <div className="hero-actions">
              <Link to={isAdmin ? '/admin' : '/report-issue'} className="btn btn-primary btn-lg">
                {isAdmin ? 'Open Admin Dashboard' : 'Report an Issue'}
                <ArrowRight size={18} />
              </Link>
              <Link to={isAdmin ? '/explore' : '/my-issues'} className="btn btn-blue btn-lg">
                <Compass size={18} />
                {isAdmin ? 'Explore All Issues' : 'Track My Complaints'}
              </Link>
            </div>

            <div className="hero-trust-row">
              <span className="hero-trust-item emerald">
                <CheckCircle2 size={16} />
                Verified Resolution
              </span>
              <span className="hero-trust-item blue">
                <Activity size={16} />
                Live Status Transitions
              </span>
              <span className="hero-trust-item pink">
                <UserCheck size={16} />
                Admin Assignment Tracking
              </span>
            </div>
          </div>

          <div className="hero-media fade-up">
            <div className="hero-ambient-glow" />
            <div className="hero-visual-stage">
              <div className="hero-stage-inner">
                <div className="hero-stage-head">
                  <div>
                    <span className="hero-stage-kicker">CivicPulse Workflow</span>
                    <h3>Real-Time Resolution Pipeline</h3>
                  </div>
                  <span className="status-badge resolved">
                    <CheckCircle2 size={13} />
                    Active System
                  </span>
                </div>

                <div className="hero-stage-rows">
                  <div className="hero-stage-row">
                    <div className="hero-float-icon emerald">
                      <CheckCircle2 size={18} />
                    </div>
                    <div className="hero-stage-copy">
                      <strong>
                        {isAuthenticated
                          ? `${stats.resolved} Resolved Complaints`
                          : '1. Submit & Track'}
                      </strong>
                      <span>
                        {isAuthenticated
                          ? 'Live verified resolutions from backend'
                          : 'Report road, water, power & drainage issues'}
                      </span>
                    </div>
                    <span className="status-badge resolved">Resolved</span>
                  </div>

                  <div className="hero-stage-row">
                    <div className="hero-float-icon pink">
                      <UserCheck size={18} />
                    </div>
                    <div className="hero-stage-copy">
                      <strong>
                        {isAuthenticated
                          ? `${stats.inProgress} In Progress`
                          : '2. Admin Assignment'}
                      </strong>
                      <span>
                        {isAuthenticated
                          ? 'Active complaints under resolution'
                          : 'Assigned directly to responsible personnel'}
                      </span>
                    </div>
                    <span className="status-badge assigned">Assigned</span>
                  </div>

                  <div className="hero-stage-row">
                    <div className="hero-float-icon blue">
                      <Clock size={18} />
                    </div>
                    <div className="hero-stage-copy">
                      <strong>
                        {isAuthenticated
                          ? `${stats.pending} Pending Review`
                          : '3. 5-Stage Timeline'}
                      </strong>
                      <span>
                        {isAuthenticated
                          ? 'Awaiting administrative triage'
                          : 'Submitted → Review → Assigned → Progress → Done'}
                      </span>
                    </div>
                    <span className="status-badge pending">Pending</span>
                  </div>
                </div>

                <div className="hero-stage-foot">
                  <span>6 Civic Categories</span>
                  <span>Role-Based Dashboards</span>
                  <span>JWT Protected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section (Light Surface Contrast + Colourful Cards) */}
      <section className="landing-section light">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow blue">Community Impact</span>
              <h2 className="section-title">
                Live Issue <span className="text-gradient-blue">Resolution Metrics</span>
              </h2>
              <p className="section-subtitle">
                Real-time counts calculated directly from reported records in the backend.
              </p>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="auth-gate-card">
              <div>
                <h3>Sign in to view live community statistics</h3>
                <p>
                  Issue records and live status counts are protected by JWT authentication on the
                  backend. Log in or register an account to view real-time metrics.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/login" className="btn btn-login">
                  <Lock size={16} />
                  Login to View Live Data
                </Link>
                <Link to="/register" className="btn btn-orange">
                  Create Account
                </Link>
              </div>
            </div>
          ) : loading ? (
            <LoadingSpinner label="Loading live backend statistics..." />
          ) : error ? (
            <AlertBanner type="error" message={error} />
          ) : (
            <div className="stats-grid">
              <StatCard label="Total Complaints" value={stats.total} icon={Layers} tone="blue" />
              <StatCard
                label="Pending Complaints"
                value={stats.pending}
                icon={Clock}
                tone="orange"
              />
              <StatCard
                label="In Progress"
                value={stats.inProgress}
                icon={Loader}
                tone="pink"
              />
              <StatCard
                label="Resolved Complaints"
                value={stats.resolved}
                icon={CheckCircle2}
                tone="emerald"
              />
            </div>
          )}
        </div>
      </section>

      {/* Issue Categories (Charcoal Surface + Multi-Colour Category Icons) */}
      <section className="landing-section charcoal">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow pink">Supported Categories</span>
              <h2 className="section-title">
                What Can <span className="text-gradient-pink-orange">You Report?</span>
              </h2>
              <p className="section-subtitle">
                Choose a civic category below to explore active community reports in that area.
              </p>
            </div>
            <Link to={isAdmin ? '/explore' : '/report-issue'} className="btn btn-blue btn-sm">
              {isAdmin ? 'View All Categories' : 'Report by Category'}
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid">
            {ISSUE_CATEGORIES.map((category, idx) => (
              <Link
                key={category.value}
                to={
                  isAdmin
                    ? `/explore?category=${encodeURIComponent(category.value)}`
                    : `/report-issue?category=${encodeURIComponent(category.value)}`
                }
                className="category-card"
              >
                <div className={`category-icon-box tone-${idx % 6}`}>
                  <CategoryIcon category={category.value} size={22} />
                </div>
                <div>
                  <h3>{category.label}</h3>
                  <p>{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Issues (Crisp White Section + Colourful Issue Cards) */}
      <section className="landing-section white">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow emerald">Community Feed</span>
              <h2 className="section-title">
                Recent <span className="text-gradient-emerald">Reported Issues</span>
              </h2>
              <p className="section-subtitle">
                Latest infrastructure and civic issues submitted by registered citizens.
              </p>
            </div>
            {isAuthenticated && (
              <Link to={isAdmin ? '/admin' : '/my-issues'} className="btn btn-blue btn-sm">
                {isAdmin ? 'Manage All Issues' : 'Track My Complaints'}
                <ArrowRight size={15} />
              </Link>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="auth-gate-card">
              <div>
                <h3>Community reports require citizen sign-in</h3>
                <p>
                  Log in to browse recent community issues, filter by category and status, or
                  submit a new civic report.
                </p>
              </div>
              <Link to="/login" className="btn btn-pink">
                Sign In to Explore
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : loading ? (
            <LoadingSpinner label="Fetching recent reported issues..." />
          ) : error ? (
            <AlertBanner type="error" message={error} />
          ) : recentIssues.length === 0 ? (
            <div className="auth-gate-card">
              <div>
                <h3>No issues reported yet</h3>
                <p>Be the first citizen to report a public issue in your neighborhood.</p>
              </div>
              <Link to="/report-issue" className="btn btn-primary">
                Report First Issue
              </Link>
            </div>
          ) : (
            <div className="issues-grid">
              {recentIssues.map((issue) => (
                <IssueCard
                  key={issue._id}
                  issue={issue}
                  onView={(item) => setSelectedIssue(item)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works (Dark Multi-Accent Section) */}
      <section className="landing-section gradient-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Simple 3-Step Process</span>
              <h2 className="section-title">
                How <span className="text-gradient-emerald">CivicPulse</span> Works
              </h2>
              <p className="section-subtitle">
                From submission to resolution, every reported issue follows a transparent workflow.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number emerald">01</div>
              <h3>1. Report an Issue</h3>
              <p>
                Submit the issue title, category, exact location, and description — plus an
                optional image URL — in under a minute.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number blue">02</div>
              <h3>2. Authorities Review &amp; Assign</h3>
              <p>
                Administrators review incoming reports, assign responsible persons, and update
                the workflow status as action begins.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number pink">03</div>
              <h3>3. Track Resolution</h3>
              <p>
                Follow live status indicators and the 5-stage tracking timeline right from your
                role-based dashboard.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 34, display: 'flex', justifyContent: 'center' }}>
            <Link to="/report-issue" className="btn btn-primary btn-lg">
              <ClipboardCheck size={18} />
              Submit a Report Now
            </Link>
          </div>
        </div>
      </section>

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </>
  );
}
