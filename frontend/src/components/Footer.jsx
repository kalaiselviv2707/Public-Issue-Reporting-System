import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 className="footer-brand-name">
              <ShieldCheck size={20} />
              Public Issue Reporting System
            </h3>
            <p className="footer-desc">
              A civic engagement platform enabling citizens to report local infrastructure
              issues, monitor official review progress, and collaborate toward cleaner,
              safer communities.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/explore">Explore Issues</Link>
              </li>
              <li>
                <Link to="/report-issue">Report an Issue</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Citizen Access</h4>
            <ul className="footer-links">
              <li>
                <Link to="/login">Login</Link>
              </li>
              <li>
                <Link to="/register">Create Account</Link>
              </li>
              <li>
                <Link to="/dashboard">User Dashboard</Link>
              </li>
              <li>
                <Link to="/my-issues">My Reported Issues</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {currentYear} CivicPulse Public Issue Reporting System. All rights reserved.</span>
          <span>Built for transparent civic issue tracking.</span>
        </div>
      </div>
    </footer>
  );
}
