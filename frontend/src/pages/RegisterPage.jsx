import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import AuthVisualShowcase from '../components/AuthVisualShowcase';

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    phonenumber: '',
    role: 'user',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'Admin' ? '/admin' : '/dashboard'} replace />;
  }

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    const ageNum = Number(formData.age);
    if (!formData.age) {
      errors.age = 'Age is required.';
    } else if (Number.isNaN(ageNum) || ageNum < 16) {
      errors.age = 'Age must be at least 16 years.';
    }

    const phone = formData.phonenumber.trim();
    if (!phone) {
      errors.phonenumber = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(phone)) {
      errors.phonenumber = 'Phone number must be exactly 10 digits.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');
    if (!validate()) return;

    try {
      setSubmitting(true);
      const res = await register(formData);
      setSuccessMsg(
        `${res?.message || 'Account created successfully!'} Redirecting you to login...`
      );
      setTimeout(() => {
        navigate('/login');
      }, 1300);
    } catch (err) {
      setApiError(
        extractErrorMessage(err, 'Registration failed. Please verify your details and try again.')
      );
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
            <span className="section-eyebrow emerald">New Citizen Registration</span>
            <h1 className="auth-title">
              Create <span className="text-gradient-emerald">Account!</span>
            </h1>
            <p className="auth-subtitle">
              Join the Public Issue Reporting System to submit complaints and track progress.
            </p>
          </div>

          <AlertBanner type="error" message={apiError} />
          <AlertBanner type="success" message={successMsg} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name<span className="required-star">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <User size={17} />
                </span>
                <input
                  id="reg-name"
                  type="text"
                  className={`form-control with-icon ${fieldErrors.name ? 'is-invalid' : ''}`}
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange('name')}
                />
              </div>
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address<span className="required-star">*</span>
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Mail size={17} />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-control with-icon ${fieldErrors.email ? 'is-invalid' : ''}`}
                  placeholder="citizen@example.com"
                  value={formData.email}
                  onChange={handleChange('email')}
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="auth-grid-two">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-age">
                  Age<span className="required-star">*</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Calendar size={17} />
                  </span>
                  <input
                    id="reg-age"
                    type="number"
                    min="16"
                    className={`form-control with-icon ${fieldErrors.age ? 'is-invalid' : ''}`}
                    placeholder="16+"
                    value={formData.age}
                    onChange={handleChange('age')}
                  />
                </div>
                {fieldErrors.age && <span className="field-error">{fieldErrors.age}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">
                  Phone Number<span className="required-star">*</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Phone size={17} />
                  </span>
                  <input
                    id="reg-phone"
                    type="tel"
                    maxLength={10}
                    className={`form-control with-icon ${
                      fieldErrors.phonenumber ? 'is-invalid' : ''
                    }`}
                    placeholder="10-digit number"
                    value={formData.phonenumber}
                    onChange={handleChange('phonenumber')}
                  />
                </div>
                {fieldErrors.phonenumber && (
                  <span className="field-error">{fieldErrors.phonenumber}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">
                Account Role<span className="required-star">*</span>
              </label>
              <select
                id="reg-role"
                className="form-control"
                value={formData.role}
                onChange={handleChange('role')}
              >
                <option value="user">Citizen / User (user)</option>
                <option value="Admin">Administrator (Admin)</option>
              </select>
              <span className="field-hint">
                Select &ldquo;Admin&rdquo; only if creating an administrator account supported by
                the backend.
              </span>
            </div>

            <div className="auth-grid-two">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password<span className="required-star">*</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Lock size={17} />
                  </span>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control with-icon with-action ${
                      fieldErrors.password ? 'is-invalid' : ''
                    }`}
                    placeholder="Min 8 chars"
                    value={formData.password}
                    onChange={handleChange('password')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-action-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="field-error">{fieldErrors.password}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password<span className="required-star">*</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Lock size={17} />
                  </span>
                  <input
                    id="reg-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`form-control with-icon with-action ${
                      fieldErrors.confirmPassword ? 'is-invalid' : ''
                    }`}
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-action-btn"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="field-error">{fieldErrors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-login auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Citizen Account'}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-footer-note">
            Already registered? <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </div>

      <AuthVisualShowcase
        badgeText="Public Issue Reporting System"
        headlinePrefix="Building Better Communities,"
        headlineHighlight="Together."
        caption="Every complaint matters. Every action creates change."
      />
    </div>
  );
}
