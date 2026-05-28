import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user, login } = useContext(AuthContext);

  // Edit mode toggle
  const [isEditing, setIsEditing] = useState(false);

  // Form state - pre-filled from current user
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    username: user?.username || '',
  });

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user?.name || user?.username || 'User';

  const avatarInitial = displayName.charAt(0).toUpperCase();

  const handleEditToggle = () => {
    if (!isEditing) {
      // Reset form to current user data when opening edit mode
      setFormData({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        username: user?.username || '',
      });
      setSaveError(null);
      setSaveSuccess(false);
    }
    setIsEditing(!isEditing);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const res = await axios.put('/api/auth/profile', formData);
      if (res.data && res.data.success) {
        setSaveSuccess(true);
        setIsEditing(false);
        // Update the AuthContext user state by re-fetching via /me
        // We trigger a page-level refresh of AuthContext by calling fetchCurrentUser indirectly:
        // The simplest clean approach: update localStorage-stored user to trigger a re-render.
        // Since AuthContext doesn't expose a direct "update user" method,
        // we patch a shallow context re-fetch by reassigning token (no-op) after a tiny delay.
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px', paddingTop: '20px', maxWidth: '700px' }}>

      {/* Page Header */}
      <div style={{ marginBottom: '36px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800 }}>
          <span className="gradient-text">My Profile</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '6px', fontSize: '0.95rem' }}>
          Manage your personal information and account details.
        </p>
      </div>

      {/* Profile Card */}
      <div className="glass-panel" style={{ padding: '36px', position: 'relative', overflow: 'hidden' }}>

        {/* Background decoration */}
        <div style={{
          position: 'absolute', top: 0, right: 0, width: '200px', height: '200px',
          background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        {/* Avatar + Name Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
          <div style={{
            width: '90px', height: '90px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-cyan) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.8rem', color: '#fff', fontWeight: 800,
            fontFamily: 'var(--font-display)',
            boxShadow: '0 0 32px rgba(139,92,246,0.35)',
            flexShrink: 0,
            border: '3px solid rgba(139,92,246,0.3)',
            transition: 'var(--transition-bezier)'
          }}>
            {avatarInitial}
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontSize: '1.8rem',
              fontWeight: 700, marginBottom: '6px', color: 'var(--text-white)'
            }}>
              {displayName}
            </h2>
            <span className="badge-category" style={{ fontSize: '0.7rem', padding: '3px 10px' }}>
              {user?.role === 'admin' ? '★ Administrator' : '✓ Verified Customer'}
            </span>
          </div>

          {/* Edit / Cancel Button */}
          {!isEditing ? (
            <button
              onClick={handleEditToggle}
              className="btn-secondary"
              style={{ padding: '10px 22px', fontSize: '0.9rem', flexShrink: 0 }}
            >
              ✏️ Edit Profile
            </button>
          ) : (
            <button
              onClick={handleEditToggle}
              className="btn-secondary"
              style={{ padding: '10px 22px', fontSize: '0.9rem', flexShrink: 0, borderColor: 'rgba(244,63,94,0.4)', color: 'hsl(340,100%,75%)' }}
            >
              ✕ Cancel
            </button>
          )}
        </div>

        {/* ===== READ MODE: Static Info ===== */}
        {!isEditing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

            {saveSuccess && (
              <div style={{
                background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)',
                borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
                color: 'hsl(142,70%,50%)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px'
              }}>
                ✅ Profile updated successfully!
              </div>
            )}

            {[
              { label: 'First Name', value: user?.firstName || '—', icon: '👤' },
              { label: 'Last Name', value: user?.lastName || '—', icon: '👤' },
              { label: 'Username', value: `@${user?.username || '—'}`, icon: '🔖' },
              { label: 'Email Address', value: user?.email, icon: '📧', note: 'Cannot be changed' },
              { label: 'Account Role', value: user?.role === 'admin' ? 'Administrator' : 'Customer', icon: '🎖️' },
              { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'May 2026', icon: '📅' },
              { label: 'User ID', value: user?._id, icon: '🔑', mono: true },
            ].map((field, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: '16px',
                padding: '16px 0',
                borderBottom: i < 6 ? '1px solid var(--border-light)' : 'none',
              }}>
                <span style={{ fontSize: '1.1rem', marginTop: '2px', flexShrink: 0, width: '24px' }}>{field.icon}</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '3px' }}>
                    {field.label}
                    {field.note && <span style={{ marginLeft: '6px', color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none' }}>— {field.note}</span>}
                  </span>
                  <strong style={{
                    fontSize: field.mono ? '0.78rem' : '0.95rem',
                    color: 'var(--text-silver)',
                    fontFamily: field.mono ? 'monospace' : 'inherit',
                    wordBreak: 'break-all'
                  }}>
                    {field.value}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== EDIT MODE: Form ===== */}
        {isEditing && (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {saveError && (
              <div style={{
                background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)',
                borderRadius: '10px', padding: '12px 16px',
                color: 'hsl(340,100%,75%)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px'
              }}>
                ⚠️ {saveError}
              </div>
            )}

            {/* First + Last Name in a row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="First name"
                  required
                  style={{ marginTop: '4px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Last name"
                  style={{ marginTop: '4px' }}
                />
              </div>
            </div>

            {/* Username */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="form-input"
                placeholder="@username"
                style={{ marginTop: '4px' }}
              />
            </div>

            {/* Email (read-only) */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Email Address
                <span style={{ marginLeft: '8px', fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'none', fontWeight: 400 }}>
                  — Cannot be changed
                </span>
              </label>
              <input
                type="email"
                value={user?.email || ''}
                className="form-input"
                disabled
                style={{ marginTop: '4px', opacity: 0.5, cursor: 'not-allowed' }}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
                style={{ flex: 1, padding: '13px 24px', fontSize: '1rem' }}
              >
                {saving ? (
                  <>
                    <span style={{
                      display: 'inline-block', width: '14px', height: '14px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff', borderRadius: '50%',
                      animation: 'spin-slow 0.8s linear infinite'
                    }} />
                    Saving...
                  </>
                ) : '✅ Save Changes'}
              </button>
              <button
                type="button"
                onClick={handleEditToggle}
                className="btn-secondary"
                style={{ padding: '13px 24px', fontSize: '1rem' }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

    </div>
  );
};

export default Profile;
