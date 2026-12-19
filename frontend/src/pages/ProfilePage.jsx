import { useEffect, useState } from 'react';
import { Calendar, Mail, Phone, Save, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyProfile, updateProfile } from '../services/userService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/constants';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(!user);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    age: user?.age ?? '',
    phonenumber: user?.phonenumber || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      try {
        setLoading(true);
        const data = await getMyProfile();
        if (active) {
          setProfile(data);
          setUser(data);
          setFormData({
            name: data.name || '',
            age: data.age ?? '',
            phonenumber: data.phonenumber || '',
          });
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Unable to load profile details.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProfile();
    return () => {
      active = false;
    };
  }, [setUser]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (formData.name.trim().length < 3) {
      setError('Name must be at least 3 characters.');
      return;
    }
    if (Number(formData.age) < 16) {
      setError('Age must be at least 16.');
      return;
    }
    if (!/^\d{10}$/.test(formData.phonenumber.trim())) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }

    try {
      setSaving(true);
      const res = await updateProfile(formData);
      const updatedUser = res?.data || { ...profile, ...formData };
      setProfile(updatedUser);
      setUser(updatedUser);
      setSuccessMsg(res?.message || 'Profile Updated Successfully');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your profile..." />;
  }

  return (
    <div className="fade-up">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Account Settings</span>
            <h1 className="section-title">
              User <span className="text-gradient-emerald">Profile</span>
            </h1>
            <p className="section-subtitle">
              View your registered citizen information and keep your contact details up to date.
            </p>
          </div>
        </div>

        <AlertBanner type="error" message={error} />
        <AlertBanner type="success" message={successMsg} />

        <div className="dashboard-main-grid">
          <div className="panel-card accent-blue">
            <div className="panel-header">
              <h2>Account Information</h2>
              <span className="category-badge">
                <Shield size={13} />
                {profile?.role || 'user'}
              </span>
            </div>

            <div className="profile-meta-list">
              <div className="profile-meta-item">
                <div className="profile-meta-label">Full Name</div>
                <div className="profile-meta-value" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <User size={15} />
                  {profile?.name || 'N/A'}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Email Address</div>
                <div className="profile-meta-value" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <Mail size={15} />
                  {profile?.email || 'N/A'}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Phone Number</div>
                <div className="profile-meta-value" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <Phone size={15} />
                  {profile?.phonenumber || 'N/A'}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Age</div>
                <div className="profile-meta-value">{profile?.age ?? 'N/A'} years</div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Member Since</div>
                <div className="profile-meta-value" style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <Calendar size={15} />
                  {formatDateTime(profile?.createdAt)}
                </div>
              </div>

              <div className="profile-meta-item">
                <div className="profile-meta-label">Last Updated</div>
                <div className="profile-meta-value">{formatDateTime(profile?.updatedAt)}</div>
              </div>
            </div>
          </div>

          <div className="panel-card accent-emerald">
            <div className="panel-header">
              <h2>Update Profile</h2>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">
                  Full Name<span className="required-star">*</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-age">
                  Age<span className="required-star">*</span>
                </label>
                <input
                  id="prof-age"
                  type="number"
                  min="16"
                  className="form-control"
                  value={formData.age}
                  onChange={(e) => setFormData((p) => ({ ...p, age: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">
                  Phone Number<span className="required-star">*</span>
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  maxLength={10}
                  className="form-control"
                  value={formData.phonenumber}
                  onChange={(e) => setFormData((p) => ({ ...p, phonenumber: e.target.value }))}
                />
                <span className="field-hint">
                  Email and role cannot be changed via profile update.
                </span>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Updating...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        </div>
    </div>
  );
}
