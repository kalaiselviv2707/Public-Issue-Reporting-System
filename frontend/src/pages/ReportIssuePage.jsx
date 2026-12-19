import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FilePlus2, Image as ImageIcon, MapPin, Tag } from 'lucide-react';
import { createIssue } from '../services/issueService';
import { extractErrorMessage } from '../services/api';
import { ISSUE_CATEGORIES } from '../utils/constants';
import AlertBanner from '../components/AlertBanner';

export default function ReportIssuePage() {
  const [searchParams] = useSearchParams();
  const paramCat = searchParams.get('category');
  const validInitialCat = ISSUE_CATEGORIES.some((c) => c.value === paramCat) ? paramCat : 'Road';

  const [formData, setFormData] = useState({
    title: '',
    category: validInitialCat,
    location: '',
    description: '',
    image: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'Issue title is required.';
    } else if (formData.title.trim().length < 4) {
      errors.title = 'Issue title must be at least 4 characters.';
    }

    if (!formData.category) {
      errors.category = 'Please select a category.';
    }

    if (!formData.location.trim()) {
      errors.location = 'Location is required.';
    }

    if (!formData.description.trim()) {
      errors.description = 'Description is required.';
    }

    if (formData.image.trim()) {
      try {
        const parsed = new URL(formData.image.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.image = 'Image URL must start with http:// or https://.';
        }
      } catch {
        errors.image = 'Please enter a valid image URL or leave this field blank.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessData(null);

    if (!validate()) return;

    try {
      setSubmitting(true);
      const res = await createIssue(formData);
      setSuccessData(res);
      setFormData({
        title: '',
        category: 'Road',
        location: '',
        description: '',
        image: '',
      });
      setFieldErrors({});
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Failed to submit issue. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-up">
      <div className="section-header">
          <div>
            <span className="section-eyebrow">Citizen Report</span>
            <h1 className="section-title">
              Report a <span className="text-gradient-emerald">Public Issue</span>
            </h1>
            <p className="section-subtitle">
              Provide accurate location details and a clear description so authorities can review
              and address the issue promptly.
            </p>
          </div>
          <Link to="/my-issues" className="btn btn-secondary btn-sm">
            View My Issues
          </Link>
        </div>

        <div className="report-layout">
          <div className="report-form-card">
            <AlertBanner type="error" message={apiError} />

            {successData && (
              <div className="alert-banner success" role="status">
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>{successData.message || 'Issue Added Successfully'}</strong>
                  <div style={{ marginTop: 8, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Link to="/my-issues" className="btn btn-primary btn-sm">
                      Track in My Issues
                    </Link>
                    <Link to="/explore" className="btn btn-secondary btn-sm">
                      Explore All Issues
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="issue-title">
                  Issue Title<span className="required-star">*</span>
                </label>
                <input
                  id="issue-title"
                  type="text"
                  className={`form-control ${fieldErrors.title ? 'is-invalid' : ''}`}
                  placeholder="e.g., Large pothole near Main Street Junction"
                  value={formData.title}
                  onChange={handleChange('title')}
                />
                {fieldErrors.title ? (
                  <span className="field-error">{fieldErrors.title}</span>
                ) : (
                  <span className="field-hint">Minimum 4 characters required.</span>
                )}
              </div>

              <div className="auth-grid-two">
                <div className="form-group">
                  <label className="form-label" htmlFor="issue-category">
                    Category<span className="required-star">*</span>
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <Tag size={16} />
                    </span>
                    <select
                      id="issue-category"
                      className={`form-control with-icon ${fieldErrors.category ? 'is-invalid' : ''}`}
                      value={formData.category}
                      onChange={handleChange('category')}
                    >
                      {ISSUE_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label} ({cat.value})
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.category && (
                    <span className="field-error">{fieldErrors.category}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="issue-location">
                    Location<span className="required-star">*</span>
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <MapPin size={16} />
                    </span>
                    <input
                      id="issue-location"
                      type="text"
                      className={`form-control with-icon ${fieldErrors.location ? 'is-invalid' : ''}`}
                      placeholder="Street, landmark, or ward"
                      value={formData.location}
                      onChange={handleChange('location')}
                    />
                  </div>
                  {fieldErrors.location && (
                    <span className="field-error">{fieldErrors.location}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="issue-description">
                  Detailed Description<span className="required-star">*</span>
                </label>
                <textarea
                  id="issue-description"
                  className={`form-control ${fieldErrors.description ? 'is-invalid' : ''}`}
                  placeholder="Describe the problem, severity, and any safety hazards..."
                  value={formData.description}
                  onChange={handleChange('description')}
                />
                {fieldErrors.description && (
                  <span className="field-error">{fieldErrors.description}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="issue-image">
                  Image URL (Optional)
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <ImageIcon size={16} />
                  </span>
                  <input
                    id="issue-image"
                    type="url"
                    className={`form-control with-icon ${fieldErrors.image ? 'is-invalid' : ''}`}
                    placeholder="https://example.com/photo.jpg"
                    value={formData.image}
                    onChange={handleChange('image')}
                  />
                </div>
                {fieldErrors.image ? (
                  <span className="field-error">{fieldErrors.image}</span>
                ) : (
                  <span className="field-hint">
                    The backend stores an image URL string; direct binary file upload is not
                    configured on the server.
                  </span>
                )}

                {formData.image.trim() && !fieldErrors.image && (
                  <div className="image-preview-box">
                    <img
                      src={formData.image.trim()}
                      alt="Issue preview"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                <FilePlus2 size={18} />
                {submitting ? 'Submitting Issue...' : 'Submit Issue Report'}
              </button>
            </form>
          </div>

          <aside className="report-guide-card">
            <span className="section-eyebrow">Reporting Guidelines</span>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>
              Tips for Faster Resolution
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.91rem' }}>
              Clear reports help municipal teams verify and dispatch crews quickly.
            </p>
            <ul className="report-guide-list">
              <li>
                <strong>Use a specific title:</strong> Summarize both the problem and area (e.g.,
                &ldquo;Broken streetlight near Park Avenue&rdquo;).
              </li>
              <li>
                <strong>Include landmarks:</strong> Mention nearby intersections, ward numbers, or
                public buildings in the Location field.
              </li>
              <li>
                <strong>Select the right category:</strong> Choose between Road, Water,
                Electricity, Garbage, Drainage, or Other.
              </li>
              <li>
                <strong>Track progress:</strong> Every newly created issue starts in{' '}
                <strong>Pending</strong> status and updates as administrators review it.
              </li>
            </ul>
          </aside>
        </div>
    </div>
  );
}
