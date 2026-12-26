import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Mail,
  Pencil,
  Ruler,
  Save,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  getHealthyWeightRange,
  getInitials,
  validateProfileInputs,
} from '../utils/bmiCalculator';
import BmiBadge from '../components/BmiBadge';

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Other', label: 'Other' },
];

export default function Profile() {
  const { profile, latestRecord, records, saveProfile } = useAppData();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    age: '',
    gender: '',
    height: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
        age: profile.age !== undefined ? String(profile.age) : '',
        gender: profile.gender || '',
        height: profile.height !== undefined ? String(profile.height) : '',
      });
    }
  }, [profile]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (saveBanner) setSaveBanner('');
  };

  const handleEdit = () => {
    setSaveBanner('');
    setSubmitError('');
    setErrors({});
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
        age: profile.age !== undefined ? String(profile.age) : '',
        gender: profile.gender || '',
        height: profile.height !== undefined ? String(profile.height) : '',
      });
    }
    setErrors({});
    setSubmitError('');
    setIsEditing(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSaveBanner('');

    const validationErrors = validateProfileInputs(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setSaving(true);
      await saveProfile(formData);
      setIsEditing(false);
      setSaveBanner('Your profile details have been updated successfully.');
    } catch (err) {
      setSubmitError(err.message || 'Unable to save profile changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const healthyRange = getHealthyWeightRange(profile?.height);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">
            Manage your personal health details used to personalize your BMI Dashboard.
          </p>
        </div>

        {!isEditing && (
          <div className="page-header-actions">
            <button type="button" className="btn btn-primary" onClick={handleEdit}>
              <Pencil size={16} />
              Edit Profile
            </button>
          </div>
        )}
      </header>

      <div className="profile-layout">
        {/* Summary Card */}
        <aside className="card profile-summary-card" aria-label="Profile summary">
          <div className="profile-avatar-large" aria-hidden="true">
            {getInitials(profile?.fullName)}
          </div>
          <h2 className="profile-name">{profile?.fullName || 'Your Name'}</h2>
          <p className="profile-email">{profile?.email || 'No email set'}</p>

          {latestRecord && (
            <div style={{ marginTop: 14 }}>
              <BmiBadge bmi={latestRecord.bmi} category={latestRecord.category} />
            </div>
          )}

          <div className="profile-divider" />

          <div className="profile-quick-list">
            <div className="profile-quick-row">
              <span className="profile-quick-label">Age</span>
              <span className="profile-quick-value tabular-nums">
                {profile?.age ? `${profile.age} yrs` : '—'}
              </span>
            </div>
            <div className="profile-quick-row">
              <span className="profile-quick-label">Height</span>
              <span className="profile-quick-value tabular-nums">
                {profile?.height ? `${profile.height} cm` : '—'}
              </span>
            </div>
            <div className="profile-quick-row">
              <span className="profile-quick-label">Healthy Range</span>
              <span className="profile-quick-value tabular-nums">
                {healthyRange ? `${healthyRange.min}–${healthyRange.max} kg` : '—'}
              </span>
            </div>
            <div className="profile-quick-row">
              <span className="profile-quick-label">Records Tracked</span>
              <span className="profile-quick-value tabular-nums">{records.length}</span>
            </div>
          </div>
        </aside>

        {/* Editable Profile Form */}
        <section className="card" aria-labelledby="profile-form-title">
          <div className="card-header">
            <div>
              <h2 id="profile-form-title" className="card-title">
                <span className="card-icon-badge purple">
                  <User size={18} />
                </span>
                Personal Information
              </h2>
              <p className="card-subtitle">
                {isEditing
                  ? 'Update any field below and select Save Changes to apply.'
                  : 'Your stored account details are shown below. Click Edit Profile to make changes.'}
              </p>
            </div>
            {isEditing && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--purple-700)',
                  background: 'var(--purple-50)',
                  border: '1px solid var(--purple-100)',
                  padding: '4px 10px',
                  borderRadius: 999,
                }}
              >
                Editing
              </span>
            )}
          </div>

          {saveBanner && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{saveBanner}</span>
            </div>
          )}

          {submitError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSave} noValidate>
            <div className="form-grid">
              {/* Full Name */}
              <div className="form-group full-width">
                <label htmlFor="profile-fullname" className="form-label">
                  Full Name
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <User size={17} />
                  </span>
                  <input
                    id="profile-fullname"
                    type="text"
                    disabled={!isEditing}
                    placeholder="Enter your full name"
                    className={`form-input with-icon${errors.fullName ? ' has-error' : ''}`}
                    value={formData.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    aria-invalid={Boolean(errors.fullName)}
                  />
                </div>
                {errors.fullName && (
                  <span className="form-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.fullName}
                  </span>
                )}
              </div>

              {/* Email */}
              <div className="form-group full-width">
                <label htmlFor="profile-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Mail size={17} />
                  </span>
                  <input
                    id="profile-email"
                    type="email"
                    disabled={!isEditing}
                    placeholder="you@example.com"
                    className={`form-input with-icon${errors.email ? ' has-error' : ''}`}
                    value={formData.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                  />
                </div>
                {errors.email && (
                  <span className="form-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Age */}
              <div className="form-group">
                <label htmlFor="profile-age" className="form-label">
                  Age
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Calendar size={17} />
                  </span>
                  <input
                    id="profile-age"
                    type="number"
                    min="10"
                    max="120"
                    step="1"
                    disabled={!isEditing}
                    placeholder="e.g. 29"
                    className={`form-input with-icon with-unit tabular-nums${
                      errors.age ? ' has-error' : ''
                    }`}
                    value={formData.age}
                    onChange={(e) => handleFieldChange('age', e.target.value)}
                    aria-invalid={Boolean(errors.age)}
                  />
                  <span className="input-unit">yrs</span>
                </div>
                {errors.age && (
                  <span className="form-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.age}
                  </span>
                )}
              </div>

              {/* Height */}
              <div className="form-group">
                <label htmlFor="profile-height" className="form-label">
                  Height
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Ruler size={17} />
                  </span>
                  <input
                    id="profile-height"
                    type="number"
                    min="80"
                    max="250"
                    step="0.1"
                    disabled={!isEditing}
                    placeholder="e.g. 168"
                    className={`form-input with-icon with-unit tabular-nums${
                      errors.height ? ' has-error' : ''
                    }`}
                    value={formData.height}
                    onChange={(e) => handleFieldChange('height', e.target.value)}
                    aria-invalid={Boolean(errors.height)}
                  />
                  <span className="input-unit">cm</span>
                </div>
                {errors.height && (
                  <span className="form-error" role="alert">
                    <AlertCircle size={13} />
                    {errors.height}
                  </span>
                )}
              </div>

              {/* Gender (Optional) */}
              <div className="form-group full-width">
                <label htmlFor="profile-gender" className="form-label">
                  <span>Gender</span>
                  <span className="form-label-optional">Optional</span>
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Users size={17} />
                  </span>
                  <select
                    id="profile-gender"
                    disabled={!isEditing}
                    className="form-select with-icon"
                    value={formData.gender}
                    onChange={(e) => handleFieldChange('gender', e.target.value)}
                  >
                    {GENDER_OPTIONS.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="form-actions">
              {isEditing ? (
                <>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Save size={16} />
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={handleEdit}>
                  <Pencil size={15} />
                  Edit Profile
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
