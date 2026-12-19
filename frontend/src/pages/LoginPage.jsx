import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import AuthVisualShowcase from '../components/AuthVisualShowcase';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedFrom = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'Admin' ? '/admin' : '/dashboard'} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    try {
      setSubmitting(true);
      const result = await login({ email, password }, rememberMe);
      const roleHome = result?.user?.role === 'Admin' ? '/admin' : '/dashboard';
      const target =
        requestedFrom && !(result?.user?.role !== 'Admin' && requestedFrom.startsWith('/admin'))
          ? requestedFrom
          : roleHome;
      navigate(target, { replace: true });
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Unable to sign in. Please verify your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-form-pane fade-up">
        <div className="auth-form-inner">
          <div className="auth-top-bar">
            <Link to="/" className="brand-link">
              <div className="brand-mark">
                <ShieldCheck size={20} />
              </div>
              <div className="brand-text">
                <span className="brand-name">Public Issue Reporting</span>
                <span className="brand-tagline">Civic Management System</span>
              </div>
            </Link>

            <Link to="/" className="auth-back-link">
              <ArrowLeft size={14} />
              Home
            </Link>
          </div>

          <div className="auth-header">
            <span className="section-eyebrow blue">Citizen &amp; Admin Sign In</span>
            <h1 className="auth-title">
              Welcome <span className="text-gradient-pink-blue">Back!</span>
            </h1>
            <p className="auth-subtitle">
              Sign in to the Public Issue Reporting System and make a difference in your
              community.
            </p>
          </div>

          <AlertBanner type="error" message={apiError} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address<span className="required-star">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Mail size={17} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  className={`form-control with-icon ${fieldErrors.email ? 'is-invalid' : ''}`}
                  placeholder="citizen@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password<span className="required-star">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Lock size={17} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control with-icon with-action ${
                    fieldErrors.password ? 'is-invalid' : ''
                  }`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-action-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <div className="checkbox-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-login auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Signing In...' : 'Sign In'}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-footer-note">
            New to CivicPulse? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>

      <AuthVisualShowcase badgeText="Public Issue Reporting System" />
    </div>
  );
}
